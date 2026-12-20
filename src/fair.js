// Pop-up student fair. Coordinates are campus metres. The road and route data stay untouched.
const fairground=[],volunteers=[],promenades=[],passers=[],pennants=[],paperBirds=[]
const featherCount=()=>paperBirds.filter(({i})=>logbook.feathers&1<<i).length
const clubs=['迎新处','旧书摊','天文社','民谣社','风筝社']
let flier,festivalRoot
function craneModel(parent,c=0xff6a30){
 const root=group(parent),wings=[]
 for(const s of [-1,1]){
  const wing=group(root);wings.push([wing,s])
  fins(wing,c,[0,-.38,0, .13*s,.24,.04, .79*s,-.16,.18])
  fins(wing,0xffd58a,[0,-.38,0, .79*s,-.16,.18, .68*s,-.32,.12])
  fins(root,white,[0,-.55,.21, .13*s,.24,.04, 0,.16,-.12])
  fins(root,c,[0,.43,.31, .13*s,.14,.01,0,.11,-.1])
  fins(root,0xffb52c,[0,.43,.31, .03*s,.35,.23,0,.51,.21])
 }
 return {root,wings,fly(t){for(const [w,s] of wings)w.rotation.y=s*(.64*sin(6*t)-.29)}}
}
// Merge repeated opaque props into per-shape instance draws, keeping animated signs separate.
function bakeFair(g){
 g.updateWorldMatrix(true,true)
 const map=new Map(),inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial||!o.geometry.parameters)return
  if(!map.has(o.geometry))map.set(o.geometry,[])
  map.get(o.geometry).push(o)
 })
 for(const [geo,set] of map){
  const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),set.length)
  set.forEach((o,i)=>{m.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));m.setColorAt(i,o.material.color);o.removeFromParent()})
  m.castShadow=m.receiveShadow=true;g.add(m)
 }
}
function initFair(){
 festivalRoot=group(scene)
 function sceneAt(x,y,angle=0){
  const z=terrain(x,y)
  const g=group(festivalRoot,x,y,(z===255?0:z/6)+.081)
  g.rotation.z=angle;fairground.push(g);return g
 }
 const color=[0xf25946,0x1a998f,0x426bd0,0xe66988,0xef9830]
 function balloon(g,x,y,n){
  const h=3.23+.22*(n%3)
  pipe(g,white,[x,y,.06],[x+.19,y,h],.012)
  oval(g,color[n%5],x+.19,y,h,.34,.34,.43)
  oval(g,0xfff8cc,x+.32,y-.25,h+.15,.07,.064,.12)
 }
 function planter(g,x,y,n){
  cub(g,0x995339,x,y,.22,1.47,.65,.44)
  cub(g,0xf0b886,x,y,.43,1.55,.69,.11)
  for(let i=-3;i<=3;i++){
   oval(g,0x25855c,x+i*.18,y,.57,.23,.32,.19)
   oval(g,i%2?0xffeed0:color[n%5],x+i*.18,y-.18,.68+.09*cos(i*2),.15,.15,.15)
  }
 }
 function pennant(g,x,y,z,L){
  for(const s of [-1,1])cub(g,0x123f50,x+s*L/2,y,z*.5,.064,.064,z)
  for(let k=0;k<16;k++){
   const u=x+L*(k/16-.5),v=u+L/16,a=z-.51*sin(PI*k/16),b=z-.51*sin(PI*(k+1)/16)
   pipe(g,white,[u,y,a],[v,y,b],.014)
   fins(g,color[k%5],[u+.03,y,a,v-.03,y,b,(u+v)/2,y-.04,a-.41])
  }
 }
 function help(x,y,yaw,kind,wave=true){volunteers.push({x,y,yaw,kind,wave})}
 function tent(x,y,angle,i,label){
  const g=sceneAt(x,y,angle),col=color[i]
  for(let s of [-1,1])for(let side of [-1,1])cub(g,white,s*1.65,side*.97,1.31,.07,.07,2.62)
  for(const s of [-1,1]){
   cub(g,col,0,.62*s,2.82,3.77,1.44,.09).rotation.x=-.46*s
   for(let j=-4;j<=4;j++)cub(g,j%2?col:white,j*.418,s*1.25,2.34,.42,.097,.36)
  }
  cub(g,col,0,-.53,.48,3,.81,.94);cub(g,white,0,-.53,.97,3.12,.89,.093)
  badge(g,label,'#112d47','#fff1bc',0,-1.327,2.68,3.55,.63)
  for(let j=-3;j<=3;j++)for(let k=0;k<=abs(j)%3;k++)
   cub(g,color[(j+k+5)%5],j*.38,-.49,1.06+.074*k,.33,.45,.073).rotation.z=.05*(k-j)
  planter(g,-2.37,-.8,i);balloon(g,1.66,-.95,i);balloon(g,1.88,-.89,i+1)
  help(x-.24*sin(angle),y+.24*cos(angle),PI-angle,i)
  if(clubs[i]===label){
   const bird=craneModel(g);bird.root.scale.setScalar(.57)
   paperBirds.push({bird,g,i,x:x+1.85*sin(angle),y:y-1.85*cos(angle)})
  }
  return g
 }
 const w=sceneAt(-625,329,-PI/2)
 for(const s of [-1,1]){
  for(let j=0;j<2;j++)planter(w,5.22*s,j*1.24,0)
  cub(w,0xc72b24,5.24*s,0,2.67,.46,.63,5.36)
  for(let i=0;i<6;i++)balloon(w,5.26*s+s*.57*cos(i*1.3),.64*sin(i*1.3),i)
 }
 cub(w,0xda3f2a,0,0,5.35,11.73,.65,1.23)
 badge(w,'荔 园 大 学    ·    欢 迎 新 同 学','#c53526','#fff6c9',0,-.35,5.37,11.48,1.12)
 pennant(w,0,.18,4.77,10.3)
 tent(-622,333.42,-.78,0,'迎新处')
 tent(-619,324.1,-2.24,2,'行李寄存')
 for(let j=0;j<4;j++)help(-626+j*1.6,329+(j%2?2.77:-2.77),j%2?-2.14:-.83,j+1)
 const ad=sceneAt(61.9,483.4,-1.81)
 for(const s of [-1,1]){
  cub(ad,navy,s*1.58,0,1.59,.14,.22,3.18)
  cub(ad,0xefa53c,s*1.58,0,.24,.48,.54,.48)
 }
 cub(ad,navy,0,0,3.5,5.27,.32,2.36)
 badge(ad,'广告位招租','#ffe392','#193340',0,-.18,3.76,5.04,1.47)
 badge(ad,'荔 园 广 播 站    /    0 1','#193340','#fff8c1',0,-.18,2.69,4.85,.54)
 badge(ad,'往菜鸟驿站  →','#143941','#faf9e1',0,.19,3.52,5.09,1.87,PI)
 planter(ad,0,-.15,1)
 tent(75,482.3,PI,1,'冰镇荔枝')
 tent(41.8,663.65,2.27,3,'街舞招新')
 tent(-233.7,519.28,-.65,2,'天文社')
 tent(-344.43,296.7,.55,1,'旧书摊')
 tent(-484,301.74,.62,3,'民谣社')
 tent(-471.53,298.4,-1.03,1,'桌游社')
 tent(55,204,-1.08,4,'风筝社')
 tent(57,-156.35,-.6,0,'摄影社')
 const busk=sceneAt(-481.2,301.7,.46)
 pennant(busk,3,.39,3.6,8)
 for(let j=0;j<3;j++){
  cub(busk,0x182740,j*1.97,0,.65,.78,.72,1.3)
  for(const k of [.38,.94])oval(busk,0xa8948a,j*1.97,-.36,k,.235,.045,.235)
 }
 const drum=sceneAt(165.96,676,-.26)
 pennant(drum,0,0,4,9)
 for(let i=0;i<6;i++){
  const g=sceneAt(161.4-2.21*i,674+i*6.1,-.33)
  cub(g,white,0,0,1.82,.047,.047,3.64)
  cub(g,color[i%5],0,0,2.69,.076,1.15,2.22)
  badge(g,'荔园','#f4f1de','#164563',.05,0,3.27,1.06,.46,PI/2)
 }
 // Picnic rugs, tea and open books by the library and the south lawn.
 for(const [x,y] of [[-348,289],[-348,282],[-336,296],[56,198],[50,213],[42,202],[43,-153],[59,-148],[-492,296]]){
  const g=sceneAt(x,y,x)
  cub(g,0xffebba,0,0,.06,3.1,2.19,.05)
  for(let j=0;j<8;j++)cub(g,0xf47754,j*.4-1.4,0,.091,.084,2.18,.01)
  cub(g,0x905631,.81,.43,.32,.82,.55,.43);cub(g,0x45c5c8,-.64,-.42,.17,.58,.51,.13)
  for(let j=0;j<3;j++)solid(g,'tube',color[j],.22+.19*j,-.56,.27,.082,.082,.36)
  help(x-1.86,y,PI/2,1,false)
 }
 for(const [x,y] of [[49,204],[60,215],[-484,300],[49,-160]]){
  const g=sceneAt(x,y),kite=group(g)
  for(const s of [-1,1])fins(kite,s>0?0xf24846:gold,[0,0,1.22,1.04*s,0,0,0,0,-1.54])
  for(let j=0;j<5;j++)cub(kite,color[j],.24*sin(j*2),0,-1.61-.4*j,.45,.056,.28).rotation.y=sin(j)
  const line=pipe(g,white,[0,0,0],[0,0,10],.013)
  pennants.push({g,kite,line})
 }
 for(const g of fairground)if(!pennants.some(k=>k.g===g))bakeFair(g)
 flier=craneModel(festivalRoot);flier.root.scale.setScalar(.41)
 // Populate the entire bus loop with short walkable paths offset from the lane.
 for(let i=0;i<loopPath.length;i+=32){
  const p=onRoad(i),dir=bearing(i),side=i%64?1:-1
  for(const shift of [5.3,4.1,3.15]){
   const x=p.x+side*shift*cos(dir),y=p.y-side*shift*sin(dir)
   let length=0
   while(length<15&&terrain(x+length*sin(dir),y+length*cos(dir))<4)length+=.5
   if(length>=6){promenades.push({x,y,theta:dir,length:length-.5,j:side>0,offset:i});break}
  }
 }
 for(const [i,dx,dy,theta] of [[3,-4,10,-.339],[3,-6,10,-.339],[10,4,-1,2.25],[7,-7,1,1.43],[11,-3,4,.07],[5,-2,6,1.51],[9,3,-1,2.41],[1,-9,-3,1.6]]){
  const [,u,v]=spots[i],x=u+dx,y=v+dy,z=terrain(x,y)
  let n=0
  while(n<29&&terrain(x+n*sin(theta),y+n*cos(theta))===z)n+=.5
  if(n>3&&z!==255)promenades.push({x,y,theta,length:n-.5,j:true,offset:u,speed:i===3?2.37:1})
 }
 for(let j=0;j<12;j++)passers.push(walker(j+3))
 initCrowd()
}
function fairTick(on,t,r,cin){
 if(!festivalRoot)return
 festivalRoot.visible=on&&!realm.root.visible&&cam.position.z<176
 for(const m of passers)m.root.visible=false
 if(!festivalRoot.visible)return
 const {x,y}=cam.position
 for(const g of fairground)g.visible=hypot(g.position.x-x,g.position.y-y)<(mobile?101:149)
 for(const {g,kite,line} of pennants)if(g.visible){
  kite.position.set(3*sin(t*.6+g.position.x),5+cos(t*.73),10.6+2*sin(t*.68+g.position.y))
  kite.rotation.y=.4*sin(t*2);spanMesh(line,V(0,0,.16),kite.position,.012)
 }
 const bits=logbook.feathers||0
 for(const {g,bird,i,x:u,y:v} of paperBirds){
  bird.root.visible=!(bits&(1<<i))||cin
  bird.root.position.set(0,-1.82,1.6+.23*sin(t*2));bird.fly(t)
  if(!cin&&state.page==='play'&&!state.air&&!state.aboard&&!(bits&(1<<i))&&hypot(state.x-u,state.y-v)<2.42){
   logbook.feathers=bits|(1<<i);saveLog()
   const n=featherCount()
   note(n===5?'五羽集齐  ·  纸鸢从此与你同行':clubs[i]+'  ·  捡到一只纸鸢   '+n+' / 5')
   fishTone([659,784,988,1318])
  }
 }
 flier.root.visible=bits===31&&!cin&&state.page==='play'&&!state.first&&!state.air&&!state.aboard
 if(flier.root.visible){
  flier.root.position.set(state.x+.74*cos(state.heading),state.y-.74*sin(state.heading),state.z+.29+.12*sin(3*t))
  flier.root.rotation.z=-state.heading;flier.fly(t)
 }
 if(cam.position.z>48||!cin&&state.air)return
 let slot=0
 for(const v of volunteers){
  if(slot>=passers.length||hypot(x-v.x,y-v.y)>47||terrain(v.x,v.y)===255)continue
  if(cin&&v.x===-626)continue
  const wave=v.wave&&(cin||sin(t*1.67+v.x)>.13)
  passers[slot++].pose(v.x,v.y,v.yaw,0,t+v.kind,r>.25,wave)
 }
 if(cin)return
 for(const p of promenades){
  if(slot>=passers.length||hypot(x-p.x,y-p.y)>54)continue
  const v=along(p,t*(p.speed||1)+p.offset)
  if(hypot(x-v.x,y-v.y)>1.55&&hypot(v.x-state.x,v.y-state.y)>1.14)
   passers[slot++].pose(v.x,v.y,v.yaw,v.d,t,r>.25,false)
 }
}

