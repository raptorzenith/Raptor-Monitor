import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {fileURLToPath} from 'node:url'

export const root=fileURLToPath(new URL('.',import.meta.url))
export const manifest=JSON.parse(fs.readFileSync(path.join(root,'raptor.json'),'utf8'))
const base=process.platform==='win32'
 ? path.join(process.env.LOCALAPPDATA||path.join(os.homedir(),'AppData','Local'),'Raptor')
 : path.join(process.env.XDG_DATA_HOME||path.join(os.homedir(),'.local','share'),'raptor')
export const home=path.resolve(process.env.RAPTOR_MONITOR_HOME||path.join(base,'raptor-monitor'))
const data=path.join(home,'data')
const files=['data.json','metrics.sqlite']
export const webhook=/^https:\/\/discord\.com\/api\/webhooks\/\d+\/[\w-]+$/
export function readConfig(folder){
 const file=path.join(folder,'data.json')
 if(!fs.existsSync(file))return {targets:[],events:[],hook:''}
 try{
  const c=JSON.parse(fs.readFileSync(file,'utf8'))
  if(!Array.isArray(c.targets)||!Array.isArray(c.events)||typeof c.hook!=='string'||(c.hook&&!webhook.test(c.hook)))throw Error()
  const ids=new Set()
  for(const t of c.targets){
   if(typeof t.id!=='string'||!t.id||ids.has(t.id)||typeof t.name!=='string'||!Array.isArray(t.history)||typeof t.address!=='string')throw Error()
   ids.add(t.id)
   if(t.type==='http'){
    const u=new URL(t.address)
    if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error()
   }else if(t.type!=='tcp'||!/^([\w.-]+):\d{1,5}$/.test(t.address)||!(+t.address.split(':')[1]>0&&+t.address.split(':')[1]<=65535))throw Error()
  }
  return c
 }catch{throw Error('Configuration invalide. Vérifiez data.json ou restaurez une sauvegarde.')}
}
async function verify(folder){
 readConfig(folder)
 const {DatabaseSync}=await import('node:sqlite')
 const dbFile=path.join(folder,'metrics.sqlite')
 if(fs.existsSync(dbFile)){
  const db=new DatabaseSync(dbFile,{readOnly:true})
  try{
   if(db.prepare('PRAGMA quick_check').get().quick_check!=='ok')throw Error('Base endommagée')
   db.prepare('SELECT id, stamp, ok, ms FROM samples LIMIT 0').all()
  }finally{db.close()}
 }
}
const [arg,source]=process.argv.slice(2)
const options=['--version','--help','--raptor-info','--check-health','--migrate-from']
async function init(){
 if(arg==='--version')return console.log(manifest.version)
 if(arg==='--help')return console.log('node server.mjs ['+options.join(' | ')+' DOSSIER] · PORT=8787 · RAPTOR_MONITOR_HOME')
 if(arg==='--raptor-info')return console.log(JSON.stringify(manifest))
 if(arg&&!options.includes(arg))throw Error('Argument inconnu. Consultez --help.')
 const [major,minor]=process.versions.node.split('.').map(Number)
 if(major<22||major===22&&minor<13)throw Error('Node.js 22.13+ requis')
 for(const file of ['server.mjs','metrics.mjs','index.html','Demarrer.cmd'])fs.accessSync(path.join(root,file))
 if(arg==='--migrate-from'){
  if(!source||fs.existsSync(data))throw Error('Source requise et destination data absente.')
  const old=path.resolve(source)
  if(!files.some(f=>fs.existsSync(path.join(old,f)))||['-wal','-shm','-journal'].some(s=>fs.existsSync(path.join(old,'metrics.sqlite'+s))))throw Error('Source vide ou base non arrêtée.')
  await verify(old)
  fs.mkdirSync(home,{recursive:true,mode:0o700})
  const stage=fs.mkdtempSync(path.join(home,'migration-'))
  for(const f of files)if(fs.existsSync(path.join(old,f)))fs.copyFileSync(path.join(old,f),path.join(stage,f),fs.constants.COPYFILE_EXCL)
  await verify(stage)
  fs.renameSync(stage,data)
  return console.log('Données copiées. Originaux conservés.')
 }
 if(!fs.existsSync(data)&&files.some(f=>fs.existsSync(path.join(root,f))))throw Error('Anciennes données détectées. Arrêtez la version précédente puis lancez node server.mjs --migrate-from .')
 if(arg==='--check-health'){
  await verify(data)
  return console.log(JSON.stringify({id:manifest.id,version:manifest.version,ok:true}))
 }
 fs.mkdirSync(data,{recursive:true,mode:0o700})
 process.chdir(data)
 return readConfig(data)
}
export const config=await init().catch(error=>{
 console.error(error.code?'Erreur locale : '+error.code:error.message)
 process.exit(1)
})
if(arg)process.exit(0)
