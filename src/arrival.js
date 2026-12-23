// Home and map use the same starting position as Continue.
let campusShelf=false,destination=-1
function home(){
 const p=portrait,w=p?min(622,W-56):min(576,W*.59),x=p?(W-w)/2:W*.055
 const top=p?min(H*.19,242):176,y=p?max(H-595,435):H-394
 shade(0,0,W,H*.34,'#071e33ae','#071e3300')
 if(!p)shade(0,0,W*.76,H,'#09182dcb','#09182d00',true)
 shade(0,H*.36,W,H*.64,'#07162d00','#06182bed')
 brand(W*.055,43,.95)
 txt('荔园大学',W*.945,63,p?18:21,paper,750,'right',sans,5)
 txt('荔 园 新 生     /     V 1.6.1',x+4,top,20,'#ffe5ac',770,'left',sans,6)
 txt('荔园世界',x-2,top+82,min(116,w*.226),paper,950,'left',serif,12)
 txt(heroName+'，'+(recent?'欢迎回来':'欢迎来到荔园'),x+5,top+169,29,paper,740,'left',sans,6)
 const h=p?114:91,b=p?135:103
 box(x,y,w,h,24,lime)
 txt(recent?'继续游戏':'开始游戏',x+29,y+h/2,34,ink,900)
 txt(recent?locationName(recent):'新生报到',x+w-85,y+h/2,19,ink,670,'right')
 txt('↗',x+w-43,y+h/2,35,ink,850,'center')
 hit(recent?'resume':'wander',x,y,w,h)
 const third=(w-24)/3
 ;[['browse','逛校园','map'],['rift','练战斗','rift'],['venture','开驿站','venture']].forEach(([k,label,icon],i)=>{
  const a=x+i*(third+12),cy=y+h+14
  box(a,cy,third,b,20,k===hover?'#22576b':uiGlass)
  phoneIcon(icon,a+third/2,cy+b*.31,['#adf4dc','#ffad86','#ffda92'][i],33)
  txt(label,a+third/2,cy+b*.72,24,paper,800,'center')
  hit(k,a,cy,third,b)
 })
 const row=y+h+30+b
 ;[['awards','荣誉与排行'],['tour','预告片'],['pocket','存档与设置']].forEach(([k,label],i)=>{
  const a=x+i*w/3
  txt(label,a+w/6,row+32,20,k===hover?lime:paper,700,'center',sans,5)
  hit(k,a,row,w/3,64)
 })
 const low=p?H-95:H-99
 txt('重看序章',x+4,low,19,uiMint,750)
 hit('intro',x,low-24,130,49)
 txt('GitHub  ↗',W*.945,low,19,uiMint,760,'right')
 hit('sourceMap',W*.945-155,low-24,155,50)
 credits()
 if(campusShelf){
  buttons=[];box(0,0,W,H,0,'#03162677')
  const a=(W-w)/2,r=(H-595)/2
  box(a,r,w,595,30,'#0b2636fb')
  txt('逛校园',a+28,r+53,34,paper,850)
  phoneKey('shelfClose','×',a+w-83,r+20,62,62,'#214557','',30)
  phoneKey('map','校园地图',a+24,r+109,w-48,87,lime,'map',27)
  phoneKey('sunRide','骑去文山湖看日落',a+24,r+208,w-48,80,'#ffcd92','cycle',25)
  ;[['wander','步行漫游','flight'],['start','骑车出发','cycle'],['lake','湖边钓鱼','lake'],['swans','喂天鹅','swans'],['school','赶早八','school'],['class','直接上课','class']].forEach(([k,label,icon],j)=>{
   phoneKey(k,label,a+24+j%2*(w-36)/2,r+302+floor(j/2)*89,(w-60)/2,76,'#214557',icon,22)
  })
 }
}
function kiteStop(){
 let best=Infinity,index=-1
 for(const a of paperBirds){
  if(logbook.feathers&(1<<a.i))continue
  const d=hypot(a.x-state.x,a.y-state.y)
  if(d<best){best=d;index=[6,5,4,7,10][a.i]}
 }
 return {index,best}
}
function nearestKite(){
 const {index,best}=kiteStop()
 return index>=0?'最近的纸鸢在'+spots[index][0]+'附近，约 '+round(best)+' 米。':'五只纸鸢都找到了，慢慢逛吧。'
}
function departure(){
 if(before==='home')return recent?.player||{x:spots[0][1],y:spots[0][2]}
 return state
}
function placeCard(i){
 const w=min(572,W-46),h=i===8?484:398,x=(W-w)/2,y=(H-h)/2
 const [name,u,v,,,,detail]=spots[i],s=departure()
 const from=s.air||s.aboard?spots[0].slice(1,3):[s.x,s.y]
 const d=round(hypot(u-from[0],v-from[1]))
 buttons=[];box(0,0,W,H,0,'#06122194');box(x,y,w,h,26,'#0c2c38')
 txt('校园地图     /     '+num(i+1),x+28,y+41,19,uiMint,720)
 phoneKey('placeBack','×',x+w-81,y+17,60,60,'#214557','',30)
 txt(name,x+26,y+99,38,paper,900,'left',serif)
 const eta=Math.ceil(d*1.32/8.65)
 txt(detail+'   ·   直线约 '+d+' 米   ·   骑行约 '+(eta>60?Math.ceil(eta/60)+' 分钟':max(5,eta)+' 秒'),x+28,y+150,21,paper,690)
 txt(s.air||s.aboard?'步行或骑行将从紫薇斋出发。':before==='home'?'从'+(recent?locationName(recent):'紫薇斋')+'出发，跟随地图路线。':'从当前位置出发，跟随地图路线。',x+28,y+195,19,uiMint,630)
 const a=(w-62)/2
 for(const [j,k,label] of [[0,'walkThere','走过去'],[1,'rideThere','骑过去']]){
  phoneKey(k,label,x+25+j*(a+12),y+230,a,76,j===+!!s.ride?lime:'#214557',j?'cycle':'flight',24)
 }
 if(i===8)phoneKey('sunRide','骑去文山湖看日落',x+25,y+319,w-50,70,'#ffcd92','cycle',23)
 phoneKey('warp','直接抵达',x+25,y+h-79,w-50,57,'#214557','',21)
}
async function routeFromHere(i,bike,sunset=false){
 if(state.page==='home'||state.page==='map'&&before==='home'){
  if(recent)restore(recent,false,false)
  else jump(0)
 }
 if(state.air||state.aboard||!state.z)jump(0)
 state.page='play';resetInput()
 if(!!state.ride!==bike)toggleCycle()
 const pending=navigate(i),token=wayToken
 if(sunset)sunsetRoute=true
 await pending
 if(token!==wayToken||goal!==i||state.page!=='play'||!trail.length)return
 const p=trail[min(4,trail.length-1)]
 state.yaw=state.heading=atan2(p[0]-state.x,p[1]-state.y)
 note((hand?'点「沿线走」':'按 Z')+' 自动跟随，转向可接管')
}

