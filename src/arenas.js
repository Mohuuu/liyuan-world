// Locations are world-space anchors. Arena meshes only live below realm.root.
const arenas=[
 {spot:3,at:[198,679,.235],name:'田径场',tag:'陨石深坑',hint:'引开怪兽重击，在跑道上留下陨坑。',color:0xa67aff},
 {spot:11,at:[48,-166,1.3],name:'设计教学楼',tag:'崩塌回廊',hint:'朝教学楼投掷或发波，击碎命中楼段。',color:0xff8961},
 {spot:8,at:[-564,66,.22],name:'文山湖',tag:'水上交锋',hint:'闪开砸水重击，用返潮为闪避加速。',color:0x26f4ee},
 {spot:7,at:[-471,298,.73],name:'时光广场',tag:'停摆时刻',hint:'连击或发波命中，消耗刻盘定住怪兽。',color:0xffc962},
 {spot:4,at:[-238,492,1.24],name:'镜城',tag:'霓虹街区',hint:'靠近后投掷，用摇杆或方向键选方向。',color:0x71eeff}
]
const activeArena=()=>Number.isInteger(honors.site)&&arenas[honors.site]?honors.site:4
const nextArena=id=>(id+1)%arenas.length
function nearbyArena(){
 if(state.air||state.aboard)return -1
 return arenas.findIndex(({spot})=>hypot(state.x-spots[spot][1],state.y-spots[spot][2])<22)
}
function arenaChoice(id){
 duel.site=id;duel.changeAt=null;duel.t=0;duel.clock=0;buttons=[]
}
function arenaBreak(q){
 if(q.site!==3||q.beast.move?.red&&!q.beast.move.hit)return
 const events=q.fractures
 if(events.length>=3)return
 events.push({at:q.t,x:q.beast.x,z:q.beast.z})
 if(q.site===3){
  const b=q.beast
  b.stun=max(b.stun,.85);b.move=null;q.wait=max(q.wait,1.09);b.stride=0
 }
}
function arenaGateUI(q){
 const site=arenas[q.site],w=portrait?W-48:min(655,W-300),x=portrait?24:32,y=portrait?111:29
 portalBtn('return',suspended?.page==='home'?'返回首页':'返回校园',W-188,30,154,60)
 if(portrait)txt('镜像地点',32,60,27,paper,850,'left',serif,5)
 box(x,y,w,141,20,midnight)
 const step=(w-24)/arenas.length
 arenas.forEach((a,i)=>{
  const l=x+14+step*i,on=i===q.site
  box(l,y+14,step-5,58,14,on?tint(a.color):hover==='arena'+i?'#4c5380':'#313e60')
  txt(a.name,l+(step-5)/2,y+43,min(22,(step-13)/a.name.length),on?'#101633':paper,810,'center')
  hit('arena'+i,l,y+14,step-5,58)
 })
 txt(site.tag,x+20,y+105,20,tint(site.color),840)
 txt(site.hint,x+126,y+105,min(20,(w-141)/site.hint.length),paper,620)
}
function arenaNotice(q){
 const a=arenas[q.site],z=q.fractures.at(-1)
 let text=a.name
 if(q.site===4)text='镜城  ·  '+q.fractures.length+' / '+cityLots.length
 else if(z&&q.t-z.at<1.4)text=(q.site===1?'回廊崩塌':'时间凝滞')+'  '+q.fractures.length+'/3'
 else if(q.site===2&&q.t-q.dodgeAt<1.1)text='返潮  ·  闪避加速'
 else if(q.site===1||q.site===3)text+='  '+q.fractures.length+'/3'
 if(W<880&&(q.t<2.6||q.beast.move&&!q.beast.move.hit||q.beast.stun>0||text.length>8||q.t-q.redHit<1))return
 const w=32+text.length*20
 box(28,120,w,42,15,midnight);txt(text,28+w/2,141,18,tint(a.color),820,'center')
}
function traceGate(){
 const id=activeArena(),a=arenas[id],s=spots[a.spot]
 if(!realm.echo){
  // Shared geometry, with an independent world transform and no gameplay collisions.
  const g=realm.echo=realm.gate.clone()
  scene.add(g);g.rotation.x=PI/2
 }
 const g=realm.echo
 g.visible=state.page==='play'&&hypot(state.x-s[1],state.y-s[2])<280
 if(!g.visible)return
 const angle=atan2(s[3]-s[1],s[4]-s[2])+(id===2?-.39:-.257)
 g.position.set(s[1]+sin(angle)*15,s[2]+cos(angle)*15,3.8+sin(elapsed)*.37)
 g.rotation.set(PI/2,0,atan2(cam.position.x-g.position.x,g.position.y-cam.position.y),'ZXY')
 g.scale.setScalar(.345+.014*sin(elapsed*1.65))
 g.children.slice(0,4).forEach((o,i)=>o.rotation.z=elapsed*(i%2?-.57:.68)+i)
 realm.voidFace.material.uniforms.u.value=elapsed
}
function arenaMaterials(parent){
 const ring=(p,r,w,c,o=1)=>{
  let m=new T.Mesh(new T.RingGeometry(r-w,r,96),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity:o,depthWrite:false}))
  p.add(m);return m
 }
 // Draw the three wings as instanced slabs. After impact each floor has its own trajectory.
 const school=group(parent),dial=group(parent),pond=group(parent)
 const blocks=[],blocksMat=new T.MeshStandardMaterial({roughness:.66,metalness:.16})
 const sign=badge(school,'设 计 教 学 楼   /   0 1', '#113443','#fff6d7',0,12.36,-10.33,7.9,1.13)
 sign.rotation.x=0
 function block(i,j,c,x,y,z,w,h,d){
  blocks.push({i,j,x,y,z,w,h,d,c})
 }
 const wings=[[0,-12.75,9.1,8],[-10.05,-12.2,10.6,10],[10.05,-12.2,10.6,10]]
 for(let i=0;i<3;i++){
  const [cx,cz,w,n]=wings[i]
  for(let j=0;j<n;j++){
   const y=.82+j*1.46
   const place=(c,x,dy,z,a,b,d)=>block(i,j,c,cx+x,y+dy,cz+z,a,b,d)
   place(0x576680,0,0,0,w-.23,1.43,4.08)
   place(0xd7c2ad,0,-.63,0,w,.19,4.49)
   place(0xebe9cf,0,.58,0,w,.22,4.55)
   place(0x3f668a,0,0,2.07,w-.45,1.02,.15)
   for(let k=0;k<8;k++){
    const x=w*((k+.5)/8-.5)
    place((k+2*j+i)%7<2?0xffd37b:(k+j)%3?0x223c65:0x507b9e,x,0,2.16,w/8-.095,.87,.062)
    place(0xe8d1b3,x-w/16,.01,2.2,.062,1.23,.16)
   }
   for(let k of [-1,1])place(0xca7353,k*(w*.5-.27),0,2.19,.38,1.44,.52)
   if(j===n-1){
    place(0xffba71,0,.76,0,w+.04,.12,4.69)
    place(0xe8dbc4,0,.97,0,w+.05,.24,4.5)
    place(0x53667c,1.13,1.46,-.11,w*.24,.79,1.58)
   }
  }
 }
 const stack=new T.InstancedMesh(new T.BoxGeometry(),blocksMat,blocks.length)
 stack.frustumCulled=false;stack.instanceMatrix.setUsage(T.DynamicDrawUsage)
 blocks.forEach(({c},i)=>stack.setColorAt(i,new T.Color(c)))
 school.add(stack)
 const dialParts=[]
 for(let i=0;i<3;i++){
  const clock=group(dial,[0,-10,10][i],i?7.5:10,-13)
  clock.scale.setScalar(i?.62:1)
  const face=ring(clock,6.3,6.28,0x162345,.85)
  ring(clock,6.3,.17,0xffbc58);ring(clock,5.45,.06,0xf6c45e)
  const ticks=[]
  for(let j=0;j<24;j++){
   const p=group(clock)
   const tick=cub(p,j%2?0xffbd45:0xfff6c4,0,4.92,.12,j%2?.09:.24,j%2?.4:.9,.1)
   ticks.push(p)
  }
  const hands=[group(clock),group(clock)]
  cub(hands[0],0xfff9bb,0,2,.19,.16,4,.09)
  cub(hands[1],0xffbb44,0,1.41,.29,.32,2.86,.12)
  oval(clock,0xff9822,0,0,.37,.47,.47,.24)
  dialParts.push({clock,ticks,hands,face})
 }
 const water=new T.Mesh(new T.PlaneGeometry(76,82,106,112).rotateX(-PI/2),new T.ShaderMaterial({
  uniforms:{u:{value:0},strike:{value:new T.Vector3(0,0,8)}},
  vertexShader:`uniform float u;uniform vec3 strike;varying vec3 v;
  void main(){v=position;float d=distance(v.xz,strike.xy);float a=strike.z;
   v.y=.055*sin(v.x*2.+u*1.7)+.076*cos(v.z*1.85-u)+.63*exp(-pow(abs(d-7.*a),2.3))*max(0.,1.-a*.46);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
  fragmentShader:`varying vec3 v;uniform float u;
  void main(){vec2 p=v.xz;
   float a=sin(p.x*4.+sin(u+p.y*3.))+sin(p.y*14.-u*2.+sin(p.x*2.))+cos(p.x*5.+p.y*10.-u);
   float d=min(11.8-abs(p.x),16.9-abs(p.y));
   vec3 c=mix(vec3(.035,.19,.38),vec3(.02,.59,.69),.53+.22*sin(p.x*.43+p.y*.71+u)+.19*v.y);
   c+=vec3(.02,.22,.23)*smoothstep(-.3,.1,d)+vec3(.49,.61,.65)*smoothstep(2.25,2.88,a);
   c+=vec3(.33,.72,.7)*smoothstep(.14,.41,v.y)+vec3(.41,.82,.77)*(1.-smoothstep(.05,.15,abs(d-.4)));
   gl_FragColor=vec4(c,1.);}`
 }))
 water.position.y=1.035;pond.add(water)
 const wakes=[0,1,2].map(()=>{const o=ring(pond,1,.039,0xa8ffff,.72);o.rotation.x=-PI/2;return o})
 for(let i=0;i<15;i++){
  const o=group(pond,(i%2?1:-1)*(13+i%6),1.21,(i*7)%30-15)
  oval(o,0x209d8f,0,0,0,1.7,.083,1.36)
  if(i%3===0)for(let j=0;j<7;j++){
   const a=j*TAU/7
   oval(o,j%2?0xffbcd9:0xff729a,.48*sin(a),.26,.48*cos(a),.23,.64,.27).rotation.z=-sin(a)*.6
  }
 }
 const streak=new T.Mesh(new T.CylinderGeometry(.18,.075,1,9).rotateX(PI/2),new T.MeshBasicMaterial({color:0xffeb94}))
 parent.add(streak)
 return {school,stack,blocks,sign,dial,dialParts,pond,water,wakes,streak}
}
const arenaTemp=new T.Object3D()
function stageArchitecture(m,q,t,scale){
 const site=q.site||0
 if(!site&&!m.places)return
 const o=m.places??=arenaMaterials(m.root),{school,dial,pond,streak}=o
 school.visible=site===1;pond.visible=site===2;dial.visible=site===3;streak.visible=false
 const fractures=q.fractures||[]
 if(school.visible){
  const {stack,blocks,sign}=o
  sign.visible=!fractures.some(e=>e.id===0)
  if(o.cache!==fractures||o.cachedCount!==fractures.length||o.busy){
   o.cachedCount=fractures.length
   o.cache=fractures;o.busy=fractures.length>0&&q.t-fractures.at(-1).at<2.4
   blocks.forEach(({i,j,x,y,z,w,h,d},k)=>{
    const hit=fractures.find(e=>e.id===i)
    const age=hit?q.t-hit.at:0,v=clamp(age-.13-.035*j,0,1.68)
    const seed=k*31.793,drop=min(y-.26-.16*(k%4),9.1*v*v)
    const dir=i===1?-1:1,tip=v*(.32+.14*cos(j*3))
    arenaTemp.position.set(x+dir*tip*j*.52+v*sin(seed)*1.72,max(.35,y-drop+sin(v*PI)*.31),z+v*(sin(seed*7)*1.28+1.44))
    arenaTemp.rotation.set(tip*1.4+v*sin(seed*3.1)*.38,v*cos(seed)*.67,tip*dir+v*cos(seed*6)*.78)
    arenaTemp.scale.set(w,h,d).multiplyScalar(1-clamp(v-1)*.67)
    arenaTemp.updateMatrix();stack.setMatrixAt(k,arenaTemp.matrix)
   })
   stack.instanceMatrix.needsUpdate=true
  }
 }
 if(dial.visible)o.dialParts.forEach(({clock,ticks,hands},i)=>{
  const v=fractures[i]?clamp((q.t-fractures[i].at-.14)/1.15):0
  clock.visible=v<1;clock.scale.setScalar((i?.62:1)*(1-v*v))
  hands[0].rotation.z=-t*1.26-v*8;hands[1].rotation.z=-t*.26
  ticks.forEach((p,j)=>{p.rotation.z=j*TAU/24+v*j*.02;p.children[0].position.y=4.92+v*(3+j%5)})
 })
 if(dial.visible){
  const e=fractures.at(-1)
  if(e&&q.t-e.at<.34){
   const k=fractures.length-1,a=V(e.x,4.65,e.z),b=V([0,-10,10][k],site===1?7:9,-11)
   streak.visible=true;spanMesh(streak,a,a.clone().lerp(b,clamp((q.t-e.at)/.15)),1)
  }
 }
 if(pond.visible){
  const p=q.pits.at(-1),u=o.water.material.uniforms
  u.u.value=t;u.strike.value.set(p?.x||0,p?.z||0,p?q.t-p.time:8)
  o.water.position.y=1.035*scale
  o.wakes.forEach((w,i)=>{
   const who=i?q.beast:q.hero,age=i===2?q.t-q.pulseAt:0
   w.visible=i<2||age<1.3
   w.position.set(who.x,1.16*scale+.064,who.z)
   w.scale.setScalar(i<2?1.6+sin(6*t+i)*.22:age*8)
   w.material.opacity=i<2?.6:clamp(1-age*.75)
  })
 }
}
// Cut a temporary opening through the static campus meshes without touching the export.
// Instance centres are used for vegetation to keep individual tree crowns intact.
const mirrorCut={value:V()}
function arenaMask(shader,trees=false){
 shader.uniforms.mirrorCut=mirrorCut
 shader.vertexShader='varying vec3 mirrorPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\nmirrorPosition='+(trees?'instanceMatrix[3].xyz':'position')+';')
 shader.fragmentShader='varying vec3 mirrorPosition;uniform vec3 mirrorCut;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  if(mirrorCut.z>0.5){
   vec2 d=mirrorPosition.xy-mirrorCut.xy;
   if(abs(d.x)<59.0&&d.y<60.0&&d.y> -162.0&&mirrorPosition.z>${trees?'-20.0':'.32'})discard;
  }`)
}
