// Money is always in whole lychee coins, in the same wallet as fish and tackle.
// One business day lasts 720 simulated seconds. Changing the sky preset never pays out.
const areas=['宿舍','教学','文体'],swatches=[0xff7544,0x00ac9b,0x547df1]
const branches=[['文山湖',250,28],['元平体育馆',440,52],['设计教学楼',700,87]]
const prices=[160,230,460,850],mealTargets=[0,2,3,4,5,7,8,11]
const events=[['迎新季',51,9,6,3],['课间高峰',36,4,14,4],['校运会',43,4,6,17],['双十一',82,12,6,8],['社团节',55,9,13,9],['周末',27,12,3,5]]
function freshShop(){return {level:0,riders:0,areas:[0,0,0],sites:0,days:0,elapsed:0,rep:60,orders:0,loads:0,extra:0,profit:0,parcels:0,meals:0,invest:0,parry:false,secret:false,ledger:[],reports:[]}}
function shop(){return logbook.shop??=freshShop()}
function goodShop(s){
 const int=(x,m=1e9)=>Number.isInteger(x)&&x>=0&&x<=m
 return !!(s&&int(s.level,4)&&int(s.riders,4)&&int(s.sites,3)&&int(s.rep,100)&&int(s.extra,24)&&
  Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<720&&typeof s.secret==='boolean'&&typeof s.parry==='boolean'&&
  Array.isArray(s.areas)&&s.areas.length===3&&s.areas.every(x=>int(x,4))&&s.areas.reduce((a,b)=>a+b,0)<=s.riders&&
  int(abs(s.profit))&&['days','orders','loads','parcels','meals','invest'].every(k=>int(s[k]))&&
  Array.isArray(s.ledger)&&s.ledger.length<=25&&s.ledger.every(r=>Array.isArray(r)&&r.length===4&&int(r[0])&&typeof r[1]==='string'&&r[1].length<25&&int(abs(r[2]))&&int(r[3]))&&
  Array.isArray(s.reports)&&s.reports.length<=7&&s.reports.every(r=>r&&['day','pieces','jobs','fee','food','wage','rent','cost','net'].every(k=>Number.isInteger(r[k])&&abs(r[k])<1e9)))
}
function forecast(v){
 const [title,unit,...orders]=events[v.days%events.length],l=v.level
 const capacity=[0,32,52,80,118][l]+v.extra,arrivals=unit+8*(l-1)+floor(v.rep*.28)+6*v.sites
 const pieces=min(capacity,arrivals),fee=pieces*2
 const demand=orders.map(x=>x+v.sites+floor(v.rep/33)),rate=4+l
 const served=demand.map((x,i)=>min(x,v.areas[i]*rate))
 const jobs=served.reduce((a,b)=>a+b,0),food=jobs*6
 const wage=v.areas.reduce((a,b)=>a+b,0)*19,cost=[0,22,34,48,65][l]
 const rent=branches.slice(0,v.sites).reduce((a,b)=>a+b[2],0)
 const net=fee+food+rent-wage-cost
 return {title,arrivals,capacity,pieces,fee,demand,served,jobs,food,wage,cost,rent,net,rate,day:v.days+1}
}
let biz=null,delivery=null,bizNote='',bizUntil=0,eggAt=-100,chimes=0,lastBell=-5
const ranks=['打工新人','金牌跑腿','驿站掌柜','调度达人','连锁主理人','荔园实业家']
function rankIndex(v){
 if(!v.level)return +(v.loads>0&&v.orders>0)
 if(v.level===4&&v.sites===3&&v.meals>=80&&v.profit>=3000)return 5
 return v.sites?4:v.meals>=20?3:2
}
function stageGoals(){
 const s=shop()
 return [
  ['荔园全才',stamps.size===12&&creditsEarned(grades)===9&&found(logbook)===6,'地标 '+stamps.size+'/12    学分 '+creditsEarned(grades)+'/9    鱼种 '+found(logbook)+'/6'],
  ['破晓守望者',honors.best>=5&&s.parry,'过关 '+honors.best+'/5 波    同局红闪＋完美格挡并获胜 '+(s.parry?'✓':'○')],
  ['荔园实业家',rankIndex(s)===5,'满级店 '+s.level+'/4   加盟 '+s.sites+'/3   骑手单 '+s.meals+'/80   利润 '+s.profit+'/3000']
 ]
}
function bizSay(message,ok=true){
 bizNote=message;bizUntil=elapsed+2.7
 fishTone(ok?[587,784,988]:[311,247])
 if(state.page==='play')note(message)
}
function ledger(title,change){
 const v=shop()
 v.ledger.unshift([v.days,title,change,logbook.coins]);v.ledger.length=min(25,v.ledger.length)
}
function postMoney(title,amount){
 if(amount+logbook.coins<0)return false
 logbook.coins+=amount;ledger(title,amount);return true
}
function persistShop(){saveLog();checkpoint();syncMedals()}
function settle(){
 const s=shop()
 if(!s.level)return
 if(forecast(s).net+logbook.coins<0)s.areas=[0,0,0]
 const r=forecast(s)
 s.days++;s.meals+=r.jobs;s.parcels+=r.pieces;s.profit+=r.net
 s.rep=clamp(s.rep+(r.arrivals<=r.pieces?4:-2)+(r.jobs>=12?3:0),0,100)
 s.extra=0
 const {day,pieces,jobs,fee,food,wage,cost,rent,net}=r
 s.reports.unshift({day,pieces,jobs,fee,food,wage,cost,rent,net});s.reports.length=min(s.reports.length,7)
 postMoney('第 '+s.days+' 日净收益',net)
 persistShop()
 if(biz?.untilClose){biz.fast=biz.untilClose=false;biz.tab='journal';biz.offset=0}
 if(biz?.tab!=='sort'&&!delivery)bizSay('第 '+s.days+' 日结算  '+(net>=0?'+':'')+net+' 币  ·  '+pieces+' 件  '+jobs+' 单')
}
function quote(k,v){
 if(k==='buy'){
  if(v.level>=4)return '店面已满级'
  if(!v.level&&(!v.orders||!v.loads))return '先送达 1 单外卖并完成 1 次卸货'
  return [v.level?'扩建至 '+(v.level+1)+' 级':'收购菜鸟驿站',prices[v.level]]
 }
 if(!v.level)return '请先收购驿站'
 if(k==='hire')return v.riders<min(4,v.level+1)?['招募骑手',90+60*v.riders]:'请先扩建或已满员'
 if(k==='site'){
  if(v.sites===3)return '三个片区均已加盟'
  if(v.level<v.sites+2||v.meals<(v.sites+1)*12)return '需要 '+(v.sites+2)+' 级店、累计 '+(v.sites+1)*12+' 骑手单'
  return [branches[v.sites][0]+'加盟',branches[v.sites][1]]
 }
}
function invest(k){
 const s=shop(),q=quote(k,s)
 if(typeof q==='string')return bizSay(q,false)
 if(!q||!postMoney(q[0],-q[1]))return bizSay('还差 '+(q[1]-logbook.coins)+' 币，试试跑腿或卸货',false)
 if(k==='buy'){s.level++;biz.tab='work'}
 if(k==='hire')s.riders++
 if(k==='site')s.sites++
 s.invest+=q[1]
 persistShop();bizSay(q[0]+'成功'+(k==='hire'?'，去派单吧！':'  ·  余额 '+logbook.coins))
}
function openBiz(tab='work'){
 if(delivery)return
 // Looking at the leaderboard from the title screen must not start a game.
 const preview=state.page==='home'&&tab==='awards'
 if(!preview&&state.page==='home'){if(recent)restore(recent,false);else jump(1)}
 if(!preview)checkpoint()
 resetInput();state.page='shop';bizNote=''
 biz={tab,preview,fast:false,t:0,offset:0}
}
function quitBiz(){
 const preview=biz.preview
 biz=null;state.page=preview?'home':'play';resetInput()
 if(!preview)checkpoint()
}
function sortStart(){
 biz.tab='sort';biz.fast=biz.untilClose=false;bizNote=''
 const list=Array.from({length:9},(_,i)=>i%3)
 for(let i=8;i>0;i--){let j=floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 biz.job={list,i:0,mistakes:0,seconds:35,flight:0,placed:[0,0,0],wrong:-1,last:-1}
}
function endSort(){
 const j=biz.job,s=shop(),full=j.i===9
 const pay=j.i*8+(full?max(0,24-6*j.mistakes):0)
 if(full){s.loads++;s.rep=min(100,s.rep+3)}
 if(s.level)s.extra=min(24,s.extra+j.i)
 if(pay)postMoney('卸货 '+j.i+' 件',pay)
 biz.tab='work';delete biz.job
 persistShop();bizSay((full?'整车入库':'时间到')+'  ·  '+j.i+' 件  +'+pay+' 币')
}
function putBox(i){
 const j=biz.job
 if(!j||j.flight>0||j.seconds<=0)return
 if(j.list[j.i]!==i){
  j.seconds=max(0,j.seconds-3);j.mistakes++;j.wrong=i;j.flash=.42;fishTone([284,205]);return
 }
 j.wrong=-1;j.flight=.38;j.last=i;j.i++
 fishTone([392+100*i,660+j.i*27])
}
function offer(far){
 const n=far?mealTargets[1+shop().orders%7]:0
 const d=hypot(spots[n][1]-84,spots[n][2]-488)
 return {dest:n,time:far?round(50+d*.48):45,pay:far?108+round(d/8):68}
}
async function takeOrder(far){
 const o=offer(far)
 quitBiz();jump(1);toggleCycle()
 delivery={...o,start:o.time}
 await navigate(o.dest)
 if(!delivery||goal!==o.dest)return
 if(trail.length>1){const p=trail[min(o.dest===0?9:4,trail.length-1)];state.yaw=state.heading=atan2(p[0]-state.x,p[1]-state.y)}
 note('已从菜鸟驿站取餐，跟随导航送达')
}
function mealDistance(){return hypot(state.x-spots[delivery.dest][1],state.y-spots[delivery.dest][2])}
function handOver(){
 if(!delivery||mealDistance()>10||state.air||state.aboard)return
 const v=shop(),o=delivery,bonus=o.time>o.start*.45?12:0
 delivery=null;stopRoute()
 v.orders++;v.rep=min(100,v.rep+3)
 postMoney('外卖 · '+spots[o.dest][0],o.pay+bonus)
 openBiz();persistShop();bizSay('送达 '+spots[o.dest][0]+'  +'+(o.pay+bonus)+' 币'+(bonus?'  ·  含准时奖 12':''))
}
function cancelOrder(){
 delivery=null;stopRoute();note('配送结束，本单未计费')
}
function businessTick(dt){
 const s=shop(),p=state.page
 if(biz)biz.t+=dt
 if(biz?.preview)return
 if(s.level&&['shop','play','fish'].includes(p)){
  const rate=biz?.fast?60:biz?1:day.speed
  s.elapsed+=dt*rate
  while(s.elapsed>=720){s.elapsed-=720;settle()}
 }
 if(biz?.job){
  let j=biz.job;j.flash=max(0,(j.flash||0)-dt)
  if(j.flight>0){
   j.flight=max(0,j.flight-dt)
   if(!j.flight){j.placed[j.last]++;if(j.i===9)endSort()}
  }else{
   j.seconds=max(0,j.seconds-dt);if(!j.seconds)endSort()
  }
 }
 if(delivery&&p==='play'&&planning<0){
  if(delivery.arrived&&mealDistance()>10)delivery.arrived=false
  if(!delivery.arrived&&mealDistance()<=9.5){
   delivery.arrived=true;cruise=false;state.speed=0
   delete pressed.KeyW;delete pressed.ArrowUp;joy={x:0,y:0}
   fishTone([660,880])
  }
  delivery.time-=dt
  if(delivery.time<=0)cancelOrder()
 }
 if(p==='play'&&elapsed-eggAt>7&&eggAt>0)eggAt=-100
}
function shopAction(k){
 if(!biz)return
 const b=biz,s=shop();buttons=[]
 if(k==='closeBiz'){if(b.confirm){b.confirm='';return}if(b.job){delete b.job;b.tab='work';bizSay('已放弃本车，未计费',false)}else quitBiz();return}
 if(b.job){if(/^bin[0-2]$/.test(k))putBox(+k[3]);return}
 if(['work','jobs','manage','riders','journal','awards','board'].includes(k)){
  if(b.preview&&k!=='awards'&&k!=='board'){quitBiz();openBiz(k);return}
  if(b.untilClose)b.fast=b.untilClose=false
  b.tab=k;b.offset=0;bizNote='';if(k==='board')pollBoard();return
 }
 if(k.startsWith('rank-'))return rankAction(k)
 if(k==='card'){downloadMedal();return}
 if(k==='firstDay'&&s.level){
  b.fast=!b.fast;b.untilClose=b.fast;bizNote=''
  return
 }
 if(k==='rush'){b.untilClose=false;if(s.level)b.fast=!b.fast;else bizSay('收购后开放加速经营',false);return}
 if(k==='load'){sortStart();return}
 if(k==='short'||k==='far'){takeOrder(k==='far');return}
 if(['buy','hire','site'].includes(k)){
  if(!b.confirm){
   let q=quote(k,s)
   if(typeof q==='string')return bizSay(q,false)
   if(q[1]>logbook.coins)return bizSay('还差 '+(q[1]-logbook.coins)+' 币，先去接单吧',false)
   b.confirm=k;return
  }
 }
 if(k==='ok'&&b.confirm){let how=b.confirm;b.confirm='';invest(how);return}
 if(k==='no'){b.confirm='';return}
 if(/^dispatch[+-][012]$/.test(k)){
  const i=+k.at(-1),add=k[8]==='+'
  if(add&&s.areas.reduce((a,b)=>a+b,0)>=s.riders)return bizSay('没有空闲骑手，先招募或调回',false)
  s.areas[i]=max(0,s.areas[i]+(add?1:-1));persistShop()
 }
 if(k==='older'||k==='newer')b.offset=clamp(b.offset+(k==='older'?1:-1),0,max(0,s.reports.length-1))
 if(k==='log'){b.tab='log';b.offset=0}
 if(k==='nextLog')b.offset=(b.offset+6)%max(6,Math.ceil(s.ledger.length/6)*6)
}
function ringSecret(){
 if(!nearLake()||day.hour<17||day.hour>=19||elapsed-lastBell<.6)return
 chimes=elapsed-lastBell<3?chimes+1:1;lastBell=elapsed
 if(chimes<3||elapsed-eggAt<8)return
 chimes=0;eggAt=elapsed
 const s=shop()
 if(!s.secret){s.secret=true;postMoney('湖心来信',66);persistShop();note('隐藏称号「听湖人」  ·  湖心来信 +66')}
 else note('听，文山湖又回信了。')
 fishTone([523,659,784,988,1319])
}
