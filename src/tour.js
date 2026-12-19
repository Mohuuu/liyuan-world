function view(p,q,fov=45,shift=0){
 cam.position.copy(p);cam.lookAt(q);cam.fov=portrait?fov*1.35:fov;camShift=portrait?0:shift
}
// Fixed-step combat replay retained for non-regression tests.
const tracks=new Map()
function scriptedDuel(t,key='dream',site=0){
 const index=key+'-'+site
 if(!tracks.has(index)){
  const q=encounter('fight',key==='start'?1:key==='guard'||key==='perfect'?2:3,false,site)
  q.cinematic=true
  const cache=[]
  for(let j=0;j<=1680;j++){
   if(j%2===0)cache.push(JSON.stringify(q))
   if(q.phase==='fight'){
    const b=q.beast
    if(key==='guard'&&j===147)guardDown(q)
    if(key==='fail'&&j===216)guardDown(q)
    if(key==='perfect'||key==='dream'){
     if(b.move&&!b.move.hit&&b.move.red&&b.age>.51&&q.cool===0)dashHero(q,atan2(q.hero.x-b.x,q.hero.z-b.z))
     else if(b.move&&!b.move.hit&&!b.move.red&&b.move.contact-b.age<.15&&!q.held)guardDown(q)
     if(q.held&&q.t-q.guardAt>.28)guardUp(q)
     if(key==='dream'&&(j===309||j===803))castPulse(q,false)
    }
    duelTick(q,1/120,0,0,true)
   }else finishTick(q,1/120)
  }
  tracks.set(index,cache)
 }
 return JSON.parse(tracks.get(index)[clamp(round(t*60),0,840)])
}

function setFilm(hour,t,cloud=0,rain=0,wave=false){
 filmDay={hour,t,cloud,rain,wave}
 coach.root.visible=studentModel.root.visible=hall.visible=dashRig.visible=lakeRig.root.visible=realm.root.visible=false
 realmPower=0
}
function skyline(t,u){
 setFilm(17.62+.21*u,t)
 view(V(170-35*u,122+40*u,66+8*u),V(-311,-18,68),49)
}
function splash(t){skyline(t,.5-.5*cos(t*.15))}
function busShot(k,angle,lon=7){
 coach.root.visible=true;coach.rider.visible=true;busPose(k)
 const p=onRoad(k),y=bearing(k)+angle
 view(p.clone().add(V(lon*sin(y),lon*cos(y),1.57)),p.clone().add(V(0,0,1.24)),39,.17)
}

