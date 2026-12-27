import fs from 'node:fs'
import assert from 'node:assert/strict'
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8')
const scenario=new Function(html.slice(html.indexOf("function elapsed("),html.indexOf("function dashboard("))+html.slice(html.indexOf('function scenario('),html.indexOf('let simulating='))+';return scenario')()
function check(entries,expected,n){
 const {targets:[t],events}=scenario(entries.map(([minutes,ago])=>({minutes,ago})),Date.now())
 assert.deepEqual(t.stats.map(m=>(m.total-m.good)/4),expected)
 assert.equal(t.stats[2].outages.length,n)
 assert.equal(events.length,n*2-(t.ok?0:1))
 assert.equal(t.history.at(-1),t.ok)
}
check([[15,60],[45,480],[120,1080]],[180,180,180],3)
check([[30,60],[45,30]],[60,60,60],1)
check([[20,0],[20,10],[5,4]],[30,30,30],1)
check([[60,1410],[120,10020],[90,43170]],[30,120,210],3)
check([[43200,0]],[1440,10080,43200],1)
console.log('OK simulations')

