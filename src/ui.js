const paper='#fffdef',ink='#063d39',deep='#053730e8',lime='#e3fa8e',peach='#ff8352',sans='"PingFang SC","Microsoft YaHei",system-ui,sans-serif',serif='"Songti SC","STSong","SimSun",serif'
function box(x,y,w,h,r,c){
 ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
}
function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill()}
function txt(s,x,y,f=22,c=paper,weight=600,align='left',type=sans,shadow=0){
 ctx.save();ctx.font=weight+' '+f+'px '+type;ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle'
 if(shadow){ctx.shadowColor='#032923bc';ctx.shadowBlur=shadow;ctx.shadowOffsetY=shadow*.22}
 ctx.fillText(s,x,y);ctx.restore()
}
function shade(x,y,w,h,a,b,side=false){
 let g=ctx.createLinearGradient(x,y,x+(side?w:0),y+(side?0:h));g.addColorStop(0,a);g.addColorStop(1,b)
 ctx.fillStyle=g;ctx.fillRect(x,y,w,h)
}
function hit(key,x,y,w,h){buttons.push({key,x,y,w,h})}
function btn(key,label,x,y,w,h=53,on=false,f=21){
 const a=hover===key
 box(x,y,w,h,h*.48,a?paper:on?lime:deep)
 txt(label,x+w/2,y+h/2,f,on||a?ink:paper,700,'center')
 hit(key,x,y,w,h)
}
function brand(x,y,s=1){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s)
 dot(18,24,12,peach);dot(35,29,11,'#ffb461')
 ctx.beginPath();ctx.ellipse(16,5,12,4,.43,0,TAU);ctx.ellipse(34,5,12,4,-.45,0,TAU);ctx.fillStyle=lime;ctx.fill()
 txt('LIYUAN  WORLD',59,22,21,paper,800)
 ctx.restore()
}
function credits(){
 txt('小红书  Lin的升级实验室',W*.055,H-37,18,paper,600,'left',sans,4)
 txt('地图数据 © OpenStreetMap contributors',W*.947,H-37,portrait?13:15,paper,500,'right',sans,4)
}
function marker(x,y,angle,r){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle)
 ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.77,r*.78);ctx.lineTo(0,r*.46);ctx.lineTo(-r*.77,r*.78);ctx.closePath()
 ctx.fillStyle='#fc593b';ctx.lineWidth=5;ctx.strokeStyle=paper;ctx.stroke();ctx.fill();ctx.restore()
}
function minimap(x,y,r){
 dot(x,y,r+6,deep);ctx.save()
 dot(x,y,r,'#b0d8cc');ctx.clip()
 let unit=state.air?.19:.57
 ctx.drawImage(plan,x-(1050+state.x)*unit,y-(1050-state.y)*unit,1600*unit,1600*unit)
 drawLines(x-state.x*unit,y+state.y*unit,unit,false)
 for(let [i,[,u,v]] of spots.entries()){
  let a=x+(u-state.x)*unit,b=y-(v-state.y)*unit;if(i===arenas[activeArena()].spot){dot(a,b,12,'#c6a9ff');dot(a,b,9,'#451ab6')}dot(a,b,6,ink);dot(a,b,3.5,stamps.has(i)?lime:paper)
 }
 marker(x,y,state.aboard?bearing(line):state.yaw,15);ctx.restore()
 dot(x,y-r+5,14,ink);txt('N',x,y-r+5,16,paper,800,'center')
 hit('map',x-r,y-r,2*r,2*r)
}
function mapPage(){
 box(0,0,W,H,0,'#052925d9')
 let n=portrait?min(W-56,H-548):min(H-135,W-443),x=portrait?(W-n)/2:(W-n-343)/2,y=portrait?101:(H-n)/2+16
 box(x-6,y-6,n+12,n+12,22,paper);ctx.save();ctx.beginPath();ctx.roundRect(x,y,n,n,17);ctx.clip();ctx.drawImage(plan,x,y,n,n);ctx.restore()
 let mx=portrait?(W-min(W-42,760))/2:x+n+37,my=portrait?y+n+34:y
 txt('校园地图',x,y-43,30,paper,850)
 txt('已打卡 '+stamps.size+' / 12',x+152,y-40,19,lime)
 btn('back','关闭  ×',x+n+(portrait?0:342)-117,y-62,117,42,false,19)
 if(n>431)txt('纸鸢  '+featherCount()+' / 5',x+301,y-40,19,'#ffcd81')
 let q=n/1600
 drawLines(x+1050*q,y+1050*q,q,true)
 const offsets=[[0,20],[31,-2],[-8,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]]
 for(let [i,[name,u,v]] of spots.entries()){
  let sx=x+(u+1050)*q,sy=y+(1050-v)*q,ax=sx+offsets[i][0],ay=sy+offsets[i][1]
  const active=hover==='to'+i,c=active?peach:stamps.has(i)?'#078270':ink
  if(i<2){ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(ax,ay);ctx.stroke()}
  if(i===arenas[activeArena()].spot)dot(ax,ay,22,'#8043fd');dot(ax,ay,16,paper);dot(ax,ay,14,c);txt(num(i+1),ax,ay,15,paper,800,'center')
  hit('to'+i,ax-15,ay-15,30,30)
  let step=portrait?52:n/13.56,ty=my+step*(portrait?floor(i/2):i),tw=portrait?(min(W-42,760)-12)/2:305,tx=mx+(portrait?i%2*(tw+12):0)
  box(tx,ty,tw,step-6,11,active?lime:'#f0fff217')
  txt(num(i+1),tx+14,ty+step/2-3,17,active?ink:lime,800)
  txt(i===8?(activeArena()===2?'文山湖 · 天鹅':'文山湖 · 钓鱼 / 天鹅'):i===11?'设计楼 · 上课':name,tx+54,ty+step/2-3,min(21,step*.53),active?ink:paper,700)
  const id=[6,5,4,7,10].indexOf(i)
  if(id>=0&&!(logbook.feathers&1<<id)){
   const u=tx+tw-(i===arenas[activeArena()].spot?111:56)
   txt('鸢',u,ty+step/2-3,17,active?ink:'#ffca72',820,'center')
  }
  if(i===arenas[activeArena()].spot){box(tx+tw-82,ty+step/2-16,52,26,9,'#8451db');txt('裂缝',tx+tw-56,ty+step/2-3,15,paper,770,'center')}
  txt(stamps.has(i)?'✓':'↗',tx+tw-23,ty+step/2-3,22,active?ink:stamps.has(i)?lime:paper,800,'center')
  hit('to'+i,tx,ty,tw,step-6)
 }
 if(state.z&&before!=='home')marker(x+(state.x+1050)*q,y+(1050-state.y)*q,state.aboard?bearing(line):state.yaw,13)
 let cy=portrait?my+323:y+n-56
 if(before==='home'||state.aboard||state.air)txt('点选地点，直接抵达',mx,cy+19,18,lime)
 else{
  let w=portrait?(min(W-42,760)-14)/2:147
  btn('routeMode','路线导航',mx,cy,w,46,mapMode==='navigate')
  btn('jumpMode','直接抵达',mx+w+10,cy,w,46,mapMode==='direct')
 }
 txt('简化场景  ·  地图数据 © OpenStreetMap contributors',portrait?mx:x,y+n+(portrait?419:30),15,paper,400)
}
function drawLines(x,y,u,big){
 const put=(p)=>[x+u*p.x,y-u*p.y]
 function path(data,col,w,stride){
  ctx.beginPath()
  for(let i=0;i<data.length;i+=stride){
   const a=data[i],px=x+a[0]*u,py=y-a[1]*u
   if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)
  }
  ctx.lineWidth=w;ctx.lineJoin='round';ctx.strokeStyle=col;ctx.stroke()
 }
 path(loopPath,state.aboard?'#008765':'#057f80b8',big?2:3,6)
 for(let o of platforms){let p=put(o);dot(...p,5,paper);dot(...p,3,tealCol)}
 if(goal>=0){
  path(trail,paper,7,1);path(trail,'#ee5027',4,1)
  let [,a,b]=spots[goal];dot(x+a*u,y-b*u,10,peach)
 }
 const p=put(onRoad(line))
 dot(...p,big?7:8,ink);dot(...p,big?5:6,'#ffc231')
}
const tealCol='#00887e'
function roadMarks(){
 if(state.air||state.aboard)return
 function place(x,y,z){
  const p=V(x,y,z).project(cam)
  return p.z>1||p.z<0||abs(p.x)>.97||abs(p.y)>.92?null:[W*(1+p.x)/2,H*(1-p.y)/2]
 }
 if(goal>=0){
  let prev=null
  for(let i=0;i<min(19,trail.length);i++){
   const [x,y]=trail[i],p=place(x,y,terrain(x,y)/6+.22)
   if(delivery&&p&&p[1]>H*.405&&abs(p[0]-W/2)<H*.105){prev=null;continue}
   if(p&&prev&&i>1){
    ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(...p)
    ctx.strokeStyle='#0f695cc4';ctx.lineWidth=clamp(15-i,3,13);ctx.stroke()
    ctx.strokeStyle=lime;ctx.lineWidth=clamp(10-i*.54,2,9);ctx.stroke()
   }
   if(p&&i>1&&i%3===floor(elapsed*5)%3)dot(...p,max(2,9-i*.44),paper)
   prev=p
  }
 }
 if(delivery)return
 for(let o of platforms){
  let d=platformDist(o);if(d>68)continue
  let p=place(o.x,o.y,3.36+d*.08)
  if(!p||p[1]<165)continue
  box(p[0]-66,p[1]-18,132,36,16,deep);txt('L1  ·  '+round(d)+' m',p[0],p[1],18,lime,750,'center')
 }
}
function stationsUI(){
 box(0,0,W,H,0,'#062927c9')
 let x=W/2-280,y=H/2-343
 box(x,y,560,686,32,ink)
 txt('L1    荔园小巴',x+37,y+60,35,lime,850)
 btn('back','关闭  ×',x+411,y+34,111,48)
 txt('选站直达站台，按 E 或点「上车」搭乘。',x+40,y+117,21,paper,500)
 box(x+63,y+177,4,355,2,lime)
 for(let [i,o] of platforms.entries()){
  const v=y+174+71*i,near=i===nearestStop()
  dot(x+65,v,14,lime);dot(x+65,v,7,ink)
  txt(num(i+1),x+95,v,19,lime);txt(o.name,x+141,v,24)
  if(near)txt('最近',x+322,v,17,lime)
  btn('stop'+i,'去站台',x+388,v-24,130,48,true)
 }
 txt('游戏环线  ·  约 2 分半一圈  ·  每站停靠 4 秒',x+38,y+606,20,paper)
 txt('到站按 E 下车，途中可提前预约下一站。',x+38,y+643,19,lime)
}
function paint(){
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);buttons=[]
 if(pocket){panel();return}
 if(state.page==='shop')counter()
 if(state.page==='swans')swanHUD()
 if(state.page==='fish')fishUI(fishing,logbook)
 if(state.page==='school')schoolUI(study,grades)
 if(state.page==='rift')realmUI(duel)
 if(state.page==='home')home()
 if(state.page==='play'&&showUI)playUI()
 if(state.page==='sky')dayMenu()
 if(state.page==='map')mapPage()
 if(state.page==='stops')stationsUI()
 if(state.page==='tour'){if(music===freshTrack)echoes.titles(false,true);else if(music===cityTrack)echoes.titles(true);else if(music===echoesTrack)echoes.titles();else if(music===featureTrack)feature.titles();else reel()}
 if(state.page==='intro')storyHUD()
 if(!campusMenu&&!['tour','intro'].includes(state.page))medalBanner()
}
