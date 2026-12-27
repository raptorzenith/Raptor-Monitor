import {DatabaseSync} from 'node:sqlite'
const day=86400000
const sql=new DatabaseSync('metrics.sqlite')
sql.exec(`CREATE TABLE IF NOT EXISTS samples (
 id TEXT, stamp INTEGER, ok INTEGER, ms INTEGER, PRIMARY KEY(id,stamp)
) WITHOUT ROWID`)
const insert=sql.prepare('INSERT OR IGNORE INTO samples VALUES(?,?,?,?)')
const prune=sql.prepare('DELETE FROM samples WHERE id=? AND stamp<=?')
const first=sql.prepare('SELECT min(stamp) AS start FROM samples WHERE id=? AND stamp>? AND stamp<=?')
const group=sql.prepare(`SELECT CAST((stamp-?)/? AS INTEGER) AS slot, count(*) AS n, sum(ok) AS good,
 avg(CASE WHEN ok THEN ms END) AS latency
 FROM samples WHERE id=? AND stamp>? AND stamp<=? GROUP BY slot ORDER BY slot`)
export function record(t){
 if(!t.time)return
 insert.run(t.id,t.time,Number(t.ok),t.ms)
 prune.run(t.id,t.time-30*day)
}
export function forget(id){
 sql.prepare('DELETE FROM samples WHERE id=?').run(id)
}
sql.exec('CREATE INDEX IF NOT EXISTS failures ON samples(id,stamp) WHERE ok=0')
const failure=sql.prepare('SELECT stamp FROM samples WHERE id=? AND ok=0 AND stamp>? AND stamp<=? ORDER BY stamp LIMIT 1')
const recovery=sql.prepare('SELECT stamp FROM samples WHERE id=? AND ok=1 AND stamp>? AND stamp<=? ORDER BY stamp LIMIT 1')
export function metrics(id,now=Date.now(),downSince){
 const incidents=[]
 let cursor=now-30*day
 while(cursor<now){
  const firstBad=failure.get(id,cursor,now)
  if(!firstBad)break
  const end=recovery.get(id,firstBad.stamp,now)?.stamp
  incidents.push({begin:end?firstBad.stamp:downSince??firstBad.stamp,end:end??null})
  if(!end)break
  cursor=end
 }
 return [1,7,30].map(days=>{
  const cutoff=now-days*day
  const {start}=first.get(id,cutoff,now)
  const width=Math.max(15000,Math.ceil((now-start+1)/96))
  const points=start===null?[]:group.all(start,width,id,cutoff,now)
  let total=0,good=0,sum=0
  for(const p of points){
   total+=p.n;good+=p.good;sum+=p.good*p.latency
  }
  const outages=incidents.filter(o=>!o.end||o.end>cutoff)
  return {days,start,width,now,total,good,mean:good?Math.round(sum/good):null,points,outages}
 })
}

