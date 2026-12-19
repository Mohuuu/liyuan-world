const music=document.getElementById('music')
function frame(){
 const wasInHall=hall.visible,wasDepot=yard.root.visible
 yard.root.visible=magicFish.visible=false;mealBag.visible=!!delivery&&state.page==='play'
 if(state.page==='rift'){
  hall.visible=lakeRig.root.visible=dashRig.visible=coach.root.visible=studentModel.root.visible=false
  camShift=0;drawRealm(duel,duel.clock)
 }else if(state.page==='shop'){
  coach.root.visible=studentModel.root.visible=hall.visible=dashRig.visible=lakeRig.root.visible=realm.root.visible=false;realmPower=0
  showYard(shop(),biz.job,biz.t,biz.job?'sort':'panel')
 }else{
  camera()
  if(state.page==='play'&&eggAt>0&&elapsed-eggAt<7&&nearLake())magicView(elapsed-eggAt)
 }
 realmLight(realmPower);dayScene()
 if(wasInHall!==hall.visible||wasDepot!==yard.root.visible)ren.shadowMap.needsUpdate=true
 renderWorld();paint()
}
async function start(){
 lights();resize();await Promise.all([unpack(),plan.decode()]);initTraffic();initLake();initHall();initRift();initDay();initDepot()
 try{stamps=new Set(JSON.parse(playerStore.getItem('lyw2')||'[]'))}catch{}
 loadSlots();if(logbook.shop&&!goodShop(logbook.shop))delete logbook.shop
 if(honors.last==='赤光破晓者'&&honors.best>=3)shop().parry=true
 const out=document.createElement('canvas'),ink=out.getContext('2d',{alpha:false})
 window.snap=t=>{
  if(t>=0){elapsed=t;state.page='tour';state.time=t}
  frame()
  if(out.width!==hud.width||out.height!==hud.height){out.width=hud.width;out.height=hud.height}
  ink.drawImage(screen3,0,0,out.width,out.height);ink.drawImage(hud,0,0)
  return out.toDataURL('image/jpeg',.953).split(',')[1]
 }
 frame();document.getElementById('busy').style.display='none';window.ready=true
 if(!manual)requestAnimationFrame(loop)
}
start().catch(e=>{console.error(e.stack);window.failed=true;document.getElementById('progress').textContent='请使用支持 WebGL 2 的新版浏览器打开，并开启图形加速'})
let before='home',last=0
function loop(t){
 let dt=last?clamp((t-last)/1000,0,.092):0;last=t
 if(pocket){paint();requestAnimationFrame(loop);return}
 if(state.page==='rift')realmStep(dt)
 else if(state.page!=='map')elapsed+=dt
 if(state.page==='tour'){
  state.time+=dt
  if(music.currentTime>.05&&!music.paused)state.time=music.currentTime
  if(state.time>=60)action('home')
 }
 if(state.page==='fish'&&!fishing.book)fishTick(dt)
 if(state.page==='school')studyTick(dt)
 tickDay(dt);walk(dt)
 businessTick(dt);syncMedals()
 if(['play','fish','shop'].includes(state.page)&&(saveDelay-=dt)<=0)checkpoint()
 frame();requestAnimationFrame(loop)
}
function action(k){
 if(k==='sourceMap'&&state.page==='home'){window.open('https://github.com/Mohuuu/liyuan-world','_blank','noopener,noreferrer');return}
 if(biz){shopAction(k);return}
 if(delivery&&!pocket){
  if(k==='deliver'){handOver();return}
  if(k==='drop'||k==='cancel'){cancelOrder();return}
  if(!['cycle','view','leap','fast','cruise'].includes(k)){note('请先送达餐点或放弃订单');return}
 }
 if(!pocket&&(k==='venture'||k==='awards')){openBiz(k==='venture'?'work':'awards');return}
 if(pocket||['pocket','resume','cruise'].includes(k)){pocketAction(k);return}
 if(['home','school','class','lake','fish','rift','map','stations','sky','done','leave'].includes(k))checkpoint()
 if(dayAction(k))return
 if(state.page==='rift'){realmAction(k);return}
 if(k==='rift'){openRift();return}
 if(state.page==='school'){schoolAction(k);return}
 if(k==='school'||k==='class'){enterSchool(k==='school');return}
 if(k==='lake'||k==='fish'){goFish();return}
 if(state.page==='fish'){fishAction(k);return}
 if(k==='sound'){music.muted=!music.muted;if(!music.muted&&music.volume===0)music.volume=.57;return}
 if(k==='start'){jump(0);toggleCycle();return}
 if(k==='cycle'){toggleCycle();return}
 if(k==='view'){if(!state.air)state.first=!state.first;return}
 if(k==='leap'){leap();return}
 if(k==='bus'){busAction();return}
 if(k==='stations'){openStops();return}
 if(k.startsWith('stop'))return stationJump(Number(k.slice(4)))
 if(k==='cancel'){stopRoute();return}
 if(k==='routeMode'||k==='jumpMode'){mapMode=k==='routeMode'?'navigate':'direct';return}
 if(/^to\d+$/.test(k))return before==='play'&&!state.air&&!state.aboard&&mapMode==='navigate'?navigate(Number(k.slice(2))):jump(Number(k.slice(2)))
 if(k==='fast'){state.sprint=!state.sprint;return}
 if(k==='flight'){cruise=false;flight();return}
 resetInput()
 if(k==='home'){stopRoute();state.ride=state.aboard=state.air=state.first=false;state.page='home';state.z=0;music.pause()}
 if(k==='map'){mapMode='navigate';before=state.page;state.page='map'}
 if(k==='back')state.page=before
 if(k==='tour'){music.muted=!prefs.sound;music.volume=volume();state.page='tour';state.time=0;music.currentTime=0;music.play().catch(()=>{})}
}
function pos(e){
 let x=e.clientX*W/innerWidth,y=e.clientY*H/innerHeight
 let b=buttons.find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)
 return {x,y,key:b?.key||''}
}
hud.addEventListener('pointerdown',e=>{
 e.preventDefault()
 let p=pos(e),k=p.key
 if(pocket&&!k)return
 if(state.page==='sky'&&!k)return
 hud.setPointerCapture(e.pointerId)
 if(state.page==='rift'&&(k==='jab'||k==='guard')){
  touch[e.pointerId]=p;pressed[k]=true;realmAction(k);return
 }
 if(k&&k!=='joy'&&k!=='up'&&k!=='down'){action(k);hover='';return}
 if(state.page!=='play'&&state.page!=='rift')return
 touch[e.pointerId]=p
 if(k==='up'||k==='down')pressed[k]=true
 if(k==='joy'){cruise=false;joystick(p)}
})
function joystick({x,y}){
 let u=x-153,v=y-H+158,m=max(67*padRatio(),hypot(u,v))
 joy.x=u/m;joy.y=v/m
}
hud.addEventListener('pointermove',e=>{
 let p=pos(e),a=touch[e.pointerId]
 hover=e.pointerType==='mouse'?p.key:'';hud.style.cursor=hover?'pointer':state.page==='play'?'grab':'default'
 if(!a)return
 if(a.key==='joy')joystick(p)
 else if(!a.key&&state.page==='play'){
  state.yaw+=(p.x-a.x)*.0041*[.6,1,1.65][prefs.look];state.tilt=clamp(state.tilt+(p.y-a.y)*.0035*[.6,1,1.65][prefs.look],-1.53,1.35)
  a.x=p.x;a.y=p.y
 }
})
function end(e){
 const k=touch[e.pointerId]?.key
 if(k==='joy')joy={x:0,y:0}
 delete touch[e.pointerId]
 if(!Object.values(touch).some(o=>o.key===k)){
  if(k==='up'||k==='down'||k==='jab'||k==='guard')pressed[k]=false
  if(k==='guard'&&duel&&!pressed.KeyF)guardUp(duel)
 }
}
for(let t of ['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(t,end)
hud.addEventListener('contextmenu',e=>e.preventDefault())
hud.addEventListener('wheel',e=>{if(state.air&&state.page==='play')state.z=clamp(state.z+e.deltaY*.29,100,740)})
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 const k=e.code,p=state.page
 if(pocket){if(k==='Escape'||k==='KeyP')closePanel();return}
 if(biz){
  if(k==='Escape')shopAction('closeBiz')
  else if(/^Digit[123]$/.test(k))shopAction('bin'+(Number(k[5])-1))
  return
 }
 if(delivery&&p==='play'){
  if(k==='Enter'||k==='KeyR'){handOver();return}
  if(k==='Escape'){cancelOrder();return}
  if(!['KeyA','KeyW','KeyS','KeyD','KeyB','Space','KeyV','KeyL','KeyJ','ShiftLeft','ShiftRight'].includes(k)&&!k.startsWith('Arrow'))return
 }
 if((p==='play'||p==='home')&&k==='KeyN'){action('venture');return}
 if(k==='KeyP'&&(p==='home'||p==='play')){openPanel();return}
 if(p==='sky'){if(k==='Escape'||k==='KeyT'||k==='Enter')action('done');return}
 if(p==='play'&&(k==='KeyT'||k==='KeyC')){action(k==='KeyT'?'sky':'chat');return}
 if(p==='rift'){
  e.preventDefault()
  if(k==='Escape')realmAction('return')
  else if(k==='Enter')realmAction('enter')
  else if(k==='KeyF'){pressed.KeyF=true;realmAction('guard')}
  else if(k==='KeyL')realmAction('pulse')
  else if(k==='KeyJ'){pressed.KeyJ=true;realmAction('jab')}
  else if(k==='Space'||k==='KeyK')realmAction('dash')
  else if(k==='KeyP')realmAction('pause')
  else pressed[k]=true
  return
 }
 if(p==='play'&&k==='KeyG'){action('rift');return}
 if(p==='school'){
  e.preventDefault()
  schoolKey(k);return
 }
 if(k==='KeyR'&&p==='play'&&nearClass()){action('class');return}
 if(p==='fish'){
  if(k==='Escape')fishAction(fishing.book?'closeBook':'leave')
  if(k==='Space'||k==='Enter'){e.preventDefault();fishAction('cast')}
  if(k==='KeyG')fishAction(fishing.book?'closeBook':'book')
  return
 }
 if(k==='KeyR'&&p==='play'&&nearLake()){action('fish');return}
 if(k==='Escape')action(p==='map'||p==='stops'?'back':'home')
 else if(p==='play'&&k==='KeyB')toggleCycle()
 else if(p==='play'&&k==='Space'){e.preventDefault();leap()}
 else if(p==='play'&&k==='KeyV')action('view')
 else if(p==='play'&&k==='KeyE'&&!state.air)busAction()
 else if(k==='KeyM'&&p!=='tour'&&p!=='stops')action(p==='map'?'back':'map')
 else if(p==='home'&&k==='Enter')action(recent?'resume':'wander')
 else if(p==='play'&&k==='KeyF')action('flight')
 else if(p==='play'&&k==='KeyH')showUI=!showUI
 else pressed[k]=true
})
addEventListener('keyup',e=>{delete pressed[e.code];if(e.code==='KeyF'&&duel&&!pressed.guard)guardUp(duel)})
addEventListener('blur',()=>{if(duel)guardUp(duel,true);pressed={};touch={};joy={x:0,y:0}})
addEventListener('resize',()=>{if(window.ready){resize();resetInput();if(duel)guardUp(duel,true);frame()}})
