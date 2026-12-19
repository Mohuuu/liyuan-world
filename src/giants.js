// Original V0.1 rigs. Batch matrices are local to the rotated stadium group.
function makeGiants(sc){
 let worldTime=0
 const mix=lerp,fade=(t,a,b)=>ease((t-a)/(b-a)),color=c=>new T.Color(c)
const geo={
 box:new T.BoxGeometry(1,1,1),round:new T.SphereGeometry(.5,16,12),gem:new T.IcosahedronGeometry(.55,0),orb:new T.IcosahedronGeometry(.508,1),
 tube:new T.CylinderGeometry(.5,.5,1,12),cap:new T.CylinderGeometry(.39,.5,1,8),cone:new T.CylinderGeometry(0,.5,1,8),
 hoop:new T.TorusGeometry(.456,.044,8,44),plate:new T.CylinderGeometry(.5,.42,1,6)
}
const enamel=new T.MeshStandardMaterial({metalness:.23,roughness:.43}), stone=new T.MeshLambertMaterial(),unlit=new T.MeshBasicMaterial()
function group(parent,x=0,y=0,z=0){
 let g=new T.Object3D();g.position.set(x,y,z);if(parent)parent.add(g);return g
}
function shape(p,k,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,light=false){
 let g=group(p,x,y,z);g.scale.set(w,h,d);g.rotation.set(rx,ry,rz);g.kind=k;g.tint=color(c);g.lit=light;return g
}
const box=(p,...a)=>shape(p,'box',...a), ball=(p,...a)=>shape(p,'round',...a),orb=(p,...a)=>shape(p,'orb',...a),gem=(p,...a)=>shape(p,'gem',...a)
function rod(p,c,a,b,w,type='tube',d=w,light=false){
 const v=V(...a),q=V(...b).sub(v),mid=v.addScaledVector(q,.5),o=shape(p,type,c,mid.x,mid.y,mid.z,w,q.length(),d,0,0,0,light)
 o.quaternion.setFromUnitVectors(V(0,1,0),q.normalize());return o
}
const spike=(p,c,a,b,w,d=w,light=false)=>rod(p,c,a,b,w,'cone',d,light)
// Batch rigid parts by primitive. Removing a chunk removes it from every draw pass.
class Batch{
 constructor(root,mat=stone,shadows=true){
  this.root=root;this.bins={};root.updateMatrixWorld(true)
  root.traverse(o=>{if(!o.kind)return;const k=o.kind+(o.lit?'!':'');(this.bins[k]??=[]).push(o)})
  for(const [k,arr] of Object.entries(this.bins)){
   const m=new T.InstancedMesh(geo[arr[0].kind],arr[0].lit?unlit:mat,arr.length)
   m.frustumCulled=false;m.castShadow=shadows&&!arr[0].lit;m.receiveShadow=!arr[0].lit
   arr.m=m;sc.add(m)
  }this.sync()
 }
 sync(){
  this.root.updateMatrixWorld(true)
  for(let arr of Object.values(this.bins)){
   const m=arr.m;let i=0
   for(let o of arr){if(o.block?.gone||!o.visible)continue;m.setMatrixAt(i,o.matrixWorld);m.setColorAt(i++,o.tint)}
   m.count=i;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
 }
}
function texture(w,h,draw){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const glowTex=texture(96,96,(c,w,h)=>{
 const g=c.createRadialGradient(48,48,.1,48,48,48);g.addColorStop(0,'#fff');g.addColorStop(.21,'#ffffff82');g.addColorStop(.54,'#ffffff24');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h)
})
const lamps=[]
function shine(node,x,y,z,size,c){
 let g=group(node,x,y,z),s=new T.Sprite(new T.SpriteMaterial({color:c,map:glowTex,depthWrite:false,opacity:.75,blending:T.AdditiveBlending}))
 s.scale.setScalar(size);sc.add(s);lamps.push([g,s]);return s
}
const ink=0x101d32,blue=0x145bb0,sea=0x0d929d,aqua=0x54fcfe,ice=0xe8ffff,white=0xedf8ff,metal=0x52627b,gold=0xffad26,fire=0xff522b,night=0x272339,lava=0xb63c33,bone=0xffd590
// Original designs: kingfisher-themed mechanical guardian and volcanic horned beast.
function buildRay(a){
 let b=a.chest,h=a.head
 orb(b,ink,0,.12,0,2.47,2.37,1.46)
 orb(b,blue,0,.55,.05,3.17,1.9,1.78)
 orb(b,sea,0,.04,.28,2.51,1.57,1.47)
 for(let i=0;i<3;i++)shape(b,'cap',i===2?ink:metal,0,-.4-i*.31,.04,1.69-i*.12,.46,1.27)
 shape(b,'plate',blue,0,-1.45,0,2.06,.54,1.45)
 box(b,gold,0,-1.31,.7,.59,.34,.13)
 for(let s of [-1,1]){
  let i=s<0?0:1,r=a.arms[i],f=a.elbows[i],l=a.legs[i],k=a.knees[i]
  for(let j=0;j<3;j++){
   let wing=spike(b,j===1?gold:ice,[s*.98,.12-j*.21,-.64],[s*(3.86-j*.31),2.83-j*.97,-2.21],.53,.34,true)
   wing.tier=2
  }
  const pad=orb(r,white,s*.17,.12,0,1.46,.91,1.41);pad.tier=1
  spike(r,gold,[s*.33,.121,0],[s*1.18,.83,-.23],.51,.629).tier=1
  // angular breast plates and flight fins
  rod(b,white,[0,.23,1.01],[1.48*s,.96,.50],.52,'cap',.36)
  rod(b,ink,[0,.18,1.04],[1.29*s,.74,.75],.24,'tube',.24)
  rod(b,aqua,[.12*s,.22,1.158],[1.12*s,.64,.903],.086,'tube',.09,true)
  spike(b,blue,[s*.61,.03,-.44],[s*1.59,1.46,-1.17],.91,.4)
  spike(b,sea,[s*.44,.05,-.6],[s*1.1,1.3,-1.77],.73,.35)
  orb(b,blue,s*.87,-1.45,0,.75,.77,1.3,0,0,s*.2)
  // helmet, dark face and long amber blade crest
  orb(h,sea,s*.50,0,-.03,.48,1.12,1.17,-.25,0,s*.11)
  rod(h,ink,[s*.59,.04,.02],[s*.81,.04,.02],.65)
  rod(h,gold,[s*.79,.04,.02],[s*.86,.04,.02],.46)
  rod(h,aqua,[s*.85,.04,.02],[s*.871,.04,.02],.29,'tube',.29,true)
  spike(h,gold,[s*.49,.4,.03],[s*1.12,1.35,-.56],.39,.51)
  spike(h,white,[s*.62,.12,-.27],[s*.98,.7,-1.08],.47,.31)
  spike(h,blue,[s*.47,-.16,.33],[s*.34,-.66,.63],.52,.4)
  // arms and heavy gauntlets
  orb(r,ink,0,-.45,0,.89,1.84,.98)
  shape(r,'cap',metal,0,-.78,0,1,.85,.93)
  orb(r,white,s*.16,.02,0,1.68,1.29,1.65)
  orb(r,blue,s*.25,.16,0,1.68,1.14,1.66)
  spike(r,sea,[s*.49,.32,-.16],[s*1.30,.78,-.61],.65,.91)
  box(r,gold,s*.34,.08,.782,.49,.16,.087,0,.17*s,.2*s)
  ball(f,ink,0,0,0,.88,.82,.86)
  shape(f,'cap',sea,0,-.69,.08,1.16,1.11,1.25)
  orb(f,blue,s*.16,-.68,.01,1.17,1.1,1.41)
  for(let j=0;j<2;j++)shape(f,'cap',j?ink:white,0,-.99-j*.2,.05,1.27,.211,1.37)
  box(f,aqua,0,-1,.73,.55,.117,.08,0,0,0,true)
  spike(f,white,[s*.47,-1,.03],[s*.78,.29,-.31],.43,.59)
  orb(f,ink,0,-1.58,.12,1.02,.94,1.08)
  for(let j=0;j<4;j++)box(f,metal,s*.209,-1.805,.12+(j-1.5)*.19,.51,.43,.161,.02,0,0)
  orb(f,metal,-s*.19,-1.49,.49,.59,.62,.42)
  a.hands.push(group(f,0,-1.96,.13))
  // saber-shaped boots
  orb(l,ink,0,-.73,0,1.03,1.92,1.11)
  shape(l,'cap',white,0,-.75,0,1.01,1.13,1.14)
  box(l,blue,s*.43,-.78,0,.22,.97,.65)
  ball(k,ink,0,0,0,.93,.94,.93)
  shape(k,'plate',blue,0,-.88,0,1.22,1.54,1.22)
  orb(k,sea,0,-.76,.32,1.03,1.49,.84)
  gem(k,white,0,-.13,.45,1.01,.91,.59)
  box(k,aqua,0,-.84,.727,.144,.92,.068,0,0,0,true)
  orb(k,ink,0,-1.59,.29,1.25,.9,1.89)
  box(k,blue,0,-1.67,.67,1.07,.49,1.17)
  box(k,ink,0,-1.84,.35,1.17,.268,1.86)
 }
 // asymmetric wind scarf
 shape(b,'tube',0xae212c,0,1.19,0,1.91,.38,1.65,.08)
 shape(b,'tube',0xf94127,0,1.34,0,1.92,.25,1.75,-.093)
 for(let j=0;j<2;j++){
  let last=group(b,-.36,1.31,-.64),ribbon=[]
  for(let q=0;q<7;q++){
   const t=group(last,0,0,q?-.55:0)
   box(t,j?0xc12222:0xff4226,0,0,-.29,.077,(.55-.047*q)*(1-.28*j),.63)
   last=t;ribbon.push(t)
  }a.tails.push(ribbon)
 }
 orb(h,blue,0,.13,-.04,1.44,1.53,1.48)
 orb(h,ink,0,-.03,.30,1.41,1.03,1.1)
 gem(h,white,0,-.33,.575,.79,.69,.63,.29)
 spike(h,gold,[0,-.15,.79],[0,-.27,1.08],.325)
 orb(h,gold,0,.098,.63,1.26,.45,.59)
 orb(h,0xffeb70,0,.103,.686,1.20,.253,.568,0,0,0,true)
 shine(h,0,.09,1,1.21,0xff9600)
 spike(h,sea,[0,.47,.24],[0,.94,-.98],.91,.57)
 gem(b,ink,0,.36,1.067,.76,.9,.399)
 gem(b,aqua,0,.36,1.21,.47,.61,.255,0,0,0,true)
 shine(b,0,.37,1.38,1.42,0x00d5f8)
}
function buildBeast(a){
 const b=a.chest,h=a.head
 orb(b,night,0,.1,-.26,4.13,4.20,3.22,.23)
 orb(b,0x542941,0,-.36,.41,3.86,3.54,2.75,.11)
 for(let j=0;j<6;j++){
  let y=1.09-j*.46
  orb(b,[0x873542,0xaa4136,0xc55939,0xab4539,0x913837,0x732e38][j],0,y,1.19-abs(y)*.15,2.86-abs(y)*.61,.844,1.28,-.2)
  if(j<4)box(b,fire,0,y-.15,1.78-abs(y)*.15,.37+.15*j,.128,.12,0,0,0,true)
 }
 // serrated molten ridge
 for(let j=0;j<7;j++){
  let ang=1.06-j*.374, y=.36+1.66*sin(ang),z=-.3-1.37*cos(ang)
  crystal(b,0,y,z,0,y+1.16+sin(ang),z-1.1-.45*cos(ang),1.15)
 }
 for(const s of [-1,1]){
  let i=+(s>0),r=a.arms[i],f=a.elbows[i],l=a.legs[i],k=a.knees[i]
  for(let j=0;j<5;j++){
   let ang=.91-j*.425,y=.5+1.54*sin(ang),z=-.19-1.15*cos(ang)
   crystal(b,s*1.05,y,z,s*1.7,y+.97+sin(ang),z-1.01,.82)
  }
  orb(l,0x402436,s*.056,-.54,0,1.82,2.75,2.31,-.23)
  for(let j=0;j<3;j++)gem(l,lava,s*.664,-.29-j*.457,.02,.735,.835,1.58)
  orb(k,night,0,-.61,0,1.53,1.92,1.65)
  orb(k,0x513041,0,-1.253,.19,1.77,.966,2.31)
  for(let j=-1;j<=1;j++)spike(k,bone,[j*.44,-1.28,.68],[j*.57,-1.641,1.75-.14*abs(j)],.51)
  orb(r,0x2e2336,0,-.326,0,1.64,2.57,1.86)
  for(let j=-1;j<=1;j++)crystal(r,s*.21,.36,j*.52,s*(1.14-.19*abs(j)),1.79-abs(j)*.56,j*.89-.21,.87)
  for(let j=0;j<3;j++)gem(r,j==1?0xff5c27:lava,s*.28,-.675*j+.15,.23,1.46,.87,1.7)
  orb(f,night,0,-.69,0,1.62,1.94,1.63)
  for(let j=0;j<3;j++)crystal(f,s*.578,-.13-j*.38,-.19,s*1.31,.36-j*.46,-.54,.53)
  orb(f,0x5a2940,0,-1.41,.15,1.57,1.18,1.68)
  for(let j=-1;j<=1;j++)spike(f,bone,[s*.15,-1.66,.17+j*.425],[-s*.13,-2.52+.15*abs(j),.34+j*.53],.41)
  a.hands.push(group(f,0,-2,.06))
  // Swept, jointed horns and brow
  rod(h,0xab6747,[s*.632,.43,-.25],[s*1.37,1.06,-.84],.69,'cap')
  spike(h,bone,[s*1.36,1.04,-.84],[s*1.52,1.83,-1.37],.52)
  spike(h,lava,[s*.68,.03,.1],[s*1.65,.56,-.61],.76)
  spike(h,night,[s*.67,-.21,.04],[s*1.47,-.43,-.32],.71)
  orb(h,ink,s*.637,.238,.581,.788,.577,.812,-.13,0,.375*s)
  ball(h,0xffae00,s*.746,.212,.751,.607,.206,.66,0,0,.412*s,true)
  shine(h,s*.87,.238,.936,1.01,0xff3b00)
  gem(h,0x8d3041,s*.668,.525,.48,1.028,.496,1.33,-.26,0,s*.36)
  for(let j=0;j<4;j++){
   spike(h,bone,[s*.62,-.184,.69+j*.29],[s*.64,-.567-.14*(j===2),.76+j*.29],.224)
  }
 }
 orb(h,0x402039,0,.11,-.01,2.28,2.06,2.22)
 orb(h,0x752e38,0,.075,1.05,1.7,.843,1.79)
 orb(h,night,0,.051,1.612,1.42,.683,.81)
 for(let s of [-1,1])orb(h,0x120d22,s*.382,.18,1.93,.214,.168,.164)
 crystal(h,0,.58,.49,0,1.428,-.315,.52)
 let jaw=a.jaw=group(h,0,-.422,.13)
 orb(jaw,lava,0,-.27,.817,1.66,.68,1.84)
 orb(jaw,0x300e27,0,-.028,.874,1.39,.376,1.46)
 orb(jaw,0xff5314,0,.086,.674,1.11,.26,1.23,0,0,0,true)
 for(let j=-2;j<=2;j++)spike(jaw,bone,[.264*j,-.168,1.62],[.28*j,.15+.24*(abs(j)==2),1.718],.218)
 let base=group(b,0,-1.03,-1.03),trail=[]
 for(let n=0;n<11;n++){
  let r=1.84-.14*n,node=group(base,0,0,n?-.65:0)
  orb(node,night,0,0,-.32,r,r,1.51)
  crystal(node,0,r*.35,-.32,0,r*.98,-.71,r*.42)
  trail.push(node);base=node
 }a.tails.push(trail)
}
function crystal(b,x,y,z,u,v,w,d){
 spike(b,0x43182f,[x,y,z],[u,v,w],d,d)
 spike(b,0xff5023,[mix(x,u,.29),mix(y,v,.29),mix(z,w,.29)],[u,v,w],d*.75,d*.75,true)
 spike(b,0xffbc49,[mix(x,u,.66),mix(y,v,.66),mix(z,w,.66)],[u,v,w],d*.37,d*.37,true)
}
// Tide crab: nested fan shell, eye stalks, scissor arms and walking legs.
function buildTide(a){
 const body=a.chest,face=a.head,deep=0x103342,reef=0x078180,jade=0x1ac4b3,sun=0xff9941
 a.fins=[];a.claws=[];a.jaw=group(face,0,-.38,.6)
 orb(body,deep,0,.1,-.24,4.8,3.64,3.67)
 for(let j=0;j<4;j++)orb(body,j%2?0xc18b52:bone,0,.6-j*.49,1.05,3.01-j*.29,.79,1.22)
 for(let j=-3;j<=3;j++){
  const x=j*.69,k=abs(j)
  gem(body,j%2?jade:reef,x,1.31-k*.18,-.69,1.88,2.74-k*.26,3.3,-.22,0,-.24*j)
  spike(body,deep,[x,1.84-k*.18,-.76],[x*1.44,3.15-k*.43,-1.47],.84)
  spike(body,0xffdda1,[x*1.21,2.43-k*.28,-1.08],[x*1.52,3.43-k*.43,-1.6],.51)
 }
 orb(face,deep,0,0,.19,2.39,1.56,1.91)
 gem(face,jade,0,.43,.08,2.77,1.27,2.07)
 gem(face,0xffea8d,0,.01,1.16,.59,.62,.21,0,0,0,true)
 for(const s of [-1,1]){
  const i=+(s>0),p=a.arms[i],f=a.elbows[i],k=a.knees[i]
  rod(face,reef,[s*.63,.21,.54],[s*1.07,1.11,.92],.38)
  orb(face,deep,s*1.08,1.12,.91,.91,.89,.91)
  orb(face,0xffef8c,s*1.16,1.15,1.11,.62,.62,.59,0,0,0,true)
  orb(face,deep,s*1.22,1.17,1.36,.23,.41,.24)
  spike(a.jaw,bone,[s*.72,0,0],[s*.18,-.32,.98],.48)
  orb(p,deep,0,-.63,0,1.27,2.64,1.42)
  gem(p,jade,.26*s,.03,-.16,1.73,1.74,1.97)
  orb(f,0xc34e24,0,-.91,.04,1.87,2.6,1.93)
  orb(f,sun,s*.13,-1.12,.11,1.99,2.09,2.06)
  for(let j=0;j<3;j++)spike(f,bone,[s*.8,-.6-j*.45,0],[s*1.42,-.64-j*.56,-.29],.43)
  for(const side of [-1,1]){
   const claw=group(f,0,-1.66,side*.44);a.claws.push([claw,side])
   rod(claw,sun,[0,0,0],[0,-1.04,.31*side],1,'cap',.81)
   spike(claw,0xffebac,[0,-.98,.31*side],[0,-1.88,-.17*side],.73)
  }
  orb(a.legs[i],deep,0,-.57,0,1.34,2.16,1.38)
  orb(k,reef,0,-.7,0,1.32,2.05,1.58)
  gem(k,jade,0,-1.33,.34,1.75,.72,2.24)
  for(let j=0;j<2;j++){
   const leg=group(body,s*1.34,-.34,-.58-j*.88);a.fins.push([leg,s,j])
   rod(leg,reef,[0,0,0],[s*1.69,.42,-j*.72],.82,'cap')
   spike(leg,sun,[s*1.69,.42,-j*.72],[s*2.37,-3.29,-.6-j*.8],.74)
   gem(leg,jade,s*1.69,.42,-j*.72,1,1,1)
  }
 }
}
// Storm owl: moon-shaped mask, two articulated banks of feathers and gold talons.
function buildKite(a){
 const b=a.chest,h=a.head,plum=0x381e61,violet=0x8542ca,pearl=0xefe0ff,light=0xff73c8
 a.wings=[];a.jaw=group(h,0,-.32,1.05)
 orb(b,plum,0,0,-.1,3.36,3.78,2.51)
 for(let j=0;j<4;j++)gem(b,j%2?violet:pearl,0,.82-j*.48,.91,3.28-j*.52,1.72,1.14,-.35)
 gem(b,light,0,.51,1.67,.51,.87,.28,0,0,0,true)
 orb(h,plum,0,.34,0,2.96,2.55,2.7)
 spike(h,gold,[0,.23,1.09],[0,-.51,1.94],.69)
 spike(a.jaw,0xff812a,[0,0,.02],[0,.15,.76],.54)
 for(let j=-2;j<=2;j++)spike(b,j%2?violet:plum,[j*.29,-.3,-1],[j*.83,-2.37,-5+.32*abs(j)],1.16,.8)
 for(const s of [-1,1]){
  const i=+(s>0),wing=group(b,1.21*s,1,-.75),tip=group(wing,2.41*s,1.42,-.11)
  a.wings.push([wing,tip,s])
  rod(wing,violet,[0,0,0],[s*2.58,1.49,-.11],1.35,'cap')
  for(let j=0;j<8;j++){
   const x=.34*j,y=.16*j,end=1.28+j*.57
   const o=j<5?wing:tip,u=j<5?0:2.41,v=j<5?0:1.42
   const base=[s*(x-u),y-v,-.13],dest=[s*(end-u),-3.61+j*.84-v,-.97]
   spike(o,[plum,violet,0x6238ab][j%3],base,dest,1.33,.59)
   spike(o,j%2?light:0xaeeaff,[s*((end+x)*.5-u),(-3.61+j*.84+y)*.5-v,-.46],dest,.43,.2,true)
  }
  gem(h,pearl,s*.61,.32,.84,1.62,1.93,1.21,-.12,0,-.48*s)
  orb(h,0x231940,s*.66,.42,1.16,1.09,1.05,.91)
  ball(h,0x72ffff,s*.723,.44,1.44,.71,.72,.56,0,0,0,true)
  gem(h,plum,s*.75,.43,1.69,.17,.63,.14)
  spike(h,pearl,[s*.31,.73,1.12],[s*2.1,2.32,-.03],.9)
  spike(h,light,[s*1,.8,.04],[s*1.36,2.63,-.54],.49,.45,true)
  rod(h,plum,[s*.19,.66,1.52],[s*1.36,1.23,1.09],.29)
  orb(a.arms[i],plum,0,-.56,0,1.14,2.18,1.06)
  gem(a.elbows[i],violet,0,-.68,0,1.12,2.38,1.23)
  orb(a.legs[i],plum,0,-.5,0,1.34,2.21,1.53)
  orb(a.knees[i],0x653899,0,-.72,.02,.94,1.92,.96)
  for(let j=-1;j<=1;j++){
   spike(a.knees[i],gold,[j*.2,-1.19,.18],[j*.46,-1.61,1.31],.5)
   spike(a.elbows[i],pearl,[j*.2,-1.41,0],[j*.36,-2.13,.32],.35)
  }
 }
}
function actor(bad,form=0){
 let root=group(null),waist=group(root),chest=group(waist,0,1.35,0),head=group(chest,0,bad?1.41:1.938,bad?1.12:.02)
 let a={bad,form,root,waist,chest,head,arms:[],elbows:[],legs:[],knees:[],hands:[],tails:[]}
 for(let s of [-1,1]){
  let r=group(chest,(bad?1.86:1.53)*s,.677,0),l=group(waist,(bad?1.087:.684)*s,0,0)
  a.arms.push(r);a.elbows.push(group(r,0,bad?-1.64:-1.36,0));a.legs.push(l);a.knees.push(group(l,0,bad?-1.39:-1.58,0))
 }
 if(!bad)buildRay(a);else [buildBeast,buildTide,buildKite][form](a)
 root.scale.setScalar(bad?1.14:1)
 a.mesh=new Batch(root,bad?stone:enamel)
 return a
}
function pose(a){
 const {root,waist,head,chest,bad}=a,cycle=a.walk,w=a.stride,d=a.move,t=d?a.age/d.len:0,sw=d?d.contact/d.len:.5
 let punch=d&&d.kind==='jab',heavy=d&&['quake','leap','nova'].includes(d.kind),evade=d&&d.kind==='dash'
 let prep=d?fade(t,0,sw*.66)*(1-fade(t,sw*.69,sw)):0
 let strike=d?fade(t,sw*.67,sw)*(1-fade(t,sw+.10,1)):0
 let p=+!!punch*strike,b=+!!heavy*strike,h=+!!heavy*prep,r=(d?.hand||1),fl=clamp(a.flinch*4),fall=a.fall,blink=sin(worldTime*3.64+(bad?2:0))
 let squat=.064*blink-abs(sin(cycle))*.198*w-.96*b-.26*h-.63*(evade?1:0)-.56*fl
 const tilt=fade(fall,.08,1.36)
 root.position.set(a.x,a.y+a.lift,a.z);root.rotation.set(0,a.yaw,0)
 waist.position.set(0,(bad?3.05:3.46)+squat-tilt*(bad?1.16:2.1),0)
 waist.rotation.set(-tilt*1.53,0,0)
 chest.rotation.set((bad?.226:.074)+.114*w+.174*p+1.02*b-.401*h-.378*fl+(evade?.594:0),r*(p*.774-(punch?prep*.637:0))-.15*w*sin(cycle),-.085*blink*fl)
 head.rotation.set(-.5*chest.rotation.x+.036*blink,-chest.rotation.y*.75,.04*blink)
 // Separate silhouettes: straight cross, outside hook, rising finisher.
 const combo=d?.combo||1,hook=punch&&combo===2,upper=punch&&combo===3
 const coil=punch?prep:0,red=bad&&d?.red
 const lunge=(upper?.65:hook?.42:.27)*p-.21*coil
 waist.position.z=lunge
 if(punch){
  waist.position.y+=(upper?.48*p-.71*coil:-.19*coil)
  chest.rotation.y=r*((hook?1.09:.63)*coil-(hook?.96:.54)*p)
  chest.rotation.x+=(upper?.51*coil-.58*p:.11*p)
  chest.rotation.z=r*(upper?-.28*coil+.26*p:hook?.2*coil-.16*p:0)
  head.rotation.y=-chest.rotation.y*.88
  head.rotation.x=-chest.rotation.x*.76
 }
 if(heavy&&bad){
  const launch=red?sin(PI*clamp((t/sw-.42)/.58)):0
  waist.position.y+=1.56*launch-(red?.64:.24)*h
  waist.position.z=.68*b-.45*h
  chest.rotation.x+=red?.67*h-.21*b:-.16*h
  head.rotation.x=-chest.rotation.x*.79
  chest.rotation.y=(red?.55*r:0)*(prep-strike*.65)
 }
 if(d?.kind==='nova'){
  waist.position.y+=.57*b
  chest.rotation.x=.055-.39*h+.36*b
  chest.rotation.y=.26*h
  waist.position.z=.27*b-.28*h
  head.rotation.x=-.6*chest.rotation.x
 }
 if(a.stun>0){
  waist.position.y-=.83;chest.rotation.x=.79;head.rotation.x=.28
  chest.rotation.z=.061*sin(worldTime*7)
 }
 if(a.guarding){
  waist.position.y-=.25;chest.rotation.x=.19;head.rotation.x=-.12
 }
 if(bad)a.jaw.rotation.x=.173+.133*blink+.54*h+.36*fl+.18*p
 for(let i=0;i<2;i++){
  const s=i===0?-1:1,phase=sin(cycle)*s,bend=.213+.278*max(0,-squat)
  let up=a.legs[i],lo=a.knees[i]
  up.rotation.set(-bend-.556*w*phase-.27*b+.36*a.lift/4,-s*.17,s*(.167+.096*b))
  lo.rotation.set(1.51*bend+max(0,-cos(cycle)*s)*.6*w+.31*b,0,-s*.104)
  if(punch){
   up.rotation.x+=s*r*(.18*coil+.24*p)
   up.rotation.z+=.104*s*(coil+p)
   lo.rotation.x+=.35*coil
  }
  const attack=punch&&s===r
  let arm=a.arms[i],front=a.elbows[i],swing=-.06+.45*phase*w+.046*blink
  if(attack)swing+=prep*.786-1.904*p
  else if(punch)swing+=.72*p-.417*prep
  swing-=2.733*h+1.59*b
  arm.rotation.set(swing+.52*fl,attack?-s*p*.06:0,s*(.364+.247*h-.31*b-(attack?.135*p:0)+.69*fl))
  front.rotation.set((bad?-.687:-1.06)*(1-max(attack?p:0,b))-.13*blink-.123*h,-s*.225,0)
 }
 if(punch||heavy){
  for(let i=0;i<2;i++){
   const s=i?1:-1,arm=a.arms[i],el=a.elbows[i]
   if(punch&&s===r){
    arm.rotation.set(-.31+.82*coil-(upper?1.56:1.24)*p,s*(.48*p-.25*coil),s*(.27+.49*coil+(hook?.79:-.19)*p))
    el.rotation.set(-1.18+(upper?.81:.04)*coil+(hook?.28:upper?.38:1.05)*p,-s*(.12+.21*p),-s*(.18+.51*p))
   }else if(punch){
    arm.rotation.set(-.48+.58*p-.31*coil,-s*.24,s*.19)
    el.rotation.set(-1.64+.59*p,-s*.44,-s*.16)
   }else if(red){
    arm.rotation.set(-.24-1.04*h-1.74*b,s*(.38*h-.19*b),s*(.35+1.44*h-.59*b))
    el.rotation.set(-.63+.32*h+.25*b,-s*.28,-s*.33*b)
   }else if(!bad){
    arm.rotation.set(-.16+.69*h-1.6*b,-s*.24,s*(.31+.48*h-.69*b))
    el.rotation.set(-1.12-.24*h+.95*b,-s*.14,-s*.46*h)
   }
  }
 }
 if(a.guarding){
  for(let i=0;i<2;i++){
   const s=i===0?-1:1
   a.arms[i].rotation.set(-.97,-.31*s,-.25*s)
   a.elbows[i].rotation.set(-1.49,-.58*s,-.42*s)
  }
 }
 if(d?.snatch&&!d.hit){
  const reach=fade(t,0,sw)
  chest.rotation.x=.24+.32*reach;waist.position.y-=.43*reach
  a.arms.forEach((arm,i)=>{
   const side=i?1:-1
   arm.rotation.set(-1.05-.44*reach,-side*(.7-.54*reach),side*(.92-.38*reach))
   a.elbows[i].rotation.set(-.61,-side*.25,-side*.49)
  })
 }
 if(a.hoist||a.hurl){
  const u=a.hoist,k=a.hurl
  chest.rotation.x=-.48*u+.93*k;head.rotation.x=-.65*chest.rotation.x
  waist.position.y+=.33*u-.75*k
  waist.rotation.y=-.29*u+.43*k
  for(let j=0;j<2;j++){
   const s=j?1:-1
   a.arms[j].rotation.set(-1.22-1.48*u+1.07*k,-.09*s,s*(.17+.15*k))
   a.elbows[j].rotation.set(-.63+.54*k,-.36*s,-s*.29)
   a.legs[j].rotation.x+=s*(.27*u+.23*k)
  }
 }
 if(a.roll){
  waist.rotation.x=-a.roll
  chest.rotation.x=.29;head.rotation.x=.26
  a.arms.forEach((arm,i)=>{
   const s=i?1:-1
   arm.rotation.set(-.63-.34*s,-s*.41,s*(.91+.41*sin(worldTime*11)))
   a.elbows[i].rotation.x=-.52
   a.legs[i].rotation.x=-.46+.31*s;a.knees[i].rotation.x=1.09-.36*s
  })
 }
 if(a.form===1){
  for(const [o,side] of a.claws)o.rotation.x=-side*(.18+.11*blink+.62*h-.15*b)
  for(const [o,s,j] of a.fins)o.rotation.set(.18*sin(5*worldTime+j),s*.21,s*(.12+.11*w*sin(cycle+PI*j)))
  if(d?.tech==='charge'){
   const load=fade(t,0,sw*.71),lunge=fade(t,sw*.69,sw)*(1-fade(t,sw+.08,1))
   waist.position.y-=.63*load*(1-lunge);chest.rotation.x=.16+.22*lunge
   for(let j=0;j<2;j++){
    a.arms[j].rotation.set(-.61-.87*lunge,0,(j?1:-1)*(.64-.65*lunge))
    a.elbows[j].rotation.set(-.81+.67*lunge,0,0)
   }
  }
 }else if(a.form===2){
  for(const [wing,tip,s] of a.wings){
   const air=clamp(a.lift*.32),flap=sin(worldTime*(air?10:3.5))
   wing.rotation.set(.05, s*(.61+.21*flap-.46*air),s*(.08+.3*flap+.4*air))
   tip.rotation.set(0,s*(.41-.45*air),s*(.16*flap-.36*(1-air)))
  }
  if(d?.tech==='dive'){chest.rotation.x=.14+.53*b;head.rotation.x=-.48*b;waist.rotation.z=.22*sin(t*TAU)}
 }else if(bad){
  a.tails[0].forEach((seg,j)=>{seg.rotation.y=(.122+.069*sin(worldTime*2.43-j*.33))*(j<4?1:-.65);seg.rotation.x=(j===0?-.58+.77*b-.32*h:j<=2?.024:.089)+.034*sin(worldTime*3-j*.42)})
 }else a.tails.forEach((chain,n)=>chain.forEach((seg,j)=>{
  seg.rotation.y=j===0?.44+n*.33:.065*cos(worldTime*4-j*.42);seg.rotation.x=(j===0?-.31+n*.49+.746*b+.25*w:0)+.18*sin(worldTime*5.3-j*.89+n)
 }))
 a.mesh.sync()
}

 // A ribbon swept along the fist bones, with a short life and tapered end.
 const trails=Array.from({length:2},()=>{
  const geo=new T.BufferGeometry(),indices=[]
  for(let i=0;i<8;i++){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2)}
  geo.setIndex(indices);geo.setAttribute('position',new T.BufferAttribute(new Float32Array(54),3))
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
  mesh.frustumCulled=false;sc.add(mesh)
  return {mesh,points:[]}
 })
 function paintTrail(a){
  const m=a.move
  trails.forEach(({mesh,points},i)=>{
   const on=m?.kind==='jab'&&m.hand===(i?1:-1)&&a.age>.06&&a.age<m.contact+.165
   if(!on||points.length&&points.at(-1).t>a.age)points.length=0
   mesh.visible=false;if(!on)return
   const v=V().setFromMatrixPosition(a.hands[i].matrixWorld),pivot=V().setFromMatrixPosition(a.elbows[i].matrixWorld)
   if(!points.length||a.age!==points.at(-1).t)points.push({t:a.age,v,dir:v.clone().sub(pivot).normalize()})
   while(points.length>9||a.age-points[0].t>.138)points.shift()
   if(points.length<2)return
   mesh.visible=true;mesh.material.color.set(m.combo===3?0xffce53:0x7aefff)
   const pos=mesh.geometry.attributes.position
   points.forEach(({v,dir},j)=>{
    let width=(.08+.44*j/points.length)*(m.combo===3?1.36:1)
    for(let side of [-1,1]){
     const p=v.clone().addScaledVector(dir,side*width)
     pos.setXYZ(2*j+(side>0?1:0),p.x,p.y,p.z)
    }
   })
   pos.needsUpdate=true;mesh.geometry.setDrawRange(0,6*(points.length-1))
  })
 }
 const heroes=[actor(false),actor(true),actor(true,1),actor(true,2)]
 for(let lamp of lamps){
  let owner=lamp[0];while(owner.parent)owner=owner.parent
  lamp.push(owner)
 }
 function draw(i,v,t,scale){
  worldTime=t
  let a=heroes[i?1+(v.species||0):0]
  if(i)for(const other of heroes.slice(1))if(other!==a){
   for(const bin of Object.values(other.mesh.bins))bin.m.visible=false
   for(const [,sprite,owner] of lamps)if(owner===other.root)sprite.visible=false
  }
  Object.assign(a,v)
  a.root.scale.setScalar(max(.0001,scale)*(i?1.14:1))
  const mode=a.bad?(a.move?.red&&!a.move.hit?3:a.stun>0?4:0):a.power?5+a.tier:a.tier
  if(a.style!==mode){
   a.style=mode
   for(let bin of Object.values(a.mesh.bins))for(let part of bin){
    part.baseTint??=part.tint.getHex()
    const c=part.baseTint
    part.visible=!part.tier||a.tier>=part.tier
    let tint=c
    if(mode===1)tint=c===blue?0xdbf1ff:c===sea?0x0dbfae:c===white?0xffad2f:c===metal?0x225488:c
    if(mode===2)tint=c===blue?0x8d4aff:c===sea?0x722edd:c===white?0xffcd50:c===aqua?0xffed86:c===metal?0xdcabff:c
    if(mode===3)tint=part.lit?(c===0xffae00?0xfffc92:0xff1128):c===night?0x5b0c26:c===lava?0xe72c32:c
    if(mode===4)tint=part.lit?0xfff4a1:c===night?0x685878:c
    if(mode>=5)tint=part.lit?0xffed72:c===blue?0xda321b:c===sea?0xac1220:c===metal?0x68242b:c===white?0xff9f27:c===aqua?0xffdc66:c
    part.tint.set(tint)
   }
  }
  pose(a)
  if(!i)paintTrail(a)
  for(let bin of Object.values(a.mesh.bins))bin.m.visible=scale>.002
  for(let [node,sprite,owner] of lamps){
   if(owner!==a.root)continue
   sprite.visible=scale>.04;sprite.position.setFromMatrixPosition(node.matrixWorld)
  }
 }
 return draw
}