let lakeFrame=false
function lakeEvening(){
 resetInput();lakeFrame=true
 Object.assign(day,{hour:17.28,speed:1,weather:0,cloud:0,rain:0})
 Object.assign(state,{speed:0,heading:lakeYaw,yaw:lakeYaw,tilt:-.12,first:false})
 note(hand?'轻点取景隐藏界面，再点画面恢复':'H 隐藏或恢复界面，移动离开观景位')
}
function sunsetView(t,yaw=0,tilt=0){
 swanScene(t,{phase:'end'})
 const x=.24*sin(t*.17),a=yaw-.035
 lakeView([x,portrait?-.01:.48,portrait?2:1.69],[x+6*sin(a),.53+6*cos(a),1.59+6*Math.tan(clamp(tilt,-1.1,1.1))],portrait?53:52)
}

// Reuse the 30-second score and original cast. The preview never touches the save.
const sunsetFilm={
 labels:[
  ['荔园大学    /    下课铃','傍晚，去看日落？','小禾说，文山湖边有三个老朋友。'],
  ['校园地图    /    09','这次，骑过去','选好文山湖，跟着导航出发。'],
  ['紫薇斋    /    骑行','穿过宿舍区','路上还有时间，顺手接一单。'],
  ['菜鸟驿站    /    首单','第一笔钱，到账','再卸一车，攒够 160 币就能开店。'],
  ['货车到站    /    卸货','九件快递，一车搞定','看箱号上架，全对再奖 24 币。'],
  ['镜城    /    练一招','再等半拍……','潮钳冲过来，金条快到头了。'],
  ['职业套    /    完美格挡','就是现在！','白光亮起，守住了。'],
  ['回到荔园    /    纸鸢','风往湖边吹','沿途还有五只纸鸢，等你自己发现。'],
  ['文山湖    /    湖畔来客','原来是你们啊','一黑，一白，还有一只小灰。'],
  ['文山湖    /    取景','把今天的夕阳留下','轻点取景，或按 H 隐藏界面。']
 ],
 cameraAt(t){
  const i=floor(t/2.5),v=t/2.5-i
  if(i>=10){skyline(t,(t-25)/5);return}
  if(!i){sceneBeat(6,v);return}
  if(i===1){skyline(t,v);return}
  if(i===2){sceneBeat(4,v);filmDay.hour=16.7;return}
  if(i===3||i===4){feature.cameraAt((i===3?9:8)*2.5+v*2.5);return}
  if(i===5||i===6){
   const q=firstDayDuel(1,i===5?1.26*v:1.26+1.45*v)
   q.lesson=true;setFilm(17.1,t);drawRealm(q,t)
   const x=(q.hero.x+q.beast.x)*.5
   mirrorView([x+(i===5?3-3*v:-3+3*v),i===5?6:4.5+2*v,portrait?23:17-3*v],[x,4.5,0],portrait?56:42)
   return
  }
  if(i===7){sceneBeat(3,v);filmDay.hour=17;return}
  if(i===8){sceneBeat(5,v);filmDay.hour=17.18;return}
  setFilm(17.23+.11*v,t);sunsetView(t,.115*(1-v),-.046)
 },
 overlay(i,v){
  const y=H*(portrait?.49:.51)
  if(i===1){
   const s=min(W*.76,H*.47),x=W/2-s/2,a=H*.41-s/2
   box(x-6,a-6,s+12,s+12,12,paper)
   ctx.drawImage(plan,x,a,s,s)
   const X=x+s*527/1600,Y=a+s*1024/1600
   dot(X,Y,23+5*sin(v*10),paper);dot(X,Y,17,ink);txt('09',X,Y,17,lime,850,'center')
   box(X+22,Y-26,166,52,16,'#ffcd92');txt('骑去文山湖',X+105,Y,22,ink,820,'center')
  }
  if(i===3){
   box(W/2-240,H*.27,480,66,17,seaDark)
   txt('首单 ✓｜卸货 0/1 车｜开店 80/160 币',W/2,H*.27+33,22,lime,810,'center')
  }
  if(i===5||i===6){
   const x=W/2-176,h=portrait?y*.6:146
   box(x-18,h-30,388,60,17,midnight)
   if(i===6)txt(v<.09?'格挡！':'完美格挡成功',W/2,h,25,frost,820,'center')
   else{
    box(x,h-6,352,12,6,'#52607a');box(x+280,h-6,72,12,6,frost)
    box(x,h-6,352*clamp((v*1.26-.19)/1.18),12,6,'#ffc450')
   }
  }
 }
}

