import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync,spawnSync,spawn} from 'node:child_process'
import {DatabaseSync} from 'node:sqlite'
import {once} from 'node:events'
import net from 'node:net'
const read=f=>fs.readFileSync(f,'utf8')
const m=JSON.parse(read('raptor.json'))
const tag='v'+m.version
const archive='RaptorMonitor-Service-x64-'+tag+'.zip'
if(process.argv.includes('--sync')){
 const {id,name,type,category,version,description:{fr,en}}=m
 fs.writeFileSync('docs/discovery-1.0.json',JSON.stringify({id,name,type,category,fr,en,version},null,2)+'\n')
 m.distribution.releaseTag=tag
 m.distribution.packages[0].filename=archive
 fs.writeFileSync('raptor.json',JSON.stringify(m,null,2)+'\n')
}
assert.match(m.version,/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(alpha|beta|nightly)\.(0|[1-9]\d*))?$/)
const channel=m.version.split('-')[1]?.split('.')[0]||'stable'
for(const [k,v] of Object.entries({schemaVersion:'1.0',id:'raptor-monitor',name:'Raptor Monitor',type:'service',category:'network',author:'RaptorZenith',publisher:'RAPTOR',repository:'raptorzenith/Raptor-Monitor',channel,status:channel,license:'LicenseRef-Proprietary',website:'https://www.raptordev.eu'}))assert.equal(m[k],v,k)
assert.equal(m.sourceEntry,'server.mjs')
assert.deepEqual(m.languages,['fr'])
assert.deepEqual(m.platforms,['windows-x64'])
assert.deepEqual(m.dependencies,[{name:'node',version:'>=22.13.0',modules:['node:sqlite']}])
assert.deepEqual(m.service,{command:'node',args:['server.mjs'],dashboard:'http://127.0.0.1:8787/'})
for(const lang of ['fr','en'])assert.ok(typeof m.description[lang]==='string'&&m.description[lang].trim())
for(const key of ['portable','installable','launchable','updatable','uninstallable','repairable','requiresAdmin','offline'])assert.equal(m.capabilities[key],false,key)
assert.deepEqual(m.distribution,{provider:'github-releases',releaseTag:tag,packages:[{platform:'windows-x64',format:'zip',filename:archive,entrypoint:'server.mjs'}]})
if(process.env.GITHUB_REF_TYPE==='tag')assert.equal(process.env.GITHUB_REF_NAME,tag)
assert.equal(read('CHANGELOG.md').match(/^## (\S+)/m)?.[1],tag)
assert.equal(m.links.documentation,'docs/RAPTOR_HUB.md')
assert.equal(m.links.changelog,'CHANGELOG.md')
assert.equal(m.links.issues,'https://github.com/'+m.repository+'/issues')
for(const [k,w,h] of [['icon',512,512],['banner',1920,600],['cover',600,800]]){
 assert.equal(m.assets[k],'assets/raptor/'+k+'.png')
 const b=fs.readFileSync(m.assets[k])
 assert.equal(b.readUInt32BE(16),w)
 assert.equal(b.readUInt32BE(20),h)
}
assert.deepEqual(m.assets.screenshots,['assets/raptor/screenshots/simulation.png'])
const screenshot=fs.readFileSync(m.assets.screenshots[0])
assert.equal(screenshot.readUInt32BE(16),1920)
assert.equal(screenshot.readUInt32BE(20),1080)
assert.deepEqual(JSON.parse(read('docs/discovery-1.0.json')),{
 id:m.id,name:m.name,type:m.type,category:m.category,fr:m.description.fr,en:m.description.en,version:m.version
})
const files=['server.mjs','runtime.mjs','metrics.mjs','Demarrer.cmd','index.html','simulation.html','raptor.json','README.md','README.en.md','CHANGELOG.md','LICENSE','docs/RAPTOR_HUB.md','docs/discovery-1.0.json','RAPTOR_HUB_STATUS.md','assets/raptor/icon.svg',m.assets.icon,m.assets.banner,m.assets.cover,...m.assets.screenshots]
for(const f of files){
 assert.match(f,/^[\w.\/-]+$/)
 assert.ok(!f.includes('..')&&!f.startsWith('/'))
 assert.ok(fs.lstatSync(f).isFile()&&fs.statSync(f).size>0&&fs.statSync(f).size<10_000_000)
 if(!f.endsWith('.png'))assert.doesNotMatch(read(f),/discord\.com\/api\/webhooks\/\d+\/|gh[pousr]_[A-Za-z0-9]{30,}|BEGIN .*PRIVATE KEY/)
}
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'monitor-verify-'))
const app=path.join(temp,'app'),home=path.join(temp,'profile'),old=path.join(temp,'legacy')
fs.mkdirSync(app);fs.mkdirSync(old)
fs.mkdirSync('dist',{recursive:true})
const zip=path.resolve('dist',archive)
execFileSync('tar',['-a','-cf',zip,...files])
assert.ok(fs.statSync(zip).size>0&&fs.statSync(zip).size<50_000_000)
const list=execFileSync('tar',['-tf',zip],{encoding:'utf8'}).trim().split(/\r?\n/)
assert.deepEqual(list.sort(),files.sort())
execFileSync('tar',['-xf',zip,'-C',app])
const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
for(const f of files)assert.equal(hash(f),hash(path.join(app,f)))
for(const f of ['raptor.json','CHANGELOG.md'])fs.copyFileSync(f,'dist/'+f)
const sums=[archive,'raptor.json','CHANGELOG.md'].map(f=>hash('dist/'+f)+'  '+f)
fs.writeFileSync('dist/SHA256SUMS.txt',sums.join('\n')+'\n')
for(const line of read('dist/SHA256SUMS.txt').trim().split('\n')){
 const [hex,file]=line.split('  ')
 assert.equal(hash('dist/'+file),hex)
}
const opts={cwd:app,env:{...process.env,RAPTOR_MONITOR_HOME:home},encoding:'utf8',timeout:10000}
function cli(args,code=0){
 const r=spawnSync(process.execPath,['server.mjs',...args],opts)
 assert.equal(r.status,code,r.stderr)
 return r.stdout.trim()
}
assert.equal(cli(['--version']),m.version)
assert.deepEqual(JSON.parse(cli(['--raptor-info'])),m)
assert.ok(JSON.parse(cli(['--check-health'])).ok)
assert.match(cli(['--help']),/--version/)
cli(['--unknown'],1)
const cfg=JSON.stringify({targets:[],events:[{time:100,message:'test'}],hook:'https://discord.com/api/webhooks/123/fake'})
fs.writeFileSync(path.join(old,'data.json'),'{')
cli(['--migrate-from',old],1)
fs.writeFileSync(path.join(old,'data.json'),cfg)
const db=new DatabaseSync(path.join(old,'metrics.sqlite'))
db.exec("CREATE TABLE samples(id TEXT,stamp INTEGER,ok INTEGER,ms INTEGER,PRIMARY KEY(id,stamp)) WITHOUT ROWID;INSERT INTO samples VALUES('test',1,1,42)")
db.close()
cli(['--migrate-from',old])
cli(['--migrate-from',old],1)
const data=path.join(home,'data')
assert.equal(read(path.join(data,'data.json')),cfg)
assert.equal(hash(path.join(data,'metrics.sqlite')),hash(path.join(old,'metrics.sqlite')))
const socket=net.createServer().listen(0,'127.0.0.1')
await once(socket,'listening')
const port=socket.address().port
socket.close()
await once(socket,'close')
const child=spawn(process.execPath,['server.mjs'],{cwd:app,env:{...opts.env,PORT:String(port)}})
try{
 await once(child.stdout,'data',{signal:AbortSignal.timeout(8000)})
 const base='http://127.0.0.1:'+port
 assert.deepEqual(await (await fetch(base+'/version')).json(),{id:m.id,version:m.version})
 assert.match(await (await fetch(base)).text(),/RAPTOR MONITOR/)
}finally{
 if(child.exitCode===null){const exited=once(child,'exit');child.kill();await exited}
}
assert.ok(JSON.parse(cli(['--check-health'])).ok)
const backup=path.join(temp,'backup')
fs.cpSync(data,backup,{recursive:true})
fs.writeFileSync(path.join(data,'data.json'),'{')
cli(['--check-health'],1)
fs.renameSync(data,path.join(temp,'rejected'))
fs.cpSync(backup,data,{recursive:true})
assert.ok(JSON.parse(cli(['--check-health'])).ok)
assert.equal(hash(path.join(data,'metrics.sqlite')),hash(path.join(backup,'metrics.sqlite')))
fs.rmSync(app,{recursive:true})
assert.equal(read(path.join(data,'data.json')),cfg)
const kept=new DatabaseSync(path.join(data,'metrics.sqlite'),{readOnly:true})
assert.equal(kept.prepare('SELECT ms FROM samples').get().ms,42)
kept.close()
console.log('OK',tag,'manifest, ZIP, SHA-256, CLI, legacy migration, dashboard, removal and data retention')
