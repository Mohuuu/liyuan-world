// The prologue is played in the campus renderer. All actors and clocks are local to the film.
const storyDuration=21,openingMusic=document.getElementById('opening')
let storyStart=false,storyIndex=0,storyFraction=0,letterRig=null
const storyTimes=[0,3.45,6.7,10,13.35,17.35,21]
const storyText=[
 ['昨晚   /   文山湖','我在湖边，听见了三声车铃。'],
 ['一封来信','一条金鱼跃出水面，捎来了一封信。'],
 ['寄件人   /   明天的我','“明天傍晚，田径场会出现一道裂缝。”'],
 ['镜像荔园','“怪兽藏在校园的另一面。”'],
 ['苍翎   /   守护者','“握紧拳头，召唤苍翎。荔园就交给你了。”'],
 ['今天   /   07:30','闹钟响了。信还在我手心。']
]
function firstVisit(){return !recent&&!localRead('liyuan-intro-11')}
function startStory(begin){
 resetInput();storyStart=begin;state.page='intro';state.time=0
 openingMusic.currentTime=0;openingMusic.volume=volume();openingMusic.muted=!prefs.sound
 openingMusic.play().catch(()=>{})
}
function storySound(){
 if(openingMusic.paused){openingMusic.currentTime=state.time;openingMusic.play().catch(()=>{});openingMusic.muted=false}
 else openingMusic.muted=!openingMusic.muted
 if(!openingMusic.volume)openingMusic.volume=.57
}
function finishStory(){
 openingMusic.pause();state.time=0;resetInput();state.page='home';last=0
 if(storyStart){
  putLocal('liyuan-intro-11',true)
  dayAction('wander')
  if(!localRead('liyuan-guide-11'))beginGuide()
  checkpoint()
 }
}
document.addEventListener('visibilitychange',()=>{
 if(state.page!=='intro')return
 if(document.hidden)openingMusic.pause()
 else openingMusic.play().catch(()=>{})
})
function letterMesh(){
 const m=group(scene)
 const p=[0,1,0],a=[0,-.57,-.24]
 for(const sign of [1,-1]){
  const rib=[.13*sign,-.61,.04],edge=[.72*sign,-.76,.1],tip=[.44*sign,-.22,.055]
  fins(m,0xe99a54,[...p,...a,...rib])
  fins(m,sign>0?0xffedbb:0xffffff,[...p,...rib,...edge])
  fins(m,0xff5e43,[...edge,...tip,.31*sign,-.68,.071])
 }
 return m
}
function letter(x,y,z,yaw,bank,size){
 letterRig??=letterMesh()
 letterRig.visible=true;letterRig.position.copy(lakePoint(x,y,z))
 letterRig.rotation.set(.12,bank,-lakeYaw+yaw,'ZXY')
 letterRig.scale.setScalar(size)
}
function storyShot(t){
 const j=storyIndex=clamp(storyTimes.findIndex(n=>n>min(t,20.999))-1,0,5)
 const a=t-storyTimes[j],v=storyFraction=clamp(a/(storyTimes[j+1]-storyTimes[j]))
 setFilm(17.94,t)
 if(j<=2){
  lakeRig.root.visible=true;lakeRig.rig.visible=false;swim(t)
  studentModel.pose(angler.x,angler.y,angler.z,lakeYaw,false,0,0,0,t)
 }
 switch(j){
 case 0:
  lakeView([4.62-v*1.8,-4.4+v*.6,2.84-v*.78],[0,1.4,1.35],41)
  break
 case 1:{
  const f=.36+6.28*v
  magicView(f)
  const x=-5+10*f/7,h=4.3*sin(PI*f/7)-.32
  lakeView([x*.81-1.2+.72*v,.73,2.3+.6*v],[x*.93,6,h*.74+.84],portrait?47:44)
  if(v>.33){let u=(v-.33)/.67;letter(lerp(-1.4,.85,u),6-4.65*u,4.1+1.1*sin(PI*u)-1.95*u,2.9+.43*u,.48*cos(PI*2*u),.44)}
  break
 }
 case 2:
  lakeView([1.72+.34*v,-.96,2.61-v*.46],[.67-.45*v,.92-v*.64,2.07-.52*v],32)
  letter(.82-.66*v,1.24-v,2.14-.64*v+.12*sin(PI*v),2.3+.82*v,.68*sin(t*2),.46)
  break
 case 3:{
  const q=encounter('gate',3);q.t=a;drawRealm(q,t)
  mirrorView([-3.2+v*4,3.8-1.88*v,14-5*v],[.32,5.6,0],portrait?60:52)
  break
 }
 case 4:{
  let q=scriptedDuel(.6+2.69*v,'perfect')
  drawRealm(q,t)
  const x=.5*(q.hero.x+q.beast.x),z=.5*(q.hero.z+q.beast.z)
  mirrorView([x-3.9+6*v,5.35+1.6*v,z+(portrait?18:16.4)-2.1*v],[x,4.99,z],portrait?56:47)
  break
 }
 case 5:
  setFilm(7.5,t)
  busShot(337+v*43,.69+.71*v,portrait?11.3:8.7)
  break
 }
}
function storyHUD(){
 const [k,line]=storyText[storyIndex],v=storyFraction
 const soft=clamp(v*9)*clamp((1-v)*9)
 shade(0,0,W,181,'#06102cba','#07192d00')
 shade(0,H*.57,W,H*.43,'#060d1900','#031128ff')
 if(storyIndex===5&&v<.22)box(0,0,W,H,0,'rgba(255,247,220,'+(1-ease(v/.22))+')')
 if(storyIndex===0&&v<.22)box(0,0,W,H,0,'rgba(7,19,35,'+(1-ease(v/.22))+')')
 ctx.save();ctx.globalAlpha=soft
 const y=H*(portrait?.76:.785)+10*(1-ease(v*4))
 txt(k,W/2,y-40,portrait?23:21,'#ffdc8a',800,'center',sans,6)
 txt(line,W/2,y+16,min(portrait?32:36,(W-60)/line.length),paper,860,'center',serif,9)
 ctx.restore()
 txt('序章   /   明天的来信',34,59,portrait?21:23,paper,800,'left',sans,4)
 phoneKey('storySound',openingMusic.paused||openingMusic.muted?'开声音':'静音',W-318,27,118,65,uiGlass,'',21)
 phoneKey('skipIntro',hand?'跳过剧情':'跳过  ›',W-184,27,153,65,uiGlass,'',22)
 if(!hand)txt('按空格跳过',W-37,H-43,18,paper,680,'right',sans,4)
 txt('© OpenStreetMap contributors',33,H-36,15,paper,550,'left',sans,3)
 box(0,H-6,W*state.time/storyDuration,6,0,uiMint)
}