// V1.6 replay. Input and damage are deterministic, without changing active saves.
const newcomerFilm={
 labels:[
  ['九月   /   开学第一天','你好，荔园新生','我叫小禾，带你认认路吧。'],
  ['校道   /   L1 环线','小巴到站了','坐上一圈，先记住回宿舍的路。'],
  ['校园地图   /   沿线走','今天我想自己骑','让单车跟着路线走，转向就能接管。'],
  ['宿舍区   /   第一单','跑完人生第一单','取餐、送达、卸货，攒够开店的钱。'],
  ['菜鸟驿站   /   站长日志','这家店，交给你了','招骑手，扩店面，看看今天赚了多少。'],
  ['镜城   /   起始套','闪开，再出拳！','躲开重击，趁它收招时出拳。'],
  ['镜城   /   职业套','等双钳合拢','在最后一瞬格挡，震出白光。'],
  ['镜城   /   梦幻套','退一步，发波！','红光来袭，先闪避再反击。'],
  ['文山湖   /   课后','原来你还在这里','练完回到原地，接着逛校园。'],
  ['湖边   /   日落','今天就骑到这儿吧','明天，再一起去上课。']
 ],
 cameraAt(t){
  const i=floor(t/2.5),v=t/2.5-i
  if(i>=10){skyline(t,(t-25)/5);return}
  if(i===0){sceneBeat(1,v);return}
  if(i===1){shot(5.81+v*3.17);return}
  if(i===2){sceneBeat(4,v);return}
  if(i===3){shot(15+v*2.99);return}
  if(i===4){feature.cameraAt(22.5+2.5*v);return}
  if(i===6){sunsetFilm.cameraAt(12.5+4.45*v);return}
  if(i===5||i===7){
   const key='counter'+i,wave=i===7
   if(!tracks.has(key)){
    const q=encounter('fight',wave?3:1,true,4),frames=[]
    q.wait=.3;q.lesson=true;q.hero.x=-2;q.beast.x=2;q.hero.z=q.beast.z=0
    for(let j=0;j<=360;j++){
     if(j===128)dashHero(q,-PI*.48)
     if(j===187){if(wave)castPulse(q,false);else q.queued=1.8}
     if(!(j%2))frames.push(JSON.stringify(q))
     duelTick(q,1/120,0,0,false,false)
    }
    tracks.set(key,frames)
   }
   const q=JSON.parse(tracks.get(key)[round(v*171)])
   setFilm(17.1,t);drawRealm(q,t)
   const x=(q.hero.x+q.beast.x)/2
   mirrorView([x-3+5*v,6+2*v,portrait?24:17],[x,4.7,0],portrait?58:46)
   return
  }
  if(i===8){sceneBeat(5,v);return}
  setFilm(17.24+.12*v,t);sunsetView(t,-.07+.13*v,-.07)
 }
}
