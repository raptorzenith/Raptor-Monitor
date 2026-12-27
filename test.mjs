import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import http from 'node:http'
import assert from 'node:assert/strict'
import {once} from 'node:events'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'raptor-'))
fs.copyFileSync('server.mjs',path.join(dir,'server.mjs'))
fs.copyFileSync('metrics.mjs',path.join(dir,'metrics.mjs'))
for(const f of ['runtime.mjs','index.html','raptor.json','Demarrer.cmd'])fs.copyFileSync(f,path.join(dir,f))
process.env.RAPTOR_MONITOR_HOME=path.join(dir,'profile')
process.env.PORT='18787'
const base='http://127.0.0.1:18787'
let status=503
const mock=http.createServer((req,res)=>res.writeHead(status).end()).listen(0,'127.0.0.1')
await once(mock,'listening')
const host='127.0.0.1:'+mock.address().port
const messages=[],real=fetch
global.fetch=(url,opt)=>url.startsWith('https://discord.com/')?(messages.push(JSON.parse(opt.body).embeds[0]),Promise.resolve(new Response())):real(url,opt)
const {probe,duration}=await import(pathToFileURL(path.join(dir,'server.mjs')))
const {record,metrics,forget}=await import(pathToFileURL(path.join(dir,'metrics.mjs')))
const now=Date.now(),day=86400000
for(const age of [31,30,8,7,2,1,0.5,0]){
 record({id:'sample',time:now-age*day,ok:age!==0.5,ms:age===0.5?5000:40})
}
const periods=metrics('sample',now)
assert.deepEqual(periods.map(m=>[m.total,m.good,m.mean]),[[2,1,40],[4,3,40],[6,5,40]])
assert.ok(periods.every(m=>m.points.every(p=>Number.isInteger(p.slot)&&p.slot<96)))
assert.deepEqual(periods[0].outages,[{begin:now-day/2,end:now}])
for(const [age,ok] of [[90,false],[75,false],[60,true],[15,false]]){
 record({id:'zones',time:now-age*1000,ok,ms:50})
}
for(const m of metrics('zones',now))assert.deepEqual(m.outages,[{begin:now-90000,end:now-60000},{begin:now-15000,end:null}])
forget('sample')
assert.equal(metrics('sample')[2].total,0)
await probe({type:'tcp',address:host})
async function post(action,data={}){
 const r=await fetch(base+'/api',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({action,...data})})
 assert.equal(r.status,200)
 await new Promise(resolve=>setTimeout(resolve,150))
}
await post('hook',{hook:'https://discord.com/api/webhooks/123/fake'})
await post('add',{type:'http',name:'test',address:'http://'+host})
await post('refresh')
const outage=JSON.parse(fs.readFileSync('data.json')).targets[0]
assert.ok(outage.downSince<=outage.time)
status=200
await post('refresh')
assert.equal(messages.length,2)
assert.match(messages[0].title,/Panne/)
assert.match(messages[1].title,/rétabli/)
assert.equal(messages[0].fields[0].value,'test')
assert.deepEqual(messages[0].fields[1],messages[1].fields[1])
assert.match(messages[1].fields[1].value,/<t:[0-9]+:T>/)
assert.equal(duration(90061000),'1 j 1 h 1 min 1 s')
assert.equal(duration(30000),'30 s')
const data=JSON.parse(fs.readFileSync('data.json'))
assert.equal(data.targets[0].downSince,undefined)
assert.equal(messages[1].fields[3].value,duration(data.targets[0].time-outage.downSince))
assert.deepEqual(data.targets[0].history,[false,false,true])
await post('remove',{id:data.targets[0].id})
assert.equal(JSON.parse(fs.readFileSync('data.json')).targets.length,0)
console.log('OK HTTP TCP Discord simulé suppression')
process.exit()



