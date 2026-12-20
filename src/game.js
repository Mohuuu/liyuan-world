// Each endpoint has a walkable perspective and a sightline in the same coordinate system.
const spots=[
 ['紫薇斋',53,489,92,492,7,'荔苑一号'],
 ['菜鸟驿站',84,488,81,477,2.3,'宿舍区'],
 ['元平体育馆',48,668,20,663,6,'星空广场'],
 ['田径运动场',162,663,149,700,3,'北区运动场'],
 ['汇星楼',-238,514,-239,571,27,'科技楼'],
 ['汇典楼',-339,290,-351,349,10,'图书馆北馆'],
 ['立德门',-633,329,-607,329,4.3,'校园西侧'],
 ['时光广场',-478,298,-468,324,4.8,'校园中轴'],
 ['文山湖',-523,26,-557,79,1.2,'湖畔小桥'],
 ['召南天桥',-121,1,-98,-23,9.78,'南北连廊'],
 ['南区运动广场',48,200,116,157,2,'运动区'],
 ['设计教学楼',51,-161,62,-106,13,'南区']
]
const state={page:'home',time:0,x:0,y:0,z:0,yaw:0,tilt:0,air:false,sprint:false,walk:0,dist:0,selected:0}
let buttons=[],pressed={},touch={},joy={x:0,y:0},hover='',W,H,scale,portrait,hand,msg='',until=0,stamps=new Set(),showUI=true,mapGeom
const num=v=>String(v).padStart(2,'0'),idx=(x,y)=>round((1050-y)*2)*3200+round((x+1050)*2)
function terrain(x,y){return x < -1049||x>548||y < -548||y>1049?255:nav[idx(x,y)]}
function note(s){msg=s;until=elapsed+2.15}
function visit(i){
 if(stamps.has(i))return
 stamps.add(i)
 try{playerStore.setItem('lyw2',JSON.stringify([...stamps]))}catch{}
 note(stamps.size===spots.length?'全图点亮  ·  荔园漫游家':'已打卡  ·  '+spots[i][0]+'   '+stamps.size+' / '+spots.length)
}
function resetInput(){lakeFrame=false;cruise=false;pressed={};touch={};joy={x:0,y:0};buttons=[];until=0;showUI=true}
function jump(i){
 stopRoute()
 const [title,x,y,a,b,z]=spots[i]
 let h=terrain(x,y)
 if(h===255)throw Error(title+' blocked')
 resetInput()
 Object.assign(state,{page:'play',selected:i,x,y,first:false,z:h/6+1.75,air:false,yaw:atan2(a-x,b-y),heading:atan2(a-x,b-y),tilt:-.173,speed:0,spin:0,ride:false,aboard:false,hop:0,lean:0,walk:0,dist:0})
 visit(i)
}
function closest(){
 let best=Infinity,n=0;spots.forEach(([,x,y],i)=>{let d=hypot(x-state.x,y-state.y);if(d<best){best=d;n=i}})
 return [n,best]
}
function flight(){
 cruise=false
 if(state.aboard)return
 stopRoute();state.ride=false;state.speed=state.hop=0
 if(!state.air){
  state.air=true;state.z=144;state.tilt=-1.014
  note('航拍模式  ·  '+(hand?'拖动转向，摇杆移动':'Q 下降   E 升高   滚轮调整高度'))
 }else{
  let x=state.x,y=state.y
  if(terrain(x,y)===255){
   let found=false
   for(let d=1;d<110&&!found;d++)for(let a=0;a<TAU;a+=.151){
    let u=x+cos(a)*d,v=y+sin(a)*d
    if(terrain(u,v)!==255){x=u;y=v;found=true;break}
   }
   if(!found){jump(closest()[0]);return}
  }
  Object.assign(state,{x,y,z:terrain(x,y)/6+1.75,tilt:-.18,air:false,heading:state.yaw});note('已回到地面')
 }
}
Object.assign(state,{ride:false,aboard:false,hop:0,vy:0,spin:0,heading:0,lean:0,speed:0,first:false})
let sunsetRoute=false
function openStops(){before=state.page;resetInput();state.page='stops'}
function toggleCycle(){
 const s=state
 if(s.page!=='play'||s.air||s.aboard)return
 cruise=false;s.ride=!s.ride;s.hop=0;s.vy=0;s.lean=0;s.speed=0;s.heading=s.yaw;s.tilt=-.211;s.first=false
 note(s.ride?(hand?'向前推摇杆骑行，左右转弯':'W 骑行   A / D 转向   S 刹车   空格响铃'):'已还车  ·  步行模式')
}
let fx=null,chimeAt=-3
function bell(){
 ringSecret()
 if(!prefs.sound)return
 if(elapsed-chimeAt<.6)return
 chimeAt=elapsed
 try{
  fx??=new AudioContext();fx.resume()
  for(let t of [0,.122])for(let [freq,volume] of [[1430,.094],[2260,.034],[4210,.011]]){
   const o=fx.createOscillator(),g=fx.createGain(),start=fx.currentTime+t
   o.frequency.value=freq*(t?1.07:1);o.connect(g);g.connect(fx.destination)
   g.gain.setValueAtTime(volume*[0,.57,1][prefs.sound],start);g.gain.exponentialRampToValueAtTime(.00001,start+.81)
   o.start(start);o.stop(start+.94)
  }
 }catch{}
}
function leap(){
 if(state.air||state.aboard)return
 if(state.ride)bell()
 else if(state.hop<=0){state.vy=4.08;state.hop=.001}
}
function walk(dt){
 let s=state
 if(s.page!=='play')return
 stepBus(dt)
 if(s.aboard)return
 const key=(a,b)=>Number(!!(pressed[a]||pressed[b]))
 let dx=clamp(joy.x+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),-1,1),dy=clamp(-joy.y+key('KeyW','ArrowUp')-key('KeyS','ArrowDown'),-1,1)
 if(lakeFrame&&(cruise||hypot(dx,dy)>.08||!s.ride||s.first||s.air))lakeFrame=false
 if(cruise&&(dy<-.1||goal>=0&&(hypot(dx,dy)>.08||pressed.KeyL||pressed.KeyJ)))cruise=false
 const guided=cruise&&goal>=0
 if(cruise)dy=1
 let fast=pressed.ShiftLeft||pressed.ShiftRight||s.sprint
 let norm=hypot(dx,dy),speed=(s.air?68:3.68)*(fast?1.82:1)*dt/max(1,norm)
 s.yaw+=(key('KeyL','KeyL')-key('KeyJ','KeyJ'))*dt*1.76
 if(s.air)s.z=clamp(s.z+(key('KeyE','up')-key('KeyQ','down'))*dt*96,100,740)
 if(s.ride){
  let want=dy>0?(fast?12.7:8.65)*dy:0
  s.speed+=clamp(want-s.speed,-dt*(dy<-.06?18:4.8),dt*6.38)
  s.yaw+=dt*dx*(1.91-.55*clamp(s.speed/10))
  if(!guided)s.heading=s.yaw
  s.lean=lerp(s.lean,.247*dx*clamp(s.speed/6),clamp(dt*8))
  dx=0;dy=1;speed=s.speed*dt
 }else if(!guided&&norm>.075&&!s.air)s.heading+=turn(s.yaw+atan2(dx,dy)-s.heading)*min(1,dt*16)
 const vx=(dx*cos(s.yaw)+dy*sin(s.yaw))*speed,vy=(dy*cos(s.yaw)-dx*sin(s.yaw))*speed
 if(s.air){s.x=clamp(s.x+vx,-1000,508);s.y=clamp(s.y+vy,-530,1036);return}
 let moved=guided?followRoute(s,speed,dt):0
 const steps=max(1,Math.ceil(hypot(vx,vy)/.16)),sx=vx/steps,sy=vy/steps
 for(let j=0;!guided&&j<steps;j++){
  let u=s.x,v=s.y
  if(abs(terrain(u+sx,v)-terrain(u,v))<=5)s.x+=sx
  if(abs(terrain(s.x,v+sy)-terrain(s.x,v))<=5)s.y+=sy
  moved+=hypot(s.x-u,s.y-v)
 }
 stalled=cruise&&dt>0&&moved<dt*.12?stalled+dt:0
 if(stalled>1){cruise=false;s.speed=0;note('前方有障碍，已停下。请转向后再出发')}
 if(s.ride&&moved<speed*.19)s.speed=0
 if(s.ride)s.spin+=moved
 if(s.hop>0){s.vy-=dt*10.5;s.hop=max(0,s.hop+dt*s.vy)}
 s.dist+=moved;s.walk=lerp(s.walk,moved>0?1:0,clamp(dt*15))
 s.z=lerp(s.z,1.75+terrain(s.x,s.y)/6,clamp(dt*16))
 const [i,d]=closest();if(d<13)visit(i)
 if(goal>=0&&elapsed>=wayClock)trace()
}
function ground(x,y,z){return z-1.75+.076}
function displayPlayer(){
 const s=state
 if(s.aboard||s.air||s.first){studentModel.root.visible=false;return}
 studentModel.pose(s.x,s.y,ground(s.x,s.y,s.z),s.heading,s.ride,s.dist,s.spin,s.walk,elapsed,s.lean,s.hop,!s.ride&&day.rain>.25?[null,V(.23,.231,1.11)]:null)
}
function follow(){
 const s=state,seat=s.aboard,theta=seat?bearing(line)+s.yaw:s.yaw
 if(seat&&s.first){
  seatView(line,s.yaw,s.tilt);return
 }
 if(!seat&&(s.first||s.air)){
  cam.position.set(s.x,s.y,s.z+(s.air?0:s.hop+.023*s.walk*sin(s.dist*3.6)))
  cam.lookAt(s.x+sin(theta)*cos(s.tilt),s.y+cos(theta)*cos(s.tilt),cam.position.z+sin(s.tilt))
  cam.fov=portrait?79:s.air?53:65;return
 }
 const phi=clamp(s.tilt,-1.19,.125)
 let r=seat?9.15:s.ride?4.9:3.81
 const dx=sin(theta),dy=cos(theta),h=seat?1.25:s.z-1.75+1.08+s.hop*.36
 if(!seat)for(let j=.39;j<r;j+=.17){
  let v=terrain(s.x-dx*j,s.y-dy*j)
  if(v===255||abs(v/6-s.z+1.75)>1.08){r=max(.54,j-.29);break}
 }
 if(r<1.42&&!seat){studentModel.root.visible=false;cam.position.set(s.x,s.y,s.z+s.hop);cam.lookAt(s.x+dx,s.y+dy,cam.position.z+Math.tan(phi));cam.fov=65;return}
 cam.position.set(s.x-r*cos(phi)*dx,s.y-r*cos(phi)*dy,h-r*sin(phi)+.33)
 cam.lookAt(s.x+.61*dx,s.y+.61*dy,h+.13)
 cam.fov=portrait?63:seat?53:s.ride?54+clamp(s.speed/10)*6:50
}
let camShift=0
function camera(){
 realmPower=0;realm.root.visible=false
 camShift=0
 lakeRig.root.visible=false
 hall.visible=false;dashRig.visible=false
 if(state.page==='school'){
  coach.root.visible=false;studentModel.root.visible=false;schoolCamera(study,elapsed);return
 }
 let s=state
 if(s.page==='play'&&lakeFrame){sunsetView(elapsed,s.yaw-lakeYaw,s.tilt+.12);return}
 if(s.page==='swans'){swanScene(feeding.time,feeding);return}
 if(s.page==='fish'){
  coach.root.visible=false;lakeScene(fishing,elapsed);return
 }
 coach.root.visible=true;coach.rider.visible=s.aboard&&!s.first;busPose(line)
 if(s.page==='home'||s.page==='map'&&!s.z||s.page==='stops'&&!s.z){splash(elapsed);return}
 if(s.page==='intro'){storyShot(s.time);return}
 if(s.page==='tour'){if(music===freshTrack)(campusPromo==='tour'?newcomerFilm:campusPromo==='sunset'?sunsetFilm:freshFilm).cameraAt(s.time);else if(music===cityTrack)cityFilm.cameraAt(s.time);else if(music===echoesTrack)echoes.cameraAt(s.time);else if(music===featureTrack)feature.cameraAt(s.time);else shot(s.time);return}
 if(hypot(s.x-angler.x,s.y-angler.y)<110){
  lakeRig.root.visible=true;lakeRig.rig.visible=false;swim(elapsed);swanScene(elapsed)
 }
 displayPlayer();follow()
 if(!s.aboard&&!s.air){
  const a=coach.root.position,ray=new T.Line3(cam.position,V(s.x,s.y,s.z-.6)),b=ray.closestPointToPoint(a,true,V())
  if(hypot(a.x-b.x,a.y-b.y)<1.94&&b.z<2.69)coach.root.visible=false
 }
}

function seatView(k,yaw,tilt){
 const p=onRoad(k),dir=bearing(k),angle=dir+yaw+1.42
 cam.position.set(p.x+cos(dir)*.422+sin(dir)*.64,p.y-sin(dir)*.422+cos(dir)*.64,p.z+1.55)
 cam.lookAt(cam.position.x+sin(angle),cam.position.y+cos(angle),cam.position.z+Math.tan(clamp(tilt+.19,-1.13,1.1)))
 cam.fov=portrait?80:71
}