let cut=0,u=0
const marks=[0,3,5.8,9,12,15,18,21,24,27,30,33,36,39,42,45,48,51,54,57,60]
const captions=[
 ['荔园世界','今天也要守护荔园','V 1.0'],
 ['快迟到了！','穿过田径场，赶第一节课。','早 八'],
 ['搭一段小巴','在敞开的车窗边，吹一会儿风。','环 线'],
 ['这节课你来答','三门小课，攒满九个学分。','课 堂'],
 ['午休，甩一竿','文山湖里，藏着六种鱼。','垂 钓'],
 ['同学，你的外卖','从驿站取餐，骑车送到宿舍。','跑 腿'],
 ['一车九件','看清箱号，把快递送上对应货架。','卸 货'],
 ['今天我当站长','收购驿站，扩建店面，招募加盟商。','创 业'],
 ['把骑手派到哪？','按片区调人，每一单都得算成本。','派 单'],
 ['翻开今天的账本','件费、配送、加盟租金，扣掉开销还剩多少？','日 报'],
 ['起风了','田径场上空，裂缝再次开启。','异次元'],
 ['守护者，出场','战斗只发生在镜像校园。','变 身'],
 ['直拳，摆拳，重击','起始套   /   抓住距离，打完一整套。','连 击'],
 ['等这一瞬白光','职业套   /   完美格挡，反击窗口 2.6 秒。','格 挡'],
 ['红光，闪开！','第三波起，红光重击无法格挡。','闪 避'],
 ['双掌蓄能','梦幻套   /   直线发波。','发 波'],
 ['守住这一波','裂缝里，还有更强的对手。','决 胜'],
 ['有封信，寄给你','听说落日下的文山湖，听得懂车铃。','彩 蛋'],
 ['集齐三冠','荔园全才   ×   破晓守望者   ×   荔园实业家','荣 誉'],
 ['荔园世界','今天也要守护荔园     /     终极称号「荔园传奇」','V 1.0']
]
const stationDemo={...freshShop(),level:3,areas:[1,1,1],riders:3,sites:1,orders:4,loads:3,days:14,parcels:812,meals:87,profit:1821,invest:1260,rep:76}
function shot(t){
 cut=clamp(marks.findIndex(v=>v>min(59.999,t))-1,0,marks.length-2)
 const a=t-marks[cut];u=clamp(a/(marks[cut+1]-marks[cut]))
 setFilm(7.9,t);mealBag.visible=false
 function fight(key,start,len,r,high,pan=0){
  setFilm(17.42,t)
  let q=scriptedDuel(start+len*u,key);drawRealm(q,t)
  let x=(q.hero.x+q.beast.x)/2,z=(q.hero.z+q.beast.z)/2
  const hit=q.impact?clamp(1-(q.t-q.impact.at)/.2):0
  mirrorView([x-2.4+4.4*u+hit*.18,high+u*1.27,z+r+u*.35-hit*.42],[x,4.93,z],portrait?66:45,pan)
 }
 switch(cut){
 case 0:fight('perfect',1.49,1.06,15.4,5.35,.28);break
 case 1:{
  const y=661+7.5*a,x=161.45
  setFilm(8.05,t)
  studentModel.pose(x,y,.221,0,true,7.5*a,7.5*a,1,t)
  view(V(x+4.1,y+1.99-6.5*u,1.05+1.9*u),V(x,y,1.23),41,.24);break
 }
 case 2:setFilm(8.13,t);busShot(337+46*u,.61+.63*u,7.3);break

 case 3:setFilm(9.4,t);schoolCamera({page:'select'},t);roomView([-1.4+2*u,2.14,1.86],[.5,8.64,1.66],54);break
 case 4:setFilm(12.6,t);lakeScene({phase:'lift',t:a*.72,index:0,cm:40},t);lakeView([-3.6,2.92-.46*u,2.55],[0,1.1,1.84],41,.23);break
 case 5:{
  setFilm(14.02,t)
  const x=79-5.2*a,y=490.58+.1*u
  mealBag.visible=true;studentModel.pose(x,y,.12,-PI/2+.0064,true,5.2*a,5.2*a,1,t)
  view(V(x+3.35,y-1.61+1.02*u,1.67),V(x,y,1.28),37,.21);break
 }
 case 6:{
  setFilm(14.8,t)
  const seq=[0,1,2,0,2,1,2,1,0],i=floor(a/.7)+2,placed=[0,0,0]
  for(let k=0;k<i;k++)placed[seq[k]]++
  showYard(stationDemo,{i,list:seq,last:seq[i],flight:clamp(.63-mod(a,.7),0,.38),placed},a,'film');break
 }
 case 7:case 8:case 9:{
  setFilm(15+t*.043,t)
  stationDemo.reports=[forecast({...stationDemo,days:13})];stationDemo.elapsed=620*(t-21)/9
  showYard(stationDemo,null,t,portrait?'film':'panel');break
 }
 case 10:case 11:{
  setFilm(17.22,t)
  const q=encounter(cut===10?'gate':'rise',3)
  q.t=cut===10?a:2.74*u;drawRealm(q,t)
  if(cut===10)mirrorView([-4+u*2,4.6-1.7*u,14-4*u],[1,4.6,0],52,.13)
  break
 }
 case 12:fight('start',.17,2.07,14.85,5.5,.09);break
 case 13:fight('perfect',1.1,1.48,14.8,4.4,.12);break
 case 14:fight('dream',.95,1.43,17.7,9);break
 case 15:fight('dream',2.38,1.22,22.4,10.6);break
 case 16:fight('dream',6.14,3.32,18.4,8.5);break
 case 17:setFilm(17.82,t);studentModel.pose(angler.x,angler.y,angler.z,lakeYaw,false,0,0,0,t);lakeView([4.9-u,-2.85,2.16],[0,.78,1.12],39,.32);break
 case 18:case 19:skyline(t,(t-54)/6);break
 }
}
function reel(){
 const [title,line2,badge]=captions[cut],store=[7,8,9].includes(cut),panelOn=store&&!portrait&&W>1260
 const left=panelOn?W*.48:W*.053,y=H*.81,outer=cut===0||cut===19
 shade(0,0,W,H*.22,'#08192d95','#07192d00')
 shade(0,H*.53,W,H*.47,'#080f2b00','#030c23eb')
 if(!panelOn)shade(0,0,W*.54,H,'#0a183e67','#11082400',true)
 if(!panelOn)brand(left,39,.88)
 txt('深圳大学  ·  粤海校区',W*.95,59,20,paper,700,'right',sans,6)
 ctx.save();ctx.translate(-(1-ease(u*5))*27,0);ctx.globalAlpha=.41+.59*ease(u*5)
 const flag=cut>=10&&cut<=16?orangeHot:lime
 box(left,y-(outer?165:127),146,33,16,flag)
 txt(outer?badge:badge+'  /  '+num(cut),left+73,y-(outer?148:110),18,ink,900,'center')
 txt(title,left-4,y-(outer?52:44),outer?101:65,paper,900,'left',serif,10)
 txt(line2,left,y+32,cut===0?36:portrait?21:26,paper,750,'left',sans,6)
 ctx.restore();credits()
 if(panelOn)counter({tab:['manage','riders','journal'][cut-7],offset:0,fast:true},stationDemo,true)
 if(cut===18){
  const r=portrait?.78:1,mid=W*.5
  ctx.save();ctx.translate(mid,H*.36);ctx.scale(r,r)
  for(let j=0;j<3;j++){
   const a=ease(u*4-j*.83),x=245*(j-1)
   ctx.globalAlpha=a;dot(x,25*(1-a),84,'#142639e6');dot(x,0,75,'#fdd584');dot(x,0,71,'#173044')
   txt(['学','守','业'][j],x,0,72,'#ffeab8',900,'center',serif)
  }
  ctx.restore()
 }
 box(0,H-5,W*state.time/60,5,0,frost)
 buttons=[]
 if(!manual){portalBtn('tour','新版预告',W-470,123,148,51);portalBtn('home','退出预告',W-188,123,149,51);portalBtn('sound',music.muted?'开声音':'静音',W-309,123,105,51)}
}
