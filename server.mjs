import http from 'node:http'
import net from 'node:net'
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
import {config as db,root,manifest,webhook} from './runtime.mjs'
const port=Number(process.env.PORT||8787), host='127.0.0.1:'+port
if(!Number.isInteger(port)||port<1||port>65535)throw Error("PORT invalide")
const {record,forget,metrics}=await import('./metrics.mjs')
db.targets.forEach(record)
const clients=new Set(), active=new Set()
function snapshot(){
 return JSON.stringify({targets:db.targets.map(t=>({...t,stats:metrics(t.id,Date.now(),t.downSince)})),events:db.events,discord:!!db.hook,error:db.error})
}
function save(){
 fs.writeFileSync('data.tmp',JSON.stringify(db))
 fs.renameSync('data.tmp','data.json')
 if(!clients.size)return
 const payload=snapshot()
 for(const res of clients) res.write('data: '+payload+'\n\n')
}
export function validate(type,address){
 if(type==='http' && /^https?:\/\//i.test(address)){
  const url=new URL(address)
  if(!url.username&&!url.password)return url.href
 }
 if(type==='tcp' && /^[a-z0-9._-]+:\d{1,5}$/i.test(address)){
  const port=Number(address.split(':')[1])
  if(port>0&&port<=65535)return address
 }
 throw Error('Adresse invalide. Utilisez https://exemple.fr ou serveur.fr:443.')
}
export async function probe(t){
 if(t.type==='http'){
  const r=await fetch(t.address,{signal:AbortSignal.timeout(8000),redirect:'manual'})
  r.body?.cancel()
  if(r.status>=400)throw Error('HTTP '+r.status)
  return 'HTTP '+r.status
 }
 const [host,port]=t.address.split(':')
 return new Promise((resolve,reject)=>{
  const socket=net.connect(Number(port),host)
  const timer=setTimeout(()=>socket.destroy(Error('Délai dépassé')),8000)
  socket.once('connect',()=>{socket.destroy();resolve('Port ouvert')})
  socket.once('error',reject)
  socket.once('close',()=>clearTimeout(timer))
 })
}
let queue=Promise.resolve()
export function duration(ms){
 if(ms<1000)return 'Moins d’une seconde'
 const seconds=Math.floor(ms/1000)
 return [[Math.floor(seconds/86400),'j'],[Math.floor(seconds/3600)%24,'h'],
  [Math.floor(seconds/60)%60,'min'],[seconds%60,'s']]
  .filter(([value])=>value).map(pair=>pair.join(' ')).join(' ')
}
function alertEmbed(t,ok){
 const date=ms=>'<t:'+Math.floor(ms/1000)+':D> (<t:'+Math.floor(ms/1000)+':T>)'
 const fields=[
  {name:t.type==='http'?'Site':'Serveur',value:t.name},
  {name:'Panne détectée',value:t.downSince?date(t.downSince):'Heure inconnue'}
 ]
 if(ok)fields.push(
  {name:'Rétablissement détecté',value:date(t.time)},
  {name:'Durée d’indisponibilité',value:t.downSince?duration(t.time-t.downSince):'Inconnue'}
 )
 fields.push({name:'Résultat du contrôle',value:String(t.detail).slice(0,1024)||'Inconnu'})
 return {title:ok?'🟢 Service rétabli':'🔴 Panne détectée',color:ok?0x22c55e:0xef4444,
  fields,footer:{text:'Raptor Monitor · '+(t.type==='tcp'?'TCP':'HTTP')}}
}
function notify(embed){
 const hook=db.hook
 if(!hook)return
 queue=queue.then(async()=>{
  for(let i=0;i<3 && hook===db.hook;i++){
   try{
    const r=await fetch(hook,{method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),headers:{'Content-Type':'application/json'},body:JSON.stringify({embeds:[embed],allowed_mentions:{parse:[]}})})
    if(!r.ok)throw Error()
    db.error='';save();return
   }catch{
    if(i<2)await new Promise(resolve=>setTimeout(resolve,3000))
    else if(hook===db.hook){db.error='Échec de livraison Discord. Vérifiez le webhook et la connexion.';save()}
   }
  }
 })
}
export async function check(t){
 if(active.has(t))return
 active.add(t)
 const start=Date.now()
 let ok=true
 try{t.detail=await probe(t)}catch(e){ok=false;t.detail=e.cause?.code||e.code||e.message}
 active.delete(t)
 if(!db.targets.includes(t))return
 t.time=Date.now()
 t.ms=t.time-start
 record({...t,ok})
 t.history=[...t.history,ok].slice(-60)
 if(t.ok!==ok && (t.ok!==undefined||!ok)){
  const message=(ok?'🟢 Rétabli · ':'🔴 Panne · ')+t.name+' — '+t.detail
  db.events.unshift({time:t.time,message})
  db.events.length=Math.min(100,db.events.length)
  if(!ok)t.downSince=t.time
  notify(alertEmbed(t,ok))
  if(ok)delete t.downSince
 }
 t.ok=ok
 save()
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 if(req.headers.host!==host||req.headers['sec-fetch-site']==='cross-site')return res.writeHead(403).end()
 if(req.method==='GET'&&req.url==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(fs.readFileSync(root+'index.html'))
 if(req.method==='GET'&&req.url==='/version')return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({id:manifest.id,version:manifest.version}))
 if(req.method==='GET'&&req.url==='/live'){
  res.writeHead(200,{'Content-Type':'text/event-stream'})
  clients.add(res)
  res.write('data: '+snapshot()+'\n\n')
  res.on('close',()=>clients.delete(res))
  return
 }
 if(req.method!=='POST'||req.url!=='/api'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return res.writeHead(403).end()
 try{
  let body=''
  req.setEncoding('utf8')
  for await(const chunk of req){body+=chunk;if(body.length>4096)throw Error('Requête trop longue')}
  const p=JSON.parse(body)
  if(p.action==='add'){
   const address=validate(p.type,p.address.trim()),name=p.name.trim()
   if(!name||name.length>80||db.targets.some(t=>t.address===address))throw Error('Nom manquant, trop long ou adresse déjà suivie.')
   const t={name,address,type:p.type,id:randomUUID(),history:[]}
   db.targets.push(t);check(t)
  }else if(p.action==='remove'){if(db.targets.some(t=>t.id===p.id))forget(p.id);db.targets=db.targets.filter(t=>t.id!==p.id)}
  else if(p.action==='hook'){
   if(typeof p.hook!=='string'||(p.hook&&!webhook.test(p.hook)))throw Error('Webhook Discord invalide')
   db.hook=p.hook;db.error=''
  }else if(p.action==='refresh')db.targets.forEach(check)
  else throw Error('Action inconnue')
  save();res.end('OK')
 }catch(e){res.writeHead(400,{'Content-Type':'text/plain; charset=utf-8'}).end(e.message)}
})
server.listen(port,'127.0.0.1',()=>{
 console.log('http://'+host)
 db.targets.forEach(check)
 const timer=setInterval(()=>db.targets.forEach(check),15000)
 let stopping=false
 async function stop(){
  if(stopping)return
  stopping=true
  clearInterval(timer)
  server.close()
  for(const client of clients)client.end()
  while(active.size)await new Promise(resolve=>setTimeout(resolve,50))
  await queue
 }
 process.on('SIGINT',stop)
 process.on('SIGTERM',stop)
})

