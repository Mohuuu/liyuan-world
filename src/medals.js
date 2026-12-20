let notice='',noticeUntil=0,earnedLast=''
function scoreStats(){
 const s=shop()
 return [stamps.size,creditsEarned(grades),found(logbook),honors.best,+s.parry,s.level,s.sites,s.meals,s.profit,s.orders,s.loads,s.days,s.parcels,s.riders]
}
function syncMedals(){
 if(!window.ready||state.page==='tour'||state.page==='intro')return
 const goals=stageGoals(),all=goals.every(x=>x[1])
 const names=goals.filter(z=>z[1]).map(z=>z[0])
 const stamp=names.join('|')+':'+rankIndex(shop())
 if(earnedLast&&stamp!==earnedLast){
  notice=all?'终极称号  ·  荔园传奇':names.find(n=>!earnedLast.includes(n))||ranks[rankIndex(shop())]
  noticeUntil=performance.now()+3600;fishTone([523,659,784,1046])
 }
 earnedLast=stamp
}
function medalBanner(){
 if(notice&&performance.now()<noticeUntil){
  const y=H*.35
  box(W/2-203,y,406,74,20,'#102e37f7')
  txt('✦   '+notice+'   ✦',W/2,y+37,26,'#ffdb83',850,'center',serif)
 }
}
function downloadMedal(){
 const cv=document.createElement('canvas');cv.width=1440;cv.height=900
 const c=cv.getContext('2d'),goals=stageGoals(),won=goals.filter(a=>a[1]).length
 let sky=c.createLinearGradient(0,0,0,870)
 sky.addColorStop(0,'#142d46');sky.addColorStop(.65,'#226862');sky.addColorStop(1,'#0d3a3e')
 c.fillStyle=sky;c.fillRect(0,0,1440,900)
 function disc(x,y,r,v){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=v;c.fill()}
 function label(str,x,y,n,color='#fcf3d9',type=sans){c.font='800 '+n+'px '+type;c.fillStyle=color;c.fillText(str,x,y)}
 disc(1130,314,232,'#f6a568');disc(1130,314,188,'#ffda88')
 for(let i=0;i<72;i++)disc((i*167)%1394+19,78+sin(i*1.37)*52+i%10*29,i%4+1,'#ffedac66')
 for(let i=0;i<10;i++){
  let x=790+62*i,h=130+88*sin(i*6.97)
  c.fillStyle='#16414c';c.fillRect(x,555-h,58,h)
  c.fillStyle='#ffedafa8';for(let j=1;j<h/20;j++)c.fillRect(x+9,555-h+16*j,39,5)
 }
 for(let i=0;i<48;i++)disc(727+17*i,546+sin(i*2.73)*17,45+i%4*6,i%2?'#235757':'#0f4146')
 c.fillStyle='#0a3037';c.fillRect(0,566,1440,334)
 label('荔园世界    /    LIYUAN  WORLD      1.5',75,103,34,'#bceecf')
 label(won===3?'荔园传奇':'我的荔园',70,295,118,'#ffe597',serif)
 label('三冠荣誉    '+won+' / 3     ·     '+ranks[rankIndex(shop())],80,388,38)
 label(heroName,80,520,37,'#ffdc84',serif)
 label('走过 '+stamps.size+' 处地标    遇见 '+friends.size+' 位同学',80,459,31,'#bfebce')
 goals.forEach(([name,ok],i)=>label((ok?'◆  ':'◇  ')+name,78+435*i,679,46,ok?'#ffdc84':'#86aaa4'))
 label('小红书  Lin的升级实验室',78,826,29)
 label('校园纪念卡   /   LIYUAN WORLD',917,826,26,'#adcec6')
 const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='荔园世界_荣誉纪念卡.png';a.click()
}
const boards=[['points','综合','分'],['waves','守护','波'],['profit','经营','币']]
let boardTab=0,boardData=null,boardBusy=false,boardMsg='',removePending=false
const boardKey='liyuan-ranking-v1'
async function pollBoard(op='read'){
 if(boardBusy)return
 boardBusy=true;removePending=false;boardMsg='正在连接…'
 const kind=boards[boardTab][0]
 try{
  let token=localRead(boardKey)
  if(op==='submit'&&!token){
   token=cardToken
   if(!putLocal(boardKey,token))throw Error('浏览器未允许本地保存，暂时无法上榜')
  }
  const options={cache:'no-store',signal:AbortSignal.timeout(9000)}
  if(token)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({op,token,stats:op==='submit'?scoreStats():undefined})})
  const r=await fetch('/api/board?kind='+kind,options)
  if(r.status===422)throw Error('先在校园获得有效成绩，再来上榜吧')
  if(r.status===429)throw Error('操作过快，请稍后再试')
  if(!r.ok)throw Error()
  const row=await r.json()
  if(!Array.isArray(row.rows)||row.kind!==kind)throw Error()
  boardData=row
  boardMsg=op==='remove'?'已撤下所有榜单成绩':op==='submit'?'三榜已更新，保留各项最高成绩':''
  if(row.mine?.byname!=null)heroName=schoolName(row.mine.byname)
  if(op==='remove'){playerStore.removeItem(boardKey);await initCard(true)}
 }catch(err){
  boardMsg=/^(先在|操作过快|浏览器未)/.test(err.message)?err.message:'连接失败，请刷新重试。存档不受影响。'
 }finally{boardBusy=false}
}
function rankAction(k){
 if(boardBusy)return
 if(k==='rank-delete'){removePending=true;return}
 if(k==='rank-cancel'){removePending=false;return}
 if(k==='rank-confirm')return pollBoard('remove')
 if(k==='rank-submit')return pollBoard('submit')
 if(/^rank-[012]$/.test(k)){boardTab=Number(k.at(-1));boardData=null}
 pollBoard()
}
function boardUI(line,key,duo){
 const [,title,unit]=boards[boardTab],mine=boardData?.mine,rows=boardData?.rows||[]
 const hint=['三冠各 1000 分，按进度累计，满分 3000','按最高通关波次排名，练习局不计入','按累计经营利润排名，个人跑腿收入不计入'][boardTab]
 boards.forEach(([,name],i)=>key('rank-'+i,name+'榜',i*184,160,176,+(i===boardTab),20,45))
 line(hint,232,18,dimMint)
 if(removePending){
  line('撤下三个榜单的公开成绩？',324,28,creamPaper)
  line('本地存档、称号与荔枝币都会保留。',376,21,lime)
  line('撤下后会抽取新的江湖名。',421,19,dimMint)
  duo('rank-cancel','保留成绩','rank-confirm','确认撤下',566,0,2)
  return
 }
 if(!rows.length)line(boardBusy?'正在读取…':boardData?'还没有成绩，来做第一位上榜的同学吧。':'暂时没有榜单数据',345,21,creamPaper)
 rows.forEach((r,i)=>{
  let y=269+i*36,c=mine?.code===r.code?lime:i===0?orangeHot:creamPaper
  line('#'+r.rank+'    '+(r.byname==null?r.code:schoolName(r.byname))+(mine?.code===r.code?'  · 我':''),y,20,c)
  line('◆ '+r.crowns,y,18,c,(portrait?(W-min(590,W-28))/2:30)+332)
  line(r.score+' '+unit,y,20,c,(portrait?(W-min(590,W-28))/2:30)+563,'right')
 })
 line(mine?'我  '+heroName+'   '+(mine.rank?'第 '+mine.rank+' 名    '+mine.score+' '+unit:'此榜暂无成绩'):heroName+'   /   上榜后公开侠名和成绩',460,20,lime)
 line(boardMsg||'手动同步三榜最高分，同分并列。清除本机数据会丢失上榜身份。',500,16,dimMint)
 if(mine&& !boardBusy)key('rank-delete','撤下成绩',369,518,175,0,17,39)
 line('休闲排名   /   成绩由玩家设备上报',535,17,dimMint)
 duo('rank-submit',boardBusy?'同步中…':mine?'更新成绩':'我要上榜','rank-refresh','刷新榜单',574,boardBusy?0:1,0)
}
