const angler=V(-523.43,26.56,.427),lakeYaw=-1.8,waterZ=.071
let lakeRig
function lakePoint(x,y,z){return V(angler.x+x*cos(lakeYaw)+y*sin(lakeYaw),angler.y-x*sin(lakeYaw)+y*cos(lakeYaw),z)}
function lakeView(a,b,fov,offset=0){view(lakePoint(...a),lakePoint(...b),fov,offset)}
function fins(root,c,coords){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,flatShading:true}));root.add(m);return m
}
function makeFish(parent,i){
 const p=group(parent),[,c,d]=species[i],t=group(p,-.264,0,0)
 const h=[.158,.172,.123,.137,.173,.136][i]
 oval(p,c,0,0,0,.377,.112,h)
 oval(p,d,-.018,0,h*.45,.3,.09,h*.625)
 oval(p,0xfff2cd,.017,0,-h*.43,.286,.09,h*.602)
 fins(p,d,[-.16,0,h*.8,.123,0,h*.85,-.09,0,h+.091])
 for(let side of [-1,1]){
  fins(t,d,[.077,0,0,-.245,0,side*.163,-.168,0,0])
  if(i===5){
   fins(t,gold,[-.094,0,side*.055,-.31,0,side*.191,-.194,0,side*.04])
   pipe(p,gold,[.324,.041*side,-.014],[.39,.078*side,-.119],.006)
   for(let j=0;j<5;j++)oval(p,0xffef76,-.17+.076*j,.108*side,-.021,.019,.008,.017)
  }
  fins(p,d,[.082,side*.092,0,.04,side*.106,-.05,-.107,side*.181,-.13])
  oval(p,white,.249,.081*side,.034,.042,.017,.042)
  oval(p,black,.252,.093*side,.034,.029,.016,.029)
  oval(p,white,.263,.105*side,.046,.009,.009,.009)
  for(let j=0;j<3;j++){
   const x=.125-.149*j
   oval(p,d,x,side*(.103-.006*abs(j-1)),.03,j===1?.064:.039,.014,h*(i===3?.51:.31))
  }
 }
 return {p,t}
}
function initLake(){
 const root=group(scene,angler.x,angler.y,0);root.rotation.z=-lakeYaw
 for(const [,c] of rods)if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c}))
 const rig=group(root),rod=[],thread=[],rings=[],drops=[],school=[]
 const fish=species.map((_,i)=>makeFish(rig,i))
 const cork=group(rig)
 oval(cork,white,0,0,.028,.069,.069,.092)
 oval(cork,0xff4820,0,0,.084,.065,.065,.08)
 pipe(cork,navy,[0,0,.12],[0,0,.31],.012)
 pipe(cork,0xff5827,[0,0,.218],[0,0,.312],.018)
 oval(cork,0xffe064,0,0,.31,.024,.024,.024)
 const reel=group(rig)
 solid(reel,'tube',gold,0,0,0,.074,.074,.086).rotation.y=PI/2
 for(let i of [-1,1])solid(reel,'tube',navy,i*.044,0,0,.086,.086,.012).rotation.y=PI/2
 for(let j=0;j<12;j++){
  rod.push(solid(rig,'tube',navy,0,0,0))
  thread.push(solid(rig,'tube',white,0,0,0))
  drops.push(oval(rig,0xd7fffa,0,0,0,.026,.026,.054))
 }
 for(let j=0;j<3;j++){
  let ring=new T.Mesh(new T.RingGeometry(.966,1,64),new T.MeshBasicMaterial({color:0xe6ffff,transparent:true,depthWrite:false,side:T.DoubleSide}))
  rig.add(ring);rings.push(ring)
 }
 for(let i=0;i<6;i++){
  const p=group(root)
  let m=new T.MeshBasicMaterial({color:i%3?0x095864:0xff9746,transparent:true,opacity:i%3?.38:.59,depthWrite:false})
  oval(p,teal,0,0,0,.092,.277,.002).material=m
  for(let s of [-1,1])oval(p,teal,s*.054,-.282,0,.04,.106,.002).material=m
  school.push(p)
 }
 for(let [x,y] of [[-2.9,3.2],[-2.3,4.7],[2,4.3],[2.42,3.1],[-.92,7.4],[1.92,6.2],[-4,5.3]]){
  const pad=group(root,x,y,waterZ+.018)
  for(let j=0;j<6;j++){
   const a=2.4*j,r=j?.34+.103*j:0,s=.16+.041*(j%4)
   const m=new T.Mesh(new T.CircleGeometry(s,18,.38,TAU-.45),new T.MeshStandardMaterial({color:[0x67af42,0x8db83b,0x338c53][j%3],side:T.DoubleSide}))
   m.rotation.z=a;m.position.set(r*cos(a),r*sin(a),j*.002);pad.add(m)
  }
  for(let j=0;j<10;j++){
   let a=j*2.4,r=j<6?.07:.032
   let petal=oval(pad,j<6?0xff77a3:0xffccdc,r*cos(a),r*sin(a),.063,.082,.043,.065)
   petal.rotation.order='ZYX';petal.rotation.z=a;petal.rotation.y=-.57
  }
  oval(pad,0xffcf39,0,0,.129,.049,.049,.04)
 }
 lakeRig={root,rig,fish,rod,thread,cork,reel,rings,drops,school}
}
function lakeScene(f,time,home=false){
 let {root,rig,fish,rod,thread,cork,reel,rings,drops,school}=lakeRig
 root.visible=true;rig.visible=true
 const t=f.t,phase=f.phase,cast=phase==='cast',bite=phase==='bite',lift=phase==='lift',landed=phase==='catch'
 const active=cast||phase==='wait'||bite||lift||landed
 const a=cast?ease(t/.89):active?1:0,l=lift?clamp(t/1.68):landed?1:0
 const swing=cast?1.43*sin(PI*clamp(t/.58)):0
 const pull=lift?ease(t/.47):l
 const angle=.53+.051*sin(time*2.6)+swing-.19*a+.77*pull+(bite?.04*sin(19*t):0)
 const grip=V(.12,.423,1.683+.17*swing+.133*pull),axis=V(.005,cos(angle),sin(angle))
 const right=grip.clone().addScaledVector(axis,.057),left=grip.clone().addScaledVector(axis,-.12)
 left.x=-.045
 for(let h of [right,left])h.z-=angler.z
 studentModel.pose(angler.x,angler.y,angler.z,lakeYaw,false,0,0,0,time,0,0,[left,right])
 reel.position.copy(grip).add(V(.01,0,-.106))
 let q=grip.clone().addScaledVector(axis,-.36)
 for(let i=0;i<12;i++){
  let bend=(bite?.32:lift?.55*sin(PI*l):.109)*(i/11)**2
  let b=q.clone().addScaledVector(V(0,cos(angle-bend),sin(angle-bend)),i===0?.4:.266)
  let r=.026-i*.00158
  spanMesh(rod[i],q,b,r)
  rod[i].material=materials.get(i===0?navy:i%4===0?gold:rods[f.rod||0][1])||rod[i].material
  q=b
 }
 let dest=V(.16+.06*sin(time*2),4.61+.071*sin(time*1.6),waterZ+.023*sin(6*time)-(bite?.082+.084*sin(17*t):0))
 let point=q.clone().add(V(0,0,-1.12))
 if(cast){point.lerp(dest,a);point.z+=.75*sin(a*PI)}
 else if(active)point.copy(dest)
 const jump=ease((l-.12)/.88)
 if(lift||landed){
  point.lerp(V(.14,1.48,2.62),jump)
  point.z+=1.38*sin(jump*PI)+.045*sin(time*6)
 }
 cork.visible=!landed&&l<.13;cork.position.copy(point)
 let prev=q
 for(let i=0;i<12;i++){
  let u=(i+1)/12,b=q.clone().lerp(point,u)
  b.z-=.12*sin(u*PI)*(1-pull)
  spanMesh(thread[i],prev,b,.0048);prev=b
 }
 fish.forEach(({p,t:tail},i)=>{
  p.visible=i===f.index&&l>.12
  if(!p.visible)return
  p.position.copy(point)
  p.rotation.set(.08*sin(time*6),-1.07+.19*sin(time*9),.95+.32*sin(time*4),'ZYX')
  tail.rotation.y=.43*sin(time*16);p.scale.setScalar(.78+(f.cm||30)/145)
  p.position.sub(V(.354*p.scale.x,0,0).applyEuler(p.rotation))
 })
 for(let [j,m] of rings.entries()){
  m.visible=active&&a>.92&&l<.52
  let r=(time*(bite?1.68:.69)+j/3)%1
  m.position.copy(dest);m.position.z=waterZ+.016
  m.scale.setScalar(.062+r*(bite?.97:.645));m.material.opacity=.94*(1-r)
 }
 let splash=phase==='wait'?t/.61:lift?(l-.12)*3.2:bite?(t*2.4)%1:2
 drops.forEach((m,i)=>{
  m.visible=splash>=0&&splash<1
  if(!m.visible)return
  let d=(.28+.12*(i%5))*splash
  m.position.set(dest.x+cos(i*2.4)*d,dest.y+sin(i*2.4)*d,waterZ+(.19+.108*(i%4))*sin(PI*splash))
  m.scale.setScalar((1-splash)*(lift?.046:.024));m.scale.z*=1.82
 })
 swim(time)
 if(home&&portrait)lakeView([5.7,-3.5,3.4],[0,.48,1.55],41)
 else if(home)lakeView([4.74,-2.86,2.57],[0,1.4,1.4],35,.31)
 else if(landed&&portrait)lakeView([-4.55,3.01,2.57],[0,.88,1.47],43)
 else if(landed)lakeView([-3.15,2.81,2.37],[0,.95,1.98],35,.34)
 else if(portrait)lakeView([-2.21,-4.64,4.62],[0,1.88,1.24],39)
 else lakeView([-4.12,-2.55,3.87],[0,1.97,1.28],43)
}
function swim(time){
 lakeRig.school.forEach((m,i)=>{
  const angle=time*(.43+.038*i)+i*1.14
  m.position.set(.11+sin(angle)*(1+i*.32),4.63+cos(angle)*(.68+i*.17),waterZ+.008)
  m.rotation.z=-angle-1.57+.12*sin(time*7+i)
 })
}
