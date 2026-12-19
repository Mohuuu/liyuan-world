// Each visit uses five casts. Affection, unlike a half-played round, travels with the save.
const lakeNames=['墨墨','云朵','小灰']
let flock,feeding=null
function validFlock(b){
 const ok=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e8
 return !!b&&ok(b.rounds)&&ok(b.best)&&b.best<=10&&Array.isArray(b.love)&&b.love.length===3&&b.love.every(ok)
}
function lakeFriends(){
 if(!validFlock(logbook.swans))logbook.swans={love:[0,0,0],rounds:0,best:0}
 return logbook.swans
}
function nestTitle(b){
 const n=min(...b.love)
 return n>=10?'文山湖知己':n>=4?'天鹅之友':n>0?'湖畔熟客':'初次相遇'
}
function startFeeding(){
 if(state.page!=='swans'){
  if(!nearLake()||state.page==='home')jump(8)
  resetInput();state.page='swans';checkpoint()
 }
 const order=[0,1,2]
 for(let i=2;i>0;i--){
  const j=floor(Math.random()*(i+1))
  ;[order[i],order[j]]=[order[j],order[i]]
 }
 feeding={time:0,turn:0,score:0,streak:0,best:0,aim:0,target:.5,phase:'aim',order:[...order,order[1],order[0]],gain:0}
 lakeFriends()
}
const feedMeter=f=>.5+.48*sin((2.56+f.turn*.22)*f.aim-PI*.5)
function feedAction(k){
 const f=feeding
 if(k==='leaveSwans'){state.page='play';feeding=null;resetInput();checkpoint();return}
 if(k==='birdAgain'&&f.phase==='end'){startFeeding();return}
 if(k!=='toss'||f.phase!=='aim')return
 const miss=feedMeter(f)-f.target
 f.gain=abs(miss)<=.067?2:abs(miss)<=.18?1:0
 f.dir=miss>0?1:-1;f.phase='throw';f.age=0;f.scored=false
 fishTone([530])
}
function feedTick(dt){
 const f=feeding
 if(document.hidden)return
 f.time+=dt
 if(f.phase==='aim'){f.aim+=dt;return}
 if(f.phase!=='throw')return
 f.age+=dt
 if(f.age>=.79&&!f.scored){
  f.scored=true;f.score+=f.gain;f.streak=f.gain?f.streak+1:0;f.best=max(f.streak,f.best)
  fishTone(f.gain===2?[784,988,1175]:f.gain?[740,880]:[440,330])
  if(f.gain){
   const b=lakeFriends(),i=f.order[f.turn]
   b.love[i]=min(1e8,b.love[i]+f.gain);saveLog()
  }
 }
 if(f.age<1.84)return
 if(f.turn===4){
  f.phase='end';const b=lakeFriends()
  b.rounds=min(1e8,b.rounds+1);b.best=max(b.best,f.score)
  saveLog();checkpoint();fishTone(f.score===10?[659,988,1175,1568]:[659,784,988])
 }else{
  f.turn++;f.target=.27+Math.random()*.46;f.aim=0;f.phase='aim'
 }
}
function swanRing(parent,color,w=.03){
 const m=new T.Mesh(new T.RingGeometry(1-w,1,72),new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide}))
 parent.add(m);return m
}
function modelSwan(parent,id){
 const g=group(parent),base=[0x263044,0xfffdf1,0xb0b1ae][id],wing=[0x414256,0xe7e8ff,0x888997][id]
 const beak=[0xed3e39,0xff8624,0xc5917c][id],head=group(g),wings=[]
 oval(g,base,-.026,0,.129,.502,.262,.252)
 oval(g,base,-.405,0,.189,.276,.153,.108).rotation.y=.26
 oval(g,base,.258,0,.181,.234,.227,.241)
 for(const side of [-1,1]){
  const w=group(g,.051,.163*side,.22)
  wings.push(w)
  oval(w,wing,-.115,.038*side,.082,.347,.113,.17).rotation.y=.13
  for(let j=0;j<6;j++){
   const feather=oval(w,j%2?base:wing,-.084-.054*j,side*(.1+j*.012),.064+.045*j,.296-j*.005,.052,.071)
   feather.rotation.y=.1+.051*j;feather.rotation.z=-side*(.16+.05*j)
  }
 }
 // A continuous tapered tube follows the peck curve. Reuse its buffers on every frame.
 const neck=new T.BufferGeometry(),rings=23,sides=12,indices=[]
 const verts=new T.BufferAttribute(new Float32Array(rings*sides*3),3)
 for(let j=0;j<rings-1;j++)for(let k=0;k<sides;k++){
  const a=j*sides+k,b=j*sides+(k+1)%sides
  indices.push(a,b,a+sides,b,b+sides,a+sides)
 }
 neck.setAttribute('position',verts);neck.setIndex(indices)
 const tube=new T.Mesh(neck,new T.MeshStandardMaterial({color:base,side:T.DoubleSide}))
 tube.frustumCulled=false;g.add(tube)
 oval(head,base,0,0,0,.154,.108,.112)
 oval(head,0x161829,.1,0,-.01,.066,.106,.073)
 oval(head,beak,.182,0,-.04,.119,.069,.049).rotation.y=.18
 oval(head,id===0?0xf5ddbf:0x342929,.267,0,-.067,.045,.044,.022)
 for(let s of [-1,1]){
  oval(head,id===0?0xf1965b:0x25212e,.042,.101*s,.019,.03,.017,.031)
  oval(head,0x101018,.044,.112*s,.021,.02,.009,.021)
  oval(head,white,.054,.12*s,.03,.008,.005,.008)
 }
 const trail=[swanRing(parent,0xeaffff),swanRing(parent,0xdcfffd)]
 const shadow=oval(g,0x122736,-.04,0,0,.51,.274,.005)
 shadow.material=new T.MeshBasicMaterial({color:0x164759,opacity:.36,transparent:true,depthWrite:false})
 const curve=new T.CatmullRomCurve3([V(.25,0,.21),V(.383,0,.41),V(.309,0,.67),V(.357,0,.9),V(.496,0,.97)])
 function pose(x,y,yaw,t,peck,flap){
  const size=id===2?.8:1
  g.position.set(x,y,waterZ+.047+.014*sin(t*2.7+id))
  g.rotation.z=yaw;g.scale.setScalar(size)
  const pts=curve.points,lean=.04*sin(t*1.45+id)
  pts[1].set(.39+.12*peck,0,.424-.08*peck)
  pts[2].set(.307+.36*peck+lean,0,.67-.32*peck)
  pts[3].set(.369+.387*peck+lean,0,.92-.65*peck)
  pts[4].set(.501+.338*peck+lean,0,.964-.777*peck+.023*sin(id+t*2.6))
  head.position.copy(pts[4]);head.rotation.y=.12+.55*peck+.06*cos(t*2);head.rotation.z=.13*cos(id+.87*t)
  for(let j=0;j<rings;j++){
   const u=j/(rings-1),p=curve.getPoint(u),v=curve.getTangent(u)
   const radius=.061+.094*Math.pow(1-u,4)+.017*u
   for(let k=0;k<sides;k++){
    const a=TAU*k/sides
    verts.setXYZ(j*sides+k,p.x+radius*cos(a)*v.z,radius*sin(a),p.z-radius*cos(a)*v.x)
   }
  }
  verts.needsUpdate=true;neck.computeVertexNormals()
  wings.forEach((w,j)=>{
   const f=flap*(.64+.36*sin(t*18))
   w.rotation.set((j?1:-1)*(-.19+f*1.09),-.17+.59*f,(j?1:-1)*(.11-f*1.04))
  })
  trail.forEach((w,j)=>{
   const p=mod(t*.61+.5*j,1)
   w.position.set(x-.22*cos(yaw),y-.22*sin(yaw),waterZ+.025)
   w.rotation.z=yaw;w.scale.set((.58+p*.47)*size,(.28+p*.44)*size,1);w.material.opacity=(1-p)*.64
  })
 }
 return {g,head,pose}
}
function buildFlock(){
 const group3=group(lakeRig.root),birds=lakeNames.map((_,i)=>modelSwan(group3,i))
 const grain=group(group3),ripples=swanRing(group3,0xffeda6,.049)
 for(let j=0;j<5;j++)oval(grain,j%2?0xffbe56:0xffed8c,.05*cos(j*3),.064*sin(j*2),.01*j,.047,.04,.039)
 return {group3,birds,grain,ripples}
}
function swanScene(t,f=null){
 flock??=buildFlock()
 const {group3,birds,grain,ripples}=flock
 group3.visible=true;grain.visible=ripples.visible=false
 const active=f&&f.phase!=='end'?f.order[f.turn]:-1
 if(f){
  studentModel.root.visible=coach.root.visible=lakeRig.rig.visible=false
  lakeRig.root.visible=true;swim(t)
  lakeView([.12*sin(t*.19),portrait?.39:.34,portrait?2.25:1.72],[0,4.3,portrait?.55:.22],portrait?63:48)
 }
 birds.forEach(({pose},i)=>{
  const target=i===active,casting=target&&f.phase==='throw',a=casting?f.age:-1
  const x=(i-1)*(f?(portrait?1.31:1.56):1.94)+.154*sin(i+t*.71),y=(f?(portrait?4.74:4.44):5.85)+.21*cos(i+t*.93)+(i===1?-.19:.14)
  const yaw=-PI*.5+(1-i)*1.08+.19*cos(t*.82+i)+(i===1?.78:0)
  const want=casting&&f.gain>0
  const reach=want?.44*ease((a-.28)/.55)*(1-ease((a-1.18)/.66)):0
  const flap=want?sin(PI*clamp((a-1.02)/.82)):f?.phase==='end'?.48:0
  pose(x+reach*cos(yaw),y+reach*sin(yaw),yaw,t,want?sin(PI*clamp((a-.44)/.83)):0,flap)
  if(casting){
   const dist=(i===2?.862:1.08)+(want?.44:.73)
   const tx=x+dist*cos(yaw)+(want?0:.84*f.dir),ty=y+dist*sin(yaw)
   const u=clamp(a/.48)
   grain.visible=a<(want?.85:1.36)
   grain.position.set(tx*u,lerp(.8,ty,u),waterZ+.048+.97*(1-u)+.62*sin(u*PI))
   ripples.visible=u===1&&a<1.54
   ripples.position.set(tx,ty,waterZ+.036);ripples.scale.setScalar(.06+clamp(a-.48)*.65)
   ripples.material.opacity=clamp(1.45-a)
  }
 })
}
function swanHUD(){
 const f=feeding,b=lakeFriends(),x=W/2,w=min(W-46,610),left=x-w/2
 shade(0,0,W,218,'#092330ba','#08223000');shade(0,H-330,W,330,'#00162700','#072637d9')
 txt('文山湖  /  天鹅来信',32,51,30,paper,850,'left',serif,6)
 txt(nestTitle(b)+'    ·    最佳  '+b.best+' / 10',32,94,19,uiMint,730,'left',sans,5)
 phoneKey('leaveSwans','回到湖畔',W-186,28,156,67,uiGlass,'',22)
 if(f.phase==='end'){
  const y=H-279
  box(left,y,w,240,27,uiGlass)
  txt((f.score===10?'满心欢喜':f.score?'湖畔相伴':'下次再试')+'   ·   '+f.score+' / 10',x,y+45,32,paper,850,'center',serif)
  txt('最长连续命中 '+f.best+' 次    /    累计来访 '+b.rounds+' 次',x,y+97,21,uiMint,700,'center')
  txt('每只好感都达到 4 / 10，解锁天鹅之友 / 文山湖知己',x,y+133,18,paper,650,'center')
  phoneKey('birdAgain','再来一轮',left+18,y+160,(w-48)/2,64,lime,'',23)
  phoneKey('lake','去钓鱼',x+6,y+160,(w-48)/2,64,uiMint,'lake',23)
 }else{
  const y=H-(portrait?301:242),i=f.order[f.turn],ready=f.phase==='aim'
  if(ready){
   box(left,y,w,205,25,uiGlass)
   txt('第 '+(f.turn+1)+' / 5 份     '+lakeNames[i],left+24,y+35,23,paper,780)
   txt('本轮  '+f.score+' / 10',left+w-24,y+35,22,lime,770,'right')
   const a=left+29,l=w-58,v=feedMeter(f)
   box(a,y+64,l,16,8,'#597e89');box(a+l*(f.target-.18),y+64,l*.36,16,8,'#88e2b0')
   box(a+l*(f.target-.067),y+64,l*.134,16,6,'#ffc564')
   dot(a+l*v,y+72,14,'#163849');dot(a+l*v,y+72,10,paper)
   txt('绿区 +1 好感    ·    金区 +2 好感',x,y+105,18,uiMint,720,'center')
   phoneKey('toss','投喂谷粒'+(hand?'':'    /    空格'),left+19,y+127,w-38,62,lime,'',24)
  }else{
   box(x-197,H-122,394,73,25,uiGlass)
   txt(!f.scored?'谷粒落水了…':['落远啦，等白点进绿区','轻轻一啄   ♥ +1','正中金心   ♥ +2'][f.gain],x,H-85,27,f.gain?'#ffdd99':paper,830,'center')
  }
 }
 const pins=flock.birds.map(({g})=>g.localToWorld(V(.13,0,1.17)).project(cam))
 const middle=clamp((pins[1].x+1)*W/2,236,W-236)
 pins.forEach((p,i)=>{
  const active=f.phase!=='end'&&i===f.order[f.turn]
  const px=(p.x+1)*W/2
  const cx=i===1?middle:i===0?clamp(px,77,middle-156):clamp(px,middle+156,W-77)
  const cy=max(144,(1-p.y)*H/2-32)
  box(cx-71,cy-24,142,48,24,active?'#ffde8d':uiGlass)
  txt(lakeNames[i]+'  ♥ '+b.love[i],cx,cy,20,active?ink:paper,780,'center')
  if(active){dot(cx,cy+33,6,'#ffde8d');if(f.phase==='aim')hit('toss',cx-65,cy-23,130,148)}
 })
 txt('虚拟互动   ·   现实请遵守湖区管理规定',27,H-17,15,paper,590,'left',sans,5)
 txt('© OpenStreetMap contributors',W-24,H-17,14,paper,560,'right',sans,5)
}
