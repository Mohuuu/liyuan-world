const classicTrack=document.getElementById('music'),featureTrack=document.getElementById('promo')
const echoesTrack=document.getElementById('echoes')
const cityTrack=document.getElementById('cityTrack')
const freshTrack=document.getElementById('freshTrack')
let music=freshTrack,campusPromo='tour'
function frame(){
 if(state.page!=='play'||pocket){campusMenu=false;releaseLook()}
 if(state.page!=='play'||delivery)guide=null
 if(letterRig)letterRig.visible=false
 resetCast()
 if(flock)flock.group3.visible=false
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
 traceGate();realmLight(realmPower);dayScene()
 if(wasInHall!==hall.visible||wasDepot!==yard.root.visible)ren.shadowMap.needsUpdate=true
 renderWorld();paint()
}
async function start(){
 if(!window.DecompressionStream)return splashLoad.fail('浏览器版本较旧，请使用新版 Safari 或 Chrome')
 try{lights();resize()}catch{return splashLoad.fail('无法启动 WebGL 2，请开启硬件加速或换用浏览器')}
 await Promise.all([unpack(),plan.decode(),initCard()])
 if(window.failed)return
 splashLoad.update(91,'正在布置湖畔与街道')
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 initTraffic();initLake();initHall();initRift();initDay();initDepot();initFair()
 splashLoad.update(97,'正在点亮第一盏灯')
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
 frame();splashLoad.finish()
 if(!manual)requestAnimationFrame(loop)
}
start().catch(e=>{console.error(e.stack);splashLoad.fail('场景初始化失败，请刷新或换用新版浏览器')})
let before='home',last=0
function loop(t){
 let dt=last?clamp((t-last)/1000,0,.092):0;last=t
 if(pocket||campusMenu){paint();requestAnimationFrame(loop);return}
 if(state.page==='intro'){
  if(!document.hidden)state.time+=dt
  if(!openingMusic.paused&&openingMusic.currentTime>.05)state.time=max(state.time-dt,openingMusic.currentTime)
  if(state.time>=storyDuration-.01){finishStory();grabLook(false)}
 }
 if(state.page==='rift')realmStep(dt)
 else if(state.page!=='map')elapsed+=dt
 if(state.page==='tour'){
  state.time+=dt
  if(music.currentTime>.05&&!music.paused)state.time=music.currentTime
  if(state.time>=((music===freshTrack||music===echoesTrack||music===cityTrack)?30:music===featureTrack?40:60))action('home')
 }
 if(state.page==='swans')feedTick(dt)
 if(state.page==='fish'&&!fishing.book)fishTick(dt)
 if(state.page==='school')studyTick(dt)
 tickDay(dt);walk(dt);guideTick()
 businessTick(dt);syncMedals()
 if(['play','fish','swans','shop'].includes(state.page)&&(saveDelay-=dt)<=0)checkpoint()
 frame();requestAnimationFrame(loop)
}
function action(k){
 if(k==='hideUI'){showUI=false;buttons=[];return}
 const was=canExplore()
 if(state.page==='home'){
  campusShelf=k==='browse'
  if(k==='browse'||k==='shelfClose'){buttons=[];return}
 }
 if(k==='sunRide'){destination=-1;routeFromHere(8,true,true);grabLook();return}
 if(k==='mobileMenu'){setMenu(!campusMenu);return}
 if(campusMenu){campusMenu=false;menuWelcome=false;last=0;buttons=[]}
 if(k==='skipGuide')finishGuide()
 else if(k==='teach')beginGuide()
 else if(k==='intro'&&state.page==='home')startStory(false)
 else if(state.page==='intro'){if(k==='skipIntro')finishStory();else if(k==='storySound')storySound()}
 else if(k==='wander'&&state.page==='home'&&firstVisit())startStory(true)
 else if(k!=='continueRun')doAction(k)
 if(!canExplore())releaseLook()
 else if(!was)grabLook()
}
function doAction(k){
 if(k==='kiteCard'){
  const i=kiteStop().index
  if(i>=0){doAction('map');destination=i}
  return
 }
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
 if(k==='lake'||k==='fish'){feeding=null;goFish();return}
 if(k==='swans'){startFeeding();return}
 if(state.page==='swans'){feedAction(k);return}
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
 if(/^to\d+$/.test(k)){destination=Number(k.slice(2));buttons=[];return}
 if(k==='placeBack'){destination=-1;buttons=[];return}
 if(['warp','walkThere','rideThere'].includes(k)&&destination>=0){
  const i=destination;destination=-1
  if(k==='warp')jump(i)
  else routeFromHere(i,k==='rideThere')
  return
 }
 if(k==='fast'){state.sprint=!state.sprint;return}
 if(k==='flight'){cruise=false;flight();return}
 resetInput()
 if(k==='home'){stopRoute();state.ride=state.aboard=state.air=state.first=false;state.page='home';state.z=0;music.pause()}
 if(k==='map'){destination=-1;before=state.page;state.page='map'}
 if(k==='back'){destination=-1;state.page=before}
 if(k==='watchPlay'&&state.page==='tour'){
  music.pause();state.page='home';action(recent?'resume':'wander');return
 }
 if((k==='watchBirds'||k==='watchRift')&&state.page==='tour'){
  music.pause();state.page='home';action(k==='watchBirds'?'swans':'rift');return
 }
 if(k==='watchSun'&&state.page==='tour'){
  music.pause();state.page='home';action('sunRide');return
 }
 if(k==='watchFresh'&&state.page==='tour'){
  music.pause();state.page='home';startStory(firstVisit());return
 }
 if(k==='watchCity'&&state.page==='tour'){
  music.pause();state.page='home';action('rift');arenaChoice(4);return
 }
 if(k==='sunset'||k==='fresh'||k==='city'||k==='tour'||k==='classic'||k==='previous'||k==='echoes'){
  campusPromo=k
  const start=state.page!=='tour'
  const mute=start?!prefs.sound:music.muted,level=start?volume():music.volume
  music.pause();music=k==='classic'?classicTrack:k==='previous'?featureTrack:k==='echoes'?echoesTrack:k==='city'?cityTrack:freshTrack
  music.muted=mute;music.volume=level;state.page='tour';state.time=0;music.currentTime=0
  music.play().catch(()=>{})
 }
}
function pos(e){
 const rect=hud.getBoundingClientRect()
 let x=(e.clientX-rect.left)*W/rect.width,y=(e.clientY-rect.top)*H/rect.height
 let b=buttons.find(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)
 return {x,y,key:b?.key||''}
}
hud.addEventListener('pointerdown',e=>{
 e.preventDefault()
 if(!showUI&&state.page==='play'&&!pocket&&!campusMenu){showUI=true;return}
 mouseMode=e.pointerType==='mouse'
 if(!mouseMode&&softLook)freeLook(false)
 if(looking()){
  if(e.button===2)setMenu(true)
  else if(!locked())grabLook()
  return
 }
 let p=pos(e),k=p.key
 if(campusMenu&&!k){setMenu(false);return}
 if(canExplore()&&!k&&mouseMode&&!manual){grabLook();return}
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
 if(looking())return
 let p=pos(e),a=touch[e.pointerId]
 hover=e.pointerType==='mouse'?p.key:'';hud.style.cursor=hover?'pointer':state.page==='play'?'grab':'default'
 if(!a)return
 if(a.key==='joy')joystick(p)
 else if(!a.key&&canExplore()){
  turnView(p.x-a.x,p.y-a.y)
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
hud.addEventListener('wheel',e=>{if(state.air&&canExplore())state.z=clamp(state.z+e.deltaY*.29,100,740)})
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code==='Tab'&&state.page==='play')e.preventDefault()
 if(e.repeat)return
 if(!window.ready)return
 const k=e.code,p=state.page
 if(p==='home'&&campusShelf&&['Escape','Enter'].includes(k)){action(k==='Escape'?'shelfClose':'map');return}
 if(p==='map'&&destination>=0){
  if(k==='Escape')action('placeBack')
  if(k==='Enter')action(departure().ride?'rideThere':'walkThere')
  return
 }
 if(p==='intro'){
  if(['Escape','Space','Enter','KeyX'].includes(k)){e.preventDefault();action('skipIntro')}
  return
 }
 if(pocket){if(k==='Escape'||k==='KeyP'){closePanel();grabLook()}return}
 if(p==='play'){
  if(k==='Tab'||k==='Escape'){e.preventDefault();setMenu(!campusMenu);return}
  if(k==='KeyX'&&guide){action('skipGuide');return}
  if(campusMenu)return
 }
 if(biz){
  if(k==='Escape')action('closeBiz')
  else if(/^Digit[123]$/.test(k))shopAction('bin'+(Number(k[5])-1))
  return
 }
 if(p==='play'&&k==='KeyZ'&&!state.aboard){action('cruise');return}
 if(delivery&&p==='play'){
  if(k==='Enter'||k==='KeyR'){handOver();return}
  if(!['KeyA','KeyW','KeyS','KeyD','KeyB','Space','KeyV','KeyL','KeyJ','ShiftLeft','ShiftRight'].includes(k)&&!k.startsWith('Arrow'))return
 }
 if((p==='play'||p==='home')&&k==='KeyN'){action('venture');return}
 if(k==='KeyP'&&(p==='home'||p==='play')){openPanel();return}
 if(p==='sky'){if(k==='Escape'||k==='KeyT'||k==='Enter')action('done');return}
 if(p==='play'&&(k==='KeyT'||k==='KeyC')){action(k==='KeyT'?'sky':'chat');return}
 if(p==='rift'){
  e.preventDefault()
  if(duel.phase==='gate'&&/^Digit[12345]$/.test(k))action('arena'+(Number(k[5])-1))
  else if(k==='Escape')action('return')
  else if(k==='Enter')realmAction(duel.phase==='gate'&&!duel.mode?'ranked':'enter')
  else if(k==='KeyF'){pressed.KeyF=true;realmAction('guard')}
  else if(k==='KeyE')realmAction('throw')
  else if(k==='KeyR')realmAction('power')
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
 if(p==='swans'){
  if(k==='Escape')action('leaveSwans')
  if(k==='Space'||k==='Enter'){e.preventDefault();action(feeding.phase==='end'?'birdAgain':'toss')}
  return
 }
 if(k==='KeyY'&&p==='play'&&nearLake()){action('swans');return}
 if(p==='fish'){
  if(k==='Escape')action(fishing.book?'closeBook':'leave')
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
