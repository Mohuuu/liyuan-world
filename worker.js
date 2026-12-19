// Three independent high-water marks. Never accept points or titles from the browser.
export function evaluate(stats){
 const limits=[12,9,6,1000000,1,4,3,100000000,1000000000,10000000,10000000,10000000,1000000000,4]
 if(!Array.isArray(stats)||stats.length!==limits.length||
    stats.some((n,i)=>!Number.isSafeInteger(n)||n>limits[i]||n<(i===8?-limits[i]:0)))return null
 const [places,credits,fish,waves,guard,level,sites,meals,profit,trips,loads,days,packages,riders]=stats
 if((level&&(!trips||!loads))||(sites&&(level<=sites||meals<sites*12))||
    (riders&&!level)||riders>Math.min(4,level+1)||meals>days*riders*(4+level)||
    packages>days*142||profit>days*700||(days&&!level)||(guard&&waves<3))return null
 const cap=(v,m)=>Math.min(m,Math.max(0,v))
 const campus=places*25+credits*40+fish*55+(places===12&&credits===9&&fish===6?10:0)
 const battle=cap(waves,5)*160+guard*200
 const store=level*75+sites*80+cap(meals,80)*2+Math.floor(cap(profit,3000)/10)
 const points=campus+battle+store
 if(!points)return null
 return {points,waves,profit:Math.max(0,profit),crowns:[campus,battle,store].filter(v=>v===1000).length}
}
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
async function identity(token){
 if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return null
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}
// Only the public name index and the existing public fields leave the Worker.
async function publicRow({player,...record}){
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('liyuan-card/'+player)))
 return {...record,byname:bytes[0]*256+bytes[1]}
}
export default {
 async fetch(req,env){
  const url=new URL(req.url)
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req)
  if(url.pathname!=='/api/board')return json({},404)
  if(!['POST','GET'].includes(req.method))return json({},405)
  if(req.headers.has('Origin')&&req.headers.get('Origin')!==url.origin)return json({},403)
  const kind=url.searchParams.get('kind')||'points'
  if(!['points','waves','profit'].includes(kind))return json({},400)
  let player=null
  try{
   const DB=env.DB
   if(req.method==='POST'){
    if(!(req.headers.get('content-type')||'').startsWith('application/json')||
       !(Number(req.headers.get('content-length'))<=1024)||!req.headers.has('content-length'))return json({},400)
    const data=await req.json().catch(()=>null)
    player=await identity(data?.token)
    if(!player||!['remove','submit','read'].includes(data.op))return json({},400)
    if(data.op!=='read'&&env.POST_LIMIT&&!(await env.POST_LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'local'})).success)return json({},429)
    if(data.op==='remove'){
     await DB.prepare('DELETE FROM scores WHERE player=?').bind(player).run()
    }else if(data.op==='submit'){
     const result=evaluate(data.stats)
     if(!result)return json({},422)
     const {points,waves,profit,crowns}=result
     const code='LY'+crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase()
     await DB.prepare(`INSERT INTO scores(player,code,points,waves,profit,crowns) VALUES (?,?,?,?,?,?)
       ON CONFLICT(player) DO UPDATE SET points=max(points,excluded.points), waves=max(waves,excluded.waves),
        profit=max(profit,excluded.profit), crowns=max(crowns,excluded.crowns)
       WHERE points<excluded.points OR waves<excluded.waves OR profit<excluded.profit OR crowns<excluded.crowns`)
       .bind(player,code,points,waves,profit,crowns).run()
    }
   }
   const top=DB.prepare(`SELECT player,code, ${kind} AS score, crowns FROM scores WHERE ${kind}>0 ORDER BY ${kind} DESC,code LIMIT 5`)
   const mine=DB.prepare(`SELECT player,code,${kind} AS score,crowns,CASE WHEN ${kind}>0 THEN 1+(SELECT COUNT(*) FROM scores s WHERE s.${kind}>me.${kind}) END AS rank FROM scores me WHERE player=?`).bind(player)
   const [list,own]=await DB.batch([top,mine])
   let last=-1,rank=0
   const rows=list.results.map((r,i)=>{if(r.score!==last)rank=i+1;last=r.score;return {...r,rank}})
   return json({kind,rows:await Promise.all(rows.map(publicRow)),mine:own.results[0]?await publicRow(own.results[0]):null})
  }catch{return json({error:'暂时无法读取榜单'},503)}
 }
}
