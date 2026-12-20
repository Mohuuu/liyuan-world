// Independent close-up of the logistics yard. Z points up, cameras look north.
let yard,magicFish,mealBag
function initDepot(){
 const root=group(scene,5200,5200,0),fixed=group(root)
 const mint=0x47ddae,roof=0x126065,steel=0x243e52,sand=0xf1c392,cream=0xffefd1,amber=0xff923b
 root.visible=false
 const block=(...a)=>cub(fixed,...a)
 function parcel(p,x,y,z,k,w=.74){
  let m=group(p,x,y,z);m.scale.setScalar(w)
  cub(m,0xe8a660,0,0,.38,1,.84,.76)
  cub(m,0xffda91,0,0,.383,.21,.85,.775)
  cub(m,cream,.225,.04,.778,.27,.41,.009)
  if(k>=0){
   cub(m,swatches[k],0,-.43,.385,.91,.04,.59)
   badge(m,'ABC'[k],tint(swatches[k]),'#ffffff',0,-.46,.38,.44,.46)
  }else cub(m,cream,-.22,-.428,.49,.31,.013,.24)
  return m
 }
 // Paved loading bay and a low landscaped boundary.
 block(0x91ba9a,0,3,-.28,190,185,.35)
 block(0x9dabb3,0,0,-.1,25,16,.16)
 for(let i=-12;i<=12;i+=2)block(0xf6e1b7,i,-5,.005,1.05,.13,.01)
 for(let i=-4;i<=7;i+=2)block(0xc7d3d0,0,i,-.013,24,.025,.018)
 for(let i=0;i<25;i++){
  let x=(i-12)*1.31,y=7+.9*sin(i)
  block(0x91654e,x,y,1.4,.23,.23,3)
  oval(fixed,i%3===0?0x53ac77:0x358567,x,y,3.1+.64*sin(i*8),1.69,1.75,2.02)
  if(i%3===0)block(i%2?0xffefdf:0xb0cede,x,16,3.2,3.85,4,8+i%6)
 }
 block(0x207172,2.83,3.73,2.31,9.6,2.6,4.62)
 block(cream,2.83,3.38,4.86,9.9,3.74,.32)
 block(0x0e4951,2.83,1.61,4.27,9.72,.25,1.38)
 badge(fixed,'菜 鸟 驿 站   /   荔 园 店','#0e4951','#fff5d5',2.8,1.469,4.32,6.64,1.03)
 for(let i=0;i<17;i++)block(i%2?cream:mint,-1.79+i*.577,1.03,3.56,.576,1.68,.19).rotation.x=.18
 const bins=[],upgrades=[]
 for(let i=0;i<3;i++){
  const x=-.15+i*2.94
  block(steel,x,1.26,1.47,2.73,1.04,2.94)
  for(let s of [-1,1])block(mint,x+1.33*s,.55,1.45,.086,1.36,2.9)
  for(let k=0;k<4;k++)block(cream,x,.51,k*.78+.096,2.7,1.22,.106)
  block(swatches[i],x,.36,2.83,2.78,.28,.87)
  badge(fixed,'ABC'[i]+'   '+areas[i],tint(swatches[i]),'#ffffff',x,.2,2.83,2.04,.62)
  bins.push(Array.from({length:3},(_,j)=>parcel(root,x+(j-1)*.83,.25,.176,i,.72)))
  const g=group(root,x,0,0)
  for(let j=0;j<6;j++)parcel(g,(j%3-1)*.83,.29,.94+floor(j/3)*.78,-1,.73)
  batchRoom(g);upgrades.push(g)
  for(let j=0;j<5;j++)block(0xffcb52,x-1+j*.48,-.56,.018,.21,.53,.03).rotation.z=-.43
 }
 // Open truck with ribbed cargo box and a tail lift.
 block(steel,-5.03,1.16,.69,3.18,6.12,.43)
 block(amber,-5.03,3.88,1.57,3.45,2.16,2.38)
 block(0x2f5663,-5.03,3.96,2.54,3.5,1.98,1.34)
 block(amber,-5.03,3.91,3.22,3.65,2.2,.18)
 for(let side of [-1,1]){
  let x=-5.03+side*1.78
  block(cream,x,.25,2.37,.14,4.75,3.16)
  for(let i=0;i<11;i++)block(0xe3c9ae,x+side*.08,-1.91+i*.43,2.38,.07,.08,2.96)
  block(amber,x+side*.135,.09,1.25,.058,4.58,.43)
  for(let y of [-1.26,-.26,3.75]){
   pipe(fixed,0x273b47,[x-.23,y,.55],[x+.23,y,.55],.55)
   pipe(fixed,0xb1bbc6,[x-.25,y,.55],[x+.25,y,.55],.288)
  }
  block(0xff512a,x,-2.24,.82,.39,.14,.23)
 }
 block(cream,-5.03,.23,3.98,3.79,4.84,.14)
 block(steel,-5.03,2.44,2.1,3.55,.16,3.56)
 block(0x637783,-5.03,.1,.96,3.62,4.54,.17)
 block(0xe1783d,-5.03,-2.62,.84,3.72,1.18,.15)
 badge(fixed,'LY   ·   01','#ff9036','#162f44',-5,-3.24,.85,1.33,.28)
 let cargo=[]
 for(let i=0;i<9;i++)cargo.push(parcel(root,-5.02+(i%3-1)*1.04,-1.48+floor(i/3)*1.05,1.065,-1,1))
 for(let i=0;i<6;i++)parcel(fixed,-5.02+(i%3-1)*1.04,.62,1.85+floor(i/3)*.81,-1,1)
 block(steel,-1.67,-2.4,.43,3.79,1.42,.64)
 for(let i=0;i<12;i++)pipe(fixed,0xb9d5d5,[-3.39+i*.313,-3,.77],[-3.39+i*.313,-1.8,.77],.111)
 for(let side of [-1,1])block(mint,-1.64,-2.4+side*.676,.69,3.9,.12,.38)
 const loads=swatches.map((c,i)=>parcel(root,0,0,0,i,1.31))
 const drivers=[]
 for(let i=0;i<4;i++){
  let g=group(root),unit=group(g)
  for(const x of [-.57,.58]){
   pipe(unit,steel,[x,-.14,.32],[x,.14,.32],.32)
   pipe(unit,0xbcd3dc,[x,-.16,.32],[x,.16,.32],.17)
  }
  cub(unit,mint,0,0,.56,1.41,.53,.34);cub(unit,steel,-.1,0,.78,.99,.49,.13)
  cub(unit,amber,-.66,0,1.19,.59,.61,.7);cub(unit,cream,-.66,0,1.35,.6,.62,.07)
  oval(unit,0x088578,.017,0,1.19,.24,.27,.43)
  oval(unit,skin,.11,0,1.7,.209,.19,.22);oval(unit,amber,.11,0,1.81,.248,.235,.182)
  cub(unit,steel,.27,0,1.74,.198,.43,.051)
  for(let f of [-1,1]){
   pipe(unit,navy,[0,.14*f,.87],[.35,.19*f,.62],.094)
   pipe(unit,0x0c8977,[.04,.16*f,1.38],[.57,.22*f,1.17],.081)
  }
  pipe(unit,mint,[.57,0,.45],[.57,0,1.18],.067)
  batchRoom(unit);drivers.push(g)
 }
 batchRoom(fixed)
 const tiers=[]
 for(let i=0;i<4;i++){
  const tier=group(root,0,0,0)
  badge(tier,'★'.repeat(i+1),'#12465a','#ffdd74',2.86,1.27,5.35,2.66,.62)
  for(let j=0;j<i;j++){
   const x=8.54+j*1.09
   cub(tier,0x14716f,x,1.25,1.22,1.08,1.06,2.44)
   for(let k=0;k<4;k++)cub(tier,k===2?amber:cream,x,.69,.34+.58*k,.96,.14,.52)
   cub(tier,amber,x,1.11,2.51,1.09,1.59,.18)
  }
  tiers.push(tier)
 }
 yard={root,bins,cargo,loads,drivers,upgrades,tiers}
 mealBag=group(studentModel.root,0,-.45,1.09);cub(mealBag,amber,0,0,0,.52,.32,.52);cub(mealBag,cream,0,0,.183,.53,.33,.05)
 badge(mealBag,'外 卖','#ff9837','#162f44',0,-.166,0,.37,.186)
 magicFish=group(scene);magicFish.visible=false
 const goldFish=makeFish(magicFish,5)
 const stars=Array.from({length:26},()=>{const a=new T.Mesh(new T.OctahedronGeometry(.084),new T.MeshBasicMaterial({color:0xffe481}));magicFish.add(a);return a})
 magicFish.userData={goldFish,stars}
}
function showYard(s,j,t,mode='panel'){
 const a=yard;a.root.visible=true
 a.tiers.forEach((obj,i)=>obj.visible=i===s.level-1)
 a.upgrades.forEach((m,i)=>m.visible=s.level>i)
 a.bins.forEach((row,i)=>row.forEach((m,k)=>m.visible=j?k<j.placed[i]:k<i+1))
 a.cargo.forEach((m,i)=>m.visible=!j||i>=j.i+1)
 let n=j?(j.flight?j.last:j.list[j.i]):floor(t*.66)%3
 a.loads.forEach((m,i)=>{
  m.visible=i===n
  if(m.visible){
   let v=j?.flight?1-j.flight/.38:0
   const x=-.15+2.94*n+((j?.placed[n]||0)-1)*.83
   m.position.set(lerp(-1.34,x,v),lerp(-2.43,.26,v),lerp(.91,.18,v)+2.15*sin(v*PI))
   m.scale.setScalar(lerp(1.31,.72,v))
  }
 })
 a.drivers.forEach((g,i)=>{
  g.visible=!j&&i<s.riders
  let out=i<s.areas.reduce((h,v)=>h+v,0)
  g.position.set(out?mod(t*3.88+i*6,24)-12:1.2+1.81*i,out?-5.8-i*.49:-2.7,.03)
  g.rotation.z=out?0:-.49
 })
 let film=mode==='film',sort=mode==='sort'
 let shift=film||sort||portrait?0:min(.68,594/W)
 let dist=film?16:portrait?max(15,15/cam.aspect*1.09):sort?16:max(16,16*1.64/max(1,W/H-.57))
 if(portrait&&!sort&&H<1140)dist*=1.22
 const center=V(5200,5199.8,1.74)
 cam.position.copy(center).add(V(-.16*dist, -dist,.46*dist))
 cam.lookAt(center);camShift=shift;cam.fov=film?39:portrait?52:45
}
function magicView(t){
 magicFish.visible=true
 const {goldFish:f,stars}=magicFish.userData
 magicFish.position.copy(lakePoint(0,6,.18));magicFish.rotation.z=-lakeYaw
 const v=clamp(t/7)
 f.p.visible=true;f.p.scale.setScalar(3.21);f.p.position.set(-5+v*10,0,4.3*sin(PI*v)-.5)
 f.p.rotation.y=-1.21*cos(PI*v);f.t.rotation.y=.6*sin(12*t)
 stars.forEach((m,i)=>{
  const a=i*2.4+t
  m.position.set(f.p.position.x-1.7+sin(a)*1.92,cos(a)*1.54,f.p.position.z+sin(a*.56)*1.75)
  m.scale.setScalar(1+.5*cos(i+t*7))
 })
 lakeView([1.32,-4.3,2.85],[0,5,2.44],41)
}