// Share each primitive across students. Hidden umbrellas and riders contribute no matrices.
const commuters=[],crowdBins=new Map()
function initCrowd(){
 for(let i=0;i<3;i++){
  const actor=student()
  actor.root.traverse(o=>{
   if(!o.isMesh||o.material.color.getHex()!==orange)return
   o.material=o.material.clone();o.material.color.set([0x3688e0,0xf3609f,0x008959][i])
  })
  commuters.push(actor)
 }
 for(const {root} of [...neighbors,...passers,...commuters]){
  root.removeFromParent()
  root.traverse(o=>{
   if(!o.isMesh)return
   const geo=o.geometry,key=geo.type==='PlaneGeometry'&&o.material.map?.image.width!==64?'badge':geo.type==='TorusGeometry'?'ring'+geo.parameters.radius:geo.type
   if(!crowdBins.has(key))crowdBins.set(key,{geo,mat:o.material,cap:0})
   const bin=crowdBins.get(key)
   o.userData.crowd=bin;bin.cap++
  })
 }
 for(const bin of crowdBins.values()){
  const shadow=bin.geo.type==='PlaneGeometry'
  const geom=bin.geo.type==='SphereGeometry'?new T.SphereGeometry(1,10,8):bin.geo
  const mesh=bin.mesh=new T.InstancedMesh(geom,shadow?bin.mat:new T.MeshLambertMaterial({side:bin.mat.side}),bin.cap)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.castShadow=!shadow&&manual;mesh.receiveShadow=!shadow;scene.add(mesh)
 }
}
function crowdFrame(t,cin){
 for(const actor of commuters)actor.root.visible=false
 const {x,y}=cam.position
 if(!cin&&festivalRoot.visible&&cam.position.z<39&&state.page==='play'){
  let slot=0
  for(let j=0;j<18&&slot<commuters.length;j++){
   const s=j%2?1:-1,k=mod(44+j*total/18+t*8.4*s),p=onRoad(k),a=bearing(k)+(s<0?PI:0)
   p.x+=2.54*cos(a);p.y-=2.54*sin(a)
   if(hypot(p.x-x,p.y-y)>52||terrain(p.x,p.y)>3||hypot(p.x-x,p.y-y)<1.41)continue
   commuters[slot++].pose(p.x,p.y,.079,a,true,4.2*t,4.2*t,1,t)
  }
 }
 for(const bin of crowdBins.values())bin.mesh.count=0
 function write(o){
  const m=o.userData.crowd?.mesh
  if(!m)return
  m.setMatrixAt(m.count,o.matrixWorld);m.setColorAt(m.count++,o.material.color)
 }
 for(const actor of [...neighbors,...passers,...commuters]){
  if(!actor.root.visible)continue
  actor.root.updateMatrixWorld(true);actor.root.traverseVisible(write)
 }
 for(const {mesh} of crowdBins.values()){
  mesh.visible=mesh.count>0
  if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
}
