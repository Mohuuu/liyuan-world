// The prologue is played in the campus renderer. All actors and clocks are local to the film.
const storyDuration=36,openingMusic=document.getElementById('opening')
let storyStart=false,storyIndex=0,storyFraction=0,letterRig=null
const legacyTimes=[0,3.45,6.7,10,13.35,17.35,21]
function firstVisit(){return !recent&&!localRead('liyuan-intro-11')}
function startStory(begin){
 prints=[];lastAudioTime=0;resetInput();storyStart=begin;state.page='intro';state.time=0
 openingMusic.currentTime=0;openingMusic.volume=volume();openingMusic.muted=!prefs.sound
 openingMusic.play().catch(()=>{})
}
function storySound(){
 if(openingMusic.paused){openingMusic.currentTime=state.time;openingMusic.play().catch(()=>{});openingMusic.muted=false}
 else openingMusic.muted=!openingMusic.muted
 if(!openingMusic.volume)openingMusic.volume=.57
}
function finishStory(){
 prints.length=prints[0]?1:0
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
function legacyShot(t){
 const j=storyIndex=clamp(legacyTimes.findIndex(n=>n>min(t,20.999))-1,0,5)
 const a=t-legacyTimes[j],v=storyFraction=clamp(a/(legacyTimes[j+1]-legacyTimes[j]))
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
// Reuse the same real campus, characters, paper birds and monster attacks during the opening.
const chapters=[0,4.2,7.5,10.65,13.65,16.5,19,22.5,25.5,28,30.6,33.1,36]
function voice(j){
 return [
  ['七月    /    我考上荔园了','爸给我和通知书拍了三张。全糊了。'],
  ['九月一日    /    立德门','我拖着箱子，练了一路的自我介绍。'],
  ['迎新志愿者    /    小禾','「'+heroName+'！你的箱子先自我介绍啦。」'],
  ['小禾','「纸鸢给你。万一走丢，我去接你。」'],
  ['我们分好了工','我替她占早八的座。她负责叫醒我。'],
  ['文山湖','每周三的傍晚，留给这三位。'],
  ['小禾    /    第一张合照','「毕业那天还站这儿，给我留个位置。」'],
  ['立德门    /    18:07','我只按了一下，快门却响了两声。'],
  ['第二张照片    /    四年后','毕业照里，少了小禾。'],
  ['照片背面    /    小禾的字迹','「'+heroName+'，我还在立德门。」'],
  ['镜像荔园    /    毕业日','「我等了四年。你给我留的位置，还在吗？」'],
  ['苍翎    /    穿过裂缝','「在。小禾，这次换我去接你！」']
 ][j]
}
// Two prints, sampled from the rendered world before the HUD is composited.
// Keep the first print in memory for the first win. No pixels go into a save.
let prints=[],lastAudioTime=0
function advanceStory(dt){
 if(document.hidden)return
 const audio=openingMusic,at=audio.currentTime
 // Audio can stall mid-download. Never block the player on one frozen frame.
 if(!audio.paused&&at>.05&&at>lastAudioTime&&at>=state.time-.12){
  state.time=max(state.time,at)
 }else{
  state.time+=dt
  if(!audio.paused&&at>lastAudioTime&&state.time-at>.35&&!audio.seeking){
   try{audio.currentTime=state.time}catch{}
  }
 }
 lastAudioTime=at
}
function expose(i){
 if(prints[i])return
 const w=screen3.width,h=screen3.height
 const f=document.createElement('canvas'),sw=min(w,1.4*h),sh=sw/1.4
 f.width=min(720,round(sw));f.height=round(f.width/1.4)
 f.getContext('2d').drawImage(screen3,(w-sw)/2,(h-sh)*.52,sw,sh,0,0,f.width,f.height)
 prints[i]=f
}
function showPrint(i,x,y,w,angle,label){
 const frame=prints[i]
 if(!frame)return
 const h=w/1.4,r=w*.036
 ctx.save();ctx.translate(x,y);ctx.rotate(angle)
 ctx.shadowColor='#040919a8';ctx.shadowBlur=21;ctx.shadowOffsetY=9
 box(-w/2-r,-h/2-r,w+2*r,h+r*2+w*.12,5,'#fff6e4')
 ctx.shadowBlur=ctx.shadowOffsetY=0
 ctx.drawImage(frame,-w/2,-h/2,w,h)
 txt(label,0,h/2+w*.079,w*.067,i?'#962e3b':'#124849',830,'center',serif)
 ctx.restore()
}
function albumBeat(v){
 if(!prints[0]||!prints[1])return
 const p=portrait,w=min(p?W*.51:W*.356,p?H*.25:H*.476),a=ease(v*6)*(1-ease((v-.81)*5.3))
 ctx.save();ctx.globalAlpha=a
 box(0,0,W,H,0,'#05142389')
 const spread=w*(p?.31:.575),sway=p?w*.487:w*.034
 showPrint(0,W/2-spread,H*.43-sway+48*(1-a),w,-.084,'九月一日  ·  报到')
 showPrint(1,W/2+spread,H*.43+sway+72*(1-a),w,.072,'四年后  ·  毕业')
 ctx.restore()
}
function homeMessage(text,time){
 const w=min(W-80,portrait?522:456),side=!portrait&&W>1120,y=portrait?H*.21:side?H*.49:H*.36
 ctx.save();ctx.globalAlpha=ease(time*6)*(1-ease((time-.8)*5))
 ctx.translate(side?W*.04:W/2-w/2,y-22*(1-ease(time*6)))
 box(0,0,w,102,23,'#fff9ecf5')
 dot(49,51,29,'#146758')
 txt('爸',49,51,25,paper,830,'center',serif)
 txt('爸爸',94,31,20,ink,850)
 txt('刚刚',w-25,30,17,'#647989',660,'right')
 txt(text,94,69,25,'#153d40',700)
 ctx.restore()
}
let openingCast
function resetCast(){
 if(!openingCast)return
 const c=openingCast
 c.bag.visible=c.paper.root.visible=c.rift.visible=false
 for(const f of c.pals)f.root.visible=false
}
function studentCast(){
 const bag=group(scene),paper=craneModel(scene),pals=[walker(0),walker(3),walker(2)]
 cub(bag,0xffa021,0,0,.47,.47,.32,.66)
 for(let j=-2;j<=2;j++)cub(bag,0xf5662b,.084*j,-.165,.47,.026,.02,.56)
 for(const s of [-1,1]){
  cub(bag,navy,s*.11,0,.92,.026,.03,.42)
  oval(bag,navy,s*.14,0,.108,.054,.075,.077)
 }
 cub(bag,black,0,0,1.114,.31,.058,.053)
 const rift=realm.gate.clone();scene.add(rift)
 return {bag,paper,pals,rift}
}
function sceneBeat(j,v){
 const t=lerp(chapters[j],chapters[j+1],v),p=portrait
 const {bag,paper,pals,rift}=openingCast??=studentCast()
 resetCast()
 setFilm(j<4?8.5:j===4?11:j===5?16.6:j===6?17.55:17.99,t)
 function bird(x,y,z,yaw,k){
  const a=paper.root;a.visible=true;
  for(const [wing] of paper.wings)wing.children[0].material.emissive.setScalar(j>=7?.32:.035)
  a.scale.setScalar(k);a.rotation.z=yaw;a.position.set(x,y,z);paper.fly(t)
 }
 if(j===0){skyline(t,v);return}
 if(j===1){
  const x=-633+5.1*v
  studentModel.pose(x,329,.08,PI/2,false,5.1*v,0,1,t,0,0,[null,V(.4,-.24,1.09)])
  bag.visible=true;bag.position.set(x-.44,328.59,.065);bag.rotation.set(.16,0,-PI/2,'ZXY')
  view(V(x-(p?10.75:6.6),329.61-1.82*v,2.85-.68*v),V(x+5.6,329,2.31),p?56:47)
  return
 }
 if(j===2||j===3){
  const u=j===2?v:1,k=-629.7+2.22*u
  studentModel.pose(k,328.61,.08,1.05,false,2.22*u,0,1-ease((u-.64)/.36),t,0,0,j===3?[V(-.24,.44,1.34),V(.19,.46,1.29)]:null)
  const a=-626.32-.42*u
  pals[0].pose(a,329.29,-2.05,0,t,false,j===2)
  bag.visible=true;bag.position.set(k-.27,328.03,.09)
  if(j===2)view(V(k-1.47,326.41,1.49+.2*v),V(a-.17,329.31,1.26),p?52:37)
  else{
   const f=ease((v-.14)/.72)
   bird(lerp(a-.27,k+.43,f),lerp(329.06,328.85,f),1.26+.22*sin(f*PI),-2.2+.71*f,.36)
   view(V(-627.01+v*.46,326.39+.33*v,1.63+.13*v),V(-627.06,329,1.37),p?45:33)
  }
  return
 }
 if(j===4){
  const x=54+14.5*v
  studentModel.pose(x,490.58,.08,PI/2,true,14.5*v,14.5*v,1,t,.06*sin(5*v))
  view(V(x+3.7-4.74*v,495.67,1.45+.74*v),V(x,490.58,1.05),p?47:34)
  return
 }
 if(j===5){
  swanScene(t,{order:[0],turn:0,phase:'throw',age:clamp((v-.08)/.84)*1.8,gain:2,dir:1})
  lakeView([-.41-.28*v,.62,1.57-.27*v],[-.72,4.31,.45],p?54:39)
  return
 }
 if(j===6||j===7||j===8){
  // Hold the composition across both shutter sounds, then remove one person.
  const gone=j===8||j===7&&v>.58
  const u=j===6?v:1,k=j===8?v:0
  if(j>=7)setFilm(17.7+1.93*(j===7?ease(v):1),t,.74)
  const x=-628.93
  studentModel.pose(x,329,.08,-PI/2,false,0,0,0,t,0,0,[V(-.26,.24,1.41),V(.24,.23,1.43)])
  if(!gone)pals[0].pose(x+.05,329.92,-1.71,0,t,false,true)
  pals[1].pose(x+.26,328.14,-1.4,0,t,false,!gone)
  if(!p)pals[2].pose(x+.14,327.33,-1.24,0,t,false,!gone)
  const rise=j===7?ease((v-.58)/.42):+gone
  bird(x-.31+1.89*k,329+.53*sin(k*PI),1.48+rise*.77+k*1.65,PI/2+sin(4*t)*.17,.36+rise*.25)
  if(gone){
   rift.visible=true;rift.position.set(-627.26,329.07,3.78);rift.rotation.set(PI/2,0,-PI/2,'ZXY')
   rift.scale.setScalar(.26*rise+.153*k)
   rift.children.slice(0,4).forEach((o,i)=>o.rotation.z=t*(i%2?-.88:1.25))
  }
  view(V(x-(p?5.34:4.2)-.69*(1-u)+k*1.34,328.7+.33*u+.42*k,1.61+1.35*k),V(x+1.33*k,329,1.34+.72*rise+2.11*k),p?43:37)
  return
 }
 if(j===11){
  const q=encounter('rise',1,true,4)
  q.t=.54+2.21*v;q.beast.species=2;drawRealm(q,t)
  mirrorView([-9+6*v,2.2+4.23*v,13+3*v],[-4.91,4.44+.95*v,1],p?50:39)
  return
 }
 const q=firstDayDuel(j-8,j===9?.08+1.84*v:.14+2.78*v)
 drawRealm(q,t)
 const b=q.beast,h=q.hero
 const target=[(b.x+h.x)/2+.28,5+b.lift*.55,(b.z+h.z)*.5]
 if(j===10){
  const spin=-.86+v*.8,dist=p?23:19
  mirrorView([target[0]+dist*sin(spin),9.6+2*v,target[2]+dist*cos(spin)],target,p?48:44)
  return
 }
 mirrorView([2.42-6*v,5.3+4*v,p?24:18],target,p?49:43)
}
function firstDayDuel(id,t){
 const key='welcome-'+id
 if(!tracks.has(key)){
  const q=encounter('fight',id+1,true,id===1?4:2),frames=[]
  q.beast.species=id;q.wait=.19;q.hero.x=-4.6;q.hero.z=q.beast.z=0
  for(let j=0;j<=420;j++){
   if(j%2===0)frames.push(JSON.stringify(q))
   if(id===1&&j===150)guardDown(q)
   if(id===2&&j===134)dashHero(q,-PI*.54)
   if(id===2&&j===311)guardDown(q)
   duelTick(q,1/120,0,0,false)
  }
  tracks.set(key,frames)
 }
 return JSON.parse(tracks.get(key)[clamp(round(t*60),0,210)])
}
function storyShot(t){
 const i=storyIndex=clamp(chapters.findIndex(n=>n>min(t,35.999))-1,0,11)
 storyFraction=clamp((t-chapters[i])/(chapters[i+1]-chapters[i]))
 sceneBeat(i,storyFraction)
}
// Draw the personalised stationery at native HUD resolution, including the campus seal.
function admission(v,teaser=false){
 const p=portrait
 shade(0,0,W,H,'#0929387a','#2b172f82')
 ctx.save()
 const k=min(W/853,H/980)*(teaser?.78:1)
 ctx.translate(W*.5,H*(teaser?.435:.437)+(1-ease(v*4))*H*.28)
 ctx.rotate(-.09+.1*ease(v*2)+.009*sin(6*v));ctx.scale(k,k)
 ctx.shadowColor='#0d181999';ctx.shadowBlur=32;ctx.shadowOffsetY=18
 box(-392,-211,784,460,12,'#96282b')
 ctx.shadowBlur=ctx.shadowOffsetY=0
 box(-374,-274,748,536,8,'#fff6dd')
 for(const j of [0,6]){
  ctx.strokeStyle='#ba844c';ctx.lineWidth=j?1:3;ctx.strokeRect(-350+j,-250+j,700-2*j,488-2*j)
 }
 function rule(y){box(-305,y,610,2,0,'#d8b588')}
 rule(-153);rule(99)
 txt('荔 园 大 学      L I Y U A N    U N I V E R S I T Y',0,-198,22,'#904339',840,'center',serif)
 txt('录 取 通 知 书',0,-86,57,'#9f332a',900,'center',serif)
 txt(heroName+'  同学',-298,-12,33,'#3c3d36',840,'left',serif)
 txt('你已被我校录取。九月，荔园见！',-298,51,28,'#4d4536',680,'left',serif)
 txt('新生报到      九月一日    /    立德门',-298,164,22,'#865036',780)
 ctx.translate(225,149);ctx.rotate(-.28)
 const d=1+.53*(1-ease((v-.32)/.12));ctx.scale(d,d);ctx.globalAlpha=ease((v-.32)/.12)*.86
 for(const r of [72,62]){ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.strokeStyle='#c63e32';ctx.lineWidth=r===72?5:2;ctx.stroke()}
 txt('荔园',0,-11,35,'#c83b30',900,'center',serif);txt('录  取',0,27,16,'#c83b30',900,'center')
 ctx.restore()
}
function storyHUD(){
 const i=storyIndex,[k,line]=voice(i),v=storyFraction,y=H*(portrait?.752:.798)
 shade(0,0,W,163,'#041532ba','#07192d00')
 shade(0,H*.57,W,H*.43,'#05082000','#020b1bf7')
 if(i===0)admission(v)
 if(i===1)homeMessage('到学校了，给爸发张照片。',v)
 if(i===7)expose(v>.58?1:0)
 if(i===8)albumBeat(v)
 if(i===6||i===7){
  const w=min(W*.8,976),h=min(H*.55,w*.84),x=(W-w)/2
  ctx.save();ctx.translate(W/2,H*.46)
  for(let s of [-1,1])for(let u of [-1,1]){
   box(s*w/2-(s===1?37:0),u*h/2,37,4,1,paper)
   box(s*w/2,u*h/2-(u===1?33:0),4,37,1,paper)
  }
  txt(i===7&&v>.58?'02    /    毕业日':'01    /    报到日',x-W/2+27,-h/2+31,21,paper,800,'left',sans,5)
  ctx.restore()
 }
 if(i===7||i===11){
  const a=i===7?max(1-v*6,v>.58?1-(v-.58)*7:0):1-v*7
  if(a>0)box(0,0,W,H,0,'rgba(255,252,235,'+a+')')
 }
 ctx.save();ctx.globalAlpha=ease(v*10)*(1-ease((v-.91)*12))
 if(i===9||i===10){
  const w=min(804,W-54)
  ctx.translate(W/2,y-6+(1-ease(v*8))*35);ctx.rotate(-.024)
  box(-w/2,-71,w,142,6,'#fff6dff7')
  box(-w/2+22,-15,w-44,2,0,'#d8b992')
  txt(k,-w/2+30,-41,21,'#914b3c',790)
  txt('✦',w/2-41,-40,27,'#b14033',800,'center')
  txt(line,0,26,min(36,(w-40)/line.length),'#183846',800,'center','"Kaiti SC","STKaiti",'+serif)
 }else{
  txt(k,W/2,y-35,portrait?25:22,'#ffdb86',830,'center',sans,7)
  txt(line,W/2,y+16,min(portrait?36:37,(W-48)/line.length),paper,850,'center',serif,9)
 }
 ctx.restore()
 txt('序章   /   第二张合照',34,59,portrait?21:23,paper,800,'left',sans,4)
 phoneKey('storySound',openingMusic.paused||openingMusic.muted?'开声音':'静音',W-318,27,118,65,uiGlass,'',21)
 phoneKey('skipIntro',hand?'跳过剧情':'跳过  ›',W-184,27,153,65,uiGlass,'',22)
 if(!hand)txt('按空格跳过',W-37,H-43,18,paper,680,'right',sans,4)
 txt('© OpenStreetMap contributors',33,H-36,15,paper,550,'left',sans,3)
 box(0,H-6,W*state.time/storyDuration,6,0,uiMint)
}

const freshFilm={
 labels:[
  ['九月   /   新生录取','荔园大学，报到！','录取通知书上，印着你的江湖名。'],
  ['立德门   /   迎新日','「同学，这边！」','你盼了整整一个夏天，终于等到这一天。'],
  ['小禾   /   见面礼','她给了我一只纸鸢','听说，集齐五只就能带它一起逛校园。'],
  ['紫薇斋   /   骑车上学','大学生活，开始了','赶早八，逛社团，去湖边发呆。'],
  ['我们说好','毕业那天，再拍一张','我还不知道，这张合照会多出一张底片。'],
  ['18:07   /   第二张合照','小禾不见了','她的纸鸢飘向了另一座荔园。'],
  ['镜城   /   潮钳','冲过来了！','躲开直线冲锋，或在双钳合拢时格挡。'],
  ['文山湖   /   夜鸢','抬头，别停步','闪过高空俯冲，还有第二轮落羽。'],
  ['守护者   /   苍翎','「我听见了，等我！」','纸鸢带我走进裂缝。'],
  ['迎新日   /   守护演练','这次，换我来接你','举起怪兽，把它扔向街角。']
 ],
 cameraAt(t){
  const j=floor(t/2.5),u=t/2.5-j
  if(j>=10){skyline(t,(t-25)/5);return}
  if(j<5){sceneBeat([0,1,3,4,6][j],u);return}
  if(j===5){sceneBeat(u<.55?7:8,u<.55?u/.55:(u-.55)/.45);return}
  if(j===6||j===7){sceneBeat(j+3,u);return}
  if(j===8){sceneBeat(11,u);return}
  const q=cityFilm.sample('throw',u*2.32)
  setFilm(17.7,t);drawRealm(q,t)
  mirrorView([-3+8*u,7+8*u,portrait?29:22],[1+4*u,6+sin(u*PI),0],portrait?53:45)
 }
}
