// Each mirror has its own anchor. Roaming uses the untouched campus data.
const centre=V(198,679,.235),unit=3.11
const worldAt=(x,h,z)=>V(centre.x+unit*x,centre.y-unit*z,centre.z+unit*h)
function mirrorView(a,b,fov,pan=0){view(worldAt(...a),worldAt(...b),fov,pan)}
let realm,duel,realmPower=0,realmTick=0,suspended
function initRift(){
 const root=group(scene,...centre.toArray());root.rotation.x=PI/2;root.scale.setScalar(unit);root.visible=false
 const rig=makeGiants(root)
 const sky=new T.Mesh(new T.SphereGeometry(3100,36,22),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,transparent:true,uniforms:{u:{value:0},amp:{value:0}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float u;uniform float amp;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(hash(i),hash(i+vec2(1,0)),q.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),q.x),q.y);}
  void main(){
   vec3 d=normalize(v);
   float h=max(.0,d.z);vec2 p=d.xy/(h+.31);
   float f=noise(3.*p+u*.035)*.49+noise(8.*p+u*.06)*.32+noise(16.*p)*.19;
   vec3 c=mix(vec3(.92,.38,.53),vec3(.24,.14,.55),smoothstep(-.01,.4,h));
   c=mix(c,vec3(.017,.027,.17),smoothstep(.2,.81,h));
   c+=vec3(.36,.13,.46)*smoothstep(.36,.77,f);
   vec2 cell=p*110.;c+=smoothstep(.982,1.,hash(floor(cell)))*(1.-smoothstep(.0,.14,length(fract(cell)-.5)))*.85;
   float x=d.x-.26*h+.09;
   float r=x+.24*(noise(vec2(h*11.,2.1))-.5)+.08*(noise(vec2(h*36.,4.3))-.5)+.02*(noise(vec2(h*117.,5.))-.5);
   float b=abs(r-.47+.97*h-.047*noise(vec2(h*59.,8.1)));
   float line=min(abs(r),b+.04*smoothstep(.43,.52,h)+.045*(1.-smoothstep(.15,.3,h)));
   float e=smoothstep(.015,.27,h)*(1.-smoothstep(.78,.97,h))*smoothstep(.0,.27,d.y);
   c+=vec3(.18,.86,1.)*e*(.004/(.0016+line)+.63*exp(-line*24.))*(.92+.08*sin(4.*u));
   gl_FragColor=vec4(c,amp);
  }`}))
 sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky)
 const rim=new T.DirectionalLight(0xa6a0ff,1.76);rim.position.set(85,220,144);scene.add(rim)
 const platform=group(root)
 const geo=new T.PlaneGeometry(23.6,33.8,118,169);geo.rotateX(-PI/2)
 const colors=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3);geo.setAttribute('color',colors)
 const field=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:.15,flatShading:true}))
 field.material.userData.city={value:0}
 field.material.onBeforeCompile=sh=>{
  sh.uniforms.isCity=field.material.userData.city
  sh.vertexShader='varying vec3 localField;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalField=position;')
  sh.fragmentShader='uniform float isCity;varying vec3 localField;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 st=localField.xz;
   vec2 delta=abs(fract(st*.5+.5)-.5)/fwidth(st*.5);
   float grid=1.-min(1.,min(delta.x,delta.y));
   float band=min(11.8-abs(st.x),16.9-abs(st.y));
   float circle=abs(length(st)-3.47);
   float border=1.-smoothstep(.0,.12,min(abs(band-.48),min(circle,abs(st.y))));
   diffuseColor.rgb+=vec3(.056,.17,.34)*grid+vec3(.24,.61,.82)*border;
   if(isCity>.5){
    float lane=min(abs(st.x),abs(st.y));
    diffuseColor.rgb=mix(vec3(.055,.067,.104),vec3(.15,.17,.24),smoothstep(5.9,6.,lane));
    if(abs(lane-5.58)<.075)diffuseColor.rgb=vec3(.67,.74,.8);
    if(abs(lane-.14)<.06&&length(st)>6.2)diffuseColor.rgb=vec3(.93,.49,.065);
    if(lane<5.4&&abs(max(abs(st.x),abs(st.y))-6.9)<.83&&fract(lane*1.13)<.57)diffuseColor.rgb=vec3(.75,.74,.78);
   }
   if(localField.y<1.10){
    float fiss=abs(sin((st.x+sin(st.y*3.))*12.+st.y*7.7));
    diffuseColor.rgb=mix(vec3(.041,.018,.073),vec3(1.,.25,.07),pow(fiss,22.)*.95);
   }
  `)
 }
 field.receiveShadow=true;platform.add(field)
 const base=new T.Mesh(new T.BoxGeometry(23.56,.13,33.76),new T.MeshStandardMaterial({color:0x251d50}));base.position.y=.085;platform.add(base)
 function halo(parent,r,w,c,flat=true,opacity=1){
  let m=new T.Mesh(new T.RingGeometry(r-w,r,96),new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity,depthWrite:false}))
  if(flat)m.rotation.x=-PI/2
  parent.add(m);return m
 }
 const cool=0x65fff6,iris=0xab80ff
 const gate=group(root,0,13.45,-25.6)
 const rings=[]
 for(let i=0;i<4;i++){
  let g=group(gate);rings.push(g)
  for(let j=0;j<9;j++){
   let r=6+i*.68
   let m=new T.Mesh(new T.RingGeometry(r,r+(i%2?.149:.039),26,1,j*TAU/9,(.35+.117*(j%3))),new T.MeshBasicMaterial({color:[cool,iris,0xffdb88,0xe1eaff][i],side:T.DoubleSide}))
   g.add(m)
  }
 }
 const voidFace=new T.Mesh(new T.CircleGeometry(6.1,80),new T.ShaderMaterial({
  uniforms:{u:{value:0}},side:T.DoubleSide,transparent:true,
  vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float u;void main(){float r=length(v),a=atan(v.y,v.x);float z=sin(a*5.+u*1.6+18.*r)+.6*sin(a*7.-u*1.7+24.*r);vec3 c=mix(vec3(.018,.013,.09),vec3(.42,.14,.93),smoothstep(.42,1.,r+z*.11));c+=vec3(.37,.9,1.)*pow(r,22.);gl_FragColor=vec4(c,.97);}`}))
 gate.add(voidFace)
 const glints=new T.BufferGeometry(),pts=[]
 for(let j=0;j<850;j++)pts.push((rand()-.5)*62,rand()*31,(rand()-.5)*58)
 glints.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const stars=new T.Points(glints,new T.PointsMaterial({color:0xb9ffff,size:.055,transparent:true,opacity:.82}));root.add(stars)
 const debris=[]
 for(let i=0;i<38;i++){
  let m=solid(root,'box',i%3?0x51417e:0x9585e1,0,0,0);debris.push(m)
 }
 const warning=group(root),zone=halo(warning,1,.033,0xff5028),fill=halo(warning,1,1,0xff3a24,true,.21),charge=halo(warning,1,.014,0xffdb89)
 const rocks=[]
 for(let j=0;j<30;j++){
  let m=new T.Mesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:[0x304663,0x7977a2,0xf35c31][j%3],flatShading:true}))
  root.add(m);rocks.push(m)
 }
 const sparks=[],waves=[]
 for(let i=0;i<84;i++){
  let m=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial());root.add(m);sparks.push(m)
 }
 for(let j=0;j<6;j++)waves.push(halo(root,1,.037,cool))
 const ascend=group(root)
 for(let k=0;k<5;k++)halo(ascend,1,.034,k%2?cool:0xffdc7a)
 const beam=new T.Mesh(new T.CylinderGeometry(1.3,1,21,32,1,true),new T.MeshBasicMaterial({color:cool,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
 beam.position.y=10;ascend.add(beam)
 realm={extras:makeGear(root),root,rocks,rig,sky,rim,platform,field,colors,gate,stars,rings,voidFace,debris,warning,charge,fill,sparks,waves,ascend,beam}
}
function realmLight(power){
 const {sky,rim}=realm
 sky.visible=rim.visible=power>0
 if(power>0){
  sky.position.copy(cam.position);sky.material.uniforms.u.value=realm.time;sky.material.uniforms.amp.value=power
 }
 skyLight.color.set(0xe4f3ff).lerp(new T.Color(0xa7bbff),power)
 skyLight.groundColor.set(0xe6dcd3).lerp(new T.Color(0x806ab0),power)
 skyLight.intensity=1.89-power*.57;sun.color.set(0xffefdb).lerp(new T.Color(0xffb9a2),power)
 scene.fog.color.set(0xd4ebf1).lerp(new T.Color(0x8865ac),power)
 rim.intensity=power*1.76
}
function level(q,x,z){
 if(q.site===2)return 1.12
 let h=1.12
 for(let p of q.pits){
  const d=hypot(x-p.x,z-p.z)/p.r
  if(d<1)h=min(h,.18+.94*ease(d))
 }
 return h
}
function sculpt(q){
 const {field,colors}=realm,g=field.geometry,v=g.attributes.position
 const cl=new T.Color()
 for(let j=0;j<v.count;j++){
  let x=v.getX(j),z=v.getZ(j),h=level(q,x,z)
  v.setY(j,h)
  const border=min(11.8-abs(x),16.9-abs(z))
  cl.set(border<.2?arenas[q.site||0].color:q.site===1?0x573746:q.site===3?0x42335b:0x34365a)
  colors.setXYZ(j,cl.r,cl.g,cl.b)
 }
 colors.needsUpdate=v.needsUpdate=true;g.computeVertexNormals()
 realm.pitRef=q.pits;realm.count=q.pits.length
}
function fighter(bad){
 return {bad,hoist:0,hurl:0,roll:0,power:false,x:bad?4.9:-4.9,z:bad?-1:1,y:1.12,yaw:bad?-1.36:1.78,walk:0,stride:0,age:0,lift:0,flinch:0,fall:0,hp:bad?140:100,move:null,hand:1}
}
function encounter(phase='gate',wave=1,practice=false,site=0){
 return fitGear({...combatKit(),practiceRival:1,phase,site,fractures:[],clock:0,t:0,hero:fighter(false),beast:fighter(true),pits:[],fx:[],cool:0,combo:0,last:-5,wait:1,inv:0,queued:0,blows:0,dodges:0,dodgeAt:-8,shake:0,paused:false},wave,practice)
}
function openRift(){
 const near=state.page==='home'?-1:nearbyArena(),site=near<0?activeArena():near
 suspended={...state,show:showUI,msg,until,framed:lakeFrame}
 state.page='rift';resetInput();duel=encounter('gate',honors.best+1,false,site)
}
function backToCampus(){
 const {show,msg:old,until:expiry,framed,...s}=suspended
 checkpoint()
 resetInput();Object.assign(state,s);lakeFrame=framed;showUI=show;msg=old;until=expiry
 suspended=null;duel=null;realm.pitRef=null;realm.root.visible=false;realmPower=0
 realmLight(0);ren.shadowMap.needsUpdate=true
}
function changePhase(q,p){q.phase=p;q.t=0;q.paused=false;buttons=[]}
function realmAction(k){
 let q=duel
 if(k==='withdraw'&&q.phase==='end'){changePhase(q,'close');fishTone([784,659,523]);return}
 if(k==='return'){backToCampus();return}
 if(q.lesson){
  if(k==='lessonBack'||k==='toRanked'){
   resetInput();duel=encounter('gate',honors.best+1,false,q.site)
   duel.mode=k==='toRanked'?'ranked':'train'
   return
  }
  if(q.lesson!=='parry'){
   if(q.result)return
   if(q.counterAt){
    if(k==='jab'&&!q.gear)q.queued=1.8
    if(k==='pulse'&&q.gear)castPulse(q,true)
   }else if(k==='dash'&&q.beast.move&&!q.cool){
    dashHero(q,-PI*.48);riftSound.sound('dash')
   }
   return
  }
  if(k==='guard'){
   if(!q.result)guardDown(q)
   else if(q.result==='未格挡'&&q.t-q.impactAt<.5)q.result='按晚了'
  }
  return
 }
 if(k==='pause'&&q.phase==='fight'){
  guardUp(q,true);q.queued=0;q.paused=!q.paused;pressed={};joy={x:0,y:0};touch={};return}
 if(q.paused)return
 if(q.phase==='gate'){
  if(['train','ranked','modes'].includes(k)){q.mode=k==='modes'?'':k;buttons=[];return}
  if(k==='parryLesson'||k==='basicLesson'||k==='waveLesson'||k==='enter'&&q.mode==='train'){
   startLesson(q.site,0,0,k==='parryLesson'?'parry':k==='waveLesson'?'wave':'basic')
   return
  }
  if(/^rival[012]$/.test(k)){q.practiceRival=Number(k.at(-1));return}
  if(/^charm[124]$/.test(k)){equip(q,Number(k.slice(-1)));return}
  if(/^arena[0-4]$/.test(k)){arenaChoice(Number(k.slice(-1)));return}
  if(k==='pro'||k==='red'||k==='basic'){startWave(k==='basic'?1:k==='pro'?2:3,true);return}
  if(k==='first'){startWave(1,false);return}
 }
 if(q.phase==='end'){
  if(k==='lobby'){resetInput();duel=encounter('gate',honors.best+1,false,q.win&&!q.practice?nextArena(q.site):q.site);return}
  if(k==='enter'||k==='again'){
   startWave(q.wave+Number(q.win&&!q.practice),q.practice,q.win&&!q.practice?nextArena(q.site):q.site);return
  }
 }
 if(k==='enter'){
  if(q.phase==='gate'){q.beast.species=(q.wave-1)%3;changePhase(q,'rise');riftSound.unlock();riftSound.sound("charge");return}
  if(q.phase==='rise'){changePhase(q,'fight');return}
 }
 if(q.phase!=='fight'||q.toss)return
 if(k==='throw'){beginToss(q,false,...realmInput(),true);return}
 if(k==='power'){ignite(q,true);return}
 if(k==='guard')guardDown(q)
 if(k==='pulse')castPulse(q,true,...realmInput())
 if(k==='jab')q.queued=q.hero.move ? .28 : .88
 if(k==='dash'&&q.cool<=0){
  let h=q.hero,b=q.beast
  const [dx,dz]=realmInput(),d=hypot(dx,dz)
  let a=d>.08?atan2(dx,dz):atan2(h.x-b.x,h.z-b.z)
  if(!d&&(abs(h.x+sin(a)*5)>10||abs(h.z+cos(a)*5)>14))a+=PI*.5
  dashHero(q,a);riftSound.sound("dash")
 }
}
function dashHero(q,a){
 if(q.toss)return
 let h=q.hero
 guardUp(q,true);q.queued=0
 h.move={kind:'dash',len:.34,contact:.15,a};h.age=0;q.inv=1.02;q.cool=1.32
}
function realmInput(){
 let x=joy.x+Number(!!(pressed.KeyD||pressed.ArrowRight))-Number(!!(pressed.KeyA||pressed.ArrowLeft))
 let z=joy.y+Number(!!(pressed.KeyS||pressed.ArrowDown))-Number(!!(pressed.KeyW||pressed.ArrowUp))
 let n=max(1,hypot(x,z));return [x/n,z/n]
}
function burst(q,x,y,z,c,size=1){
 q.fx.push({x,y,z,c,size,time:q.t});if(q.fx.length>6)q.fx.shift()
 q.shake=.145*size
}
function startMove(a,kind,len,contact){
 a.move={kind,len,contact,hand:a.hand};a.hand*=-1;a.age=0
}
function moveBody(a,x,z,dt){
 a.x=clamp(a.x+x*dt,-10.2,10.2);a.z=clamp(a.z+z*dt,-15,15)
 let v=hypot(x,z);a.walk+=v*dt*1.41;a.stride=lerp(a.stride,clamp(v/4),clamp(dt*13))
}
function duelTick(q,dt,dx,dz,fire,sound=false){
 let h=q.hero,b=q.beast
 q.t+=dt;q.cool=max(0,q.cool-dt);q.inv=max(0,q.inv-dt);q.wait-=dt;q.shake=max(0,q.shake-dt)
 q.queued=max(0,q.queued-dt)
 b.stun=max(0,b.stun-dt)
 q.powerCD=max(0,q.powerCD-dt)
 h.guarding=q.gear>0&&q.inv<=0&&(q.held||q.t<=q.holdUntil+1e-8)
 if(h.guarding){fire=false;q.queued=0;dx*=.32;dz*=.32}
 q.throwCD=max(0,q.throwCD-dt)
 travelWave(q,sound)
 if(q.toss){
  throwStep(q,dt,sound)
  if(!h.hp||!b.hp)finishDuel(q,sound)
  return
 }
 for(let a of [h,b]){
  a.flinch=max(0,a.flinch-dt)
  if(a.move&&(a.age+=dt)>=a.move.len)a.move=null
 }
 let d=max(.01,hypot(b.x-h.x,b.z-h.z)),x=(b.x-h.x)/d,z=(b.z-h.z)/d
 h.yaw=h.move?.direction??(h.move?.kind==='nova'&&q.cast?atan2(q.cast.dx,q.cast.dz):atan2(x,z))
 if(!b.move)b.yaw=atan2(-x,-z)
 if(h.move?.kind==='dash')moveBody(h,17*sin(h.move.a),17*cos(h.move.a),dt)
 else if(!h.move){
  if(fire||q.queued>0){
   const mag=hypot(dx,dz)
   const aimed=mag>.28&&firstWall(q,h.x,h.z,dx/mag,dz/mag,3.87,.48,h.y+4.1)
   if(aimed&&((dx*x+dz*z)/mag<.72||d>4.58)){
    startMove(h,'jab',.49,.24);h.move.combo=1;h.move.direction=atan2(dx,dz);q.queued=0
    h.yaw=h.move.direction;dx=dz=0
    if(sound)riftSound.sound('swing',.33)
   }else if(d>4.25&&mag<.1){dx=x;dz=z}
   else if(d<=4.58){
    q.queued=0
    const num=q.t-q.last<1.12?q.combo%3+1:1
    startMove(h,'jab',num===3?.595:num===2?.46:.435,num===3?.31:num===2?.222:.176)
    h.move.combo=num
    if(sound)riftSound.sound('swing',num===3?.44:.22)
   }
  }
  moveBody(h,dx*6.82,dz*6.82,dt)
 }else moveBody(h,0,0,dt)
 if(b.stun>0)moveBody(b,0,0,dt)
 else if(!b.move&&d>(signature(q)?12.8:4.05))moveBody(b,-x*q.chase,-z*q.chase,dt)
 else{
  moveBody(b,0,0,dt)
  if(!b.move&&q.wait<=0){
   const red=q.wave>=3&&(q.swings%3===0||(q.wave>=5&&q.swings%3===2))
   const snatch=!q.cinematic&&!red&&q.swings%3===1
   windup(q,red,snatch,sound)
  }
 }
 if(!b.move)b.lift=0
 else if(!b.move.hit&&['charge','dive'].includes(b.move.tech))specialMotion(q,sound)
 if(h.move?.kind==='jab'&&h.age>=h.move.contact&&!h.move.hit){
  h.move.hit=true
  const wall=firstWall(q,h.x,h.z,sin(h.yaw),cos(h.yaw),3.87,.48,h.y+4.1)
  if(h.move.direction!==undefined||wall&&wall.dist<=d-1.24)smash(q,wall,'fist',sound)
  else if(d<5.36&&b.lift<2.6){
   q.combo=h.move.combo;q.last=q.t;q.blows++
   if(q.combo===3&&q.site===3)arenaBreak(q)
   let harm=boosted(q,(q.combo===3?14:8)+q.gear*2)
   b.hp=max(0,b.hp-harm);b.flinch=q.combo===3?.275:.158
   q.stop=q.combo===3?.084:.031;q.impact={at:q.t,harm,n:q.combo}
   if(sound&&q.combo===3)riftSound.sound('quake',.36)
   if(!b.stun&&!b.move?.tech){
    const k=q.combo===3?(h.power?2.5:1.56):.23
    const hit=firstWall(q,b.x,b.z,x,z,k,1.45)
    if(hit&&q.combo===3)smash(q,hit,'knockback',sound)
    b.x+=x*k;b.z+=z*k
   }
   burst(q,b.x-x*1.5,q.combo===3?5.9:4.91,b.z-z*1.5,q.combo===3?0xffb02d:0x64fff8,q.combo===3?1.45:1)
   if(sound)riftSound.sound("punch",q.combo===3?.88:.57)
  }
 }
 if(b.move&&!b.move.tech&&(b.move.red||b.move.snatch)&&!b.move.hit){
  q.target={x:h.x,z:h.z};b.yaw=atan2(-x,-z)
 }
 if(b.move&&b.age>=b.move.contact&&!b.move.hit&&b.hp>0){
  if(b.move.snatch){
   b.move.hit=true
   if(q.inv>0)didDodge(q,false,sound)
   else if(hypot(h.x-b.x,h.z-b.z)<5.62){beginToss(q,true,0,0,sound);return}
  }else{const m=b.move;resolveStrike(q,sound);afterDive(q,m,sound)}
 }
 d=hypot(b.x-h.x,b.z-h.z)
 if(d<3.42&&b.lift<2){let gap=(3.42-d)/2;h.x-=gap*x;h.z-=gap*z;b.x+=gap*x;b.z+=gap*z}
 for(let a of [h,b]){
  a.x=clamp(a.x,-10.24,10.24);a.z=clamp(a.z,q.site===1?-8.2:q.site===3?-10:-15,15)
  avoidWalls(q,a)
  a.y=lerp(a.y,level(q,a.x,a.z),clamp(11*dt))
 }
 lowHealth(q)
 if(!b.hp||!h.hp)finishDuel(q,sound)
}
function finishDuel(q,sound){
 const h=q.hero,b=q.beast
 if(!b.hp||!h.hp){
  for(const a of [h,b])a.roll=a.lift=a.hoist=a.hurl=0
  q.toss=null;guardUp(q,true);b.stun=0;q.title=awardName(q);q.win=!b.hp;h.move=b.move=null;q.duration=q.t;q.phase='finish';q.inv=0;q.endTime=0
  if(sound)riftSound.sound(q.win?'win':'loss')
 }
}
function finishTick(q,dt){
 q.t+=dt;q.endTime+=dt
 travelWave(q,false)
 let fallen=q.win?q.beast:q.hero
 fallen.fall=min(1.5,q.endTime)
 q.shake=max(0,q.shake-dt)
 if(q.endTime>1.82)q.phase='end'
}
function startLesson(site,tries=0,wins=0,lesson='parry'){
 resetInput()
 const wave=lesson==='parry'?2:lesson==='wave'?3:1
 duel=Object.assign(encounter('fight',wave,true,site),{lesson,tries,wins,wait:.84,charms:0})
 if(wave===2)duel.beast.species=1
 else{
  duel.hero.x=-2;duel.beast.x=2
  duel.hero.z=duel.beast.z=0
 }
}
function lessonTick(q,dt){
 const steps=Math.ceil(dt*90)
 for(let i=0;i<steps;i++){
  duelTick(q,dt/steps,0,0,false,true)
  if(q.lesson!=='parry'){
   if(!q.result){
    if(!q.counterAt&&q.beast.move?.hit){
     q.wait=100
     if(q.dodges)q.counterAt=q.t
     else q.result='没躲开'
    }
    if(q.blows){q.result=q.gear?'能量波命中！':'反击成功！';q.wins++}
    else if(q.counterAt&&q.t-q.counterAt>3.2)q.result='反击慢了'
    if(q.result){q.impactAt=q.t;q.tries++}
   }
  }else if(!q.result&&(q.perfects||q.beast.move?.hit)){
   q.result=q.perfects?'完美格挡成功':q.lastPress>=0?'按早了':'未格挡'
   q.impactAt=q.t;q.tries++;q.wins+=q.perfects;q.wait=100
   guardUp(q,true)
  }
 }
 if(q.result&&q.t-q.impactAt>1.65)startLesson(q.site,q.tries,q.wins,q.lesson)
}
function realmStep(dt){
 const q=duel;if(!q||q.paused)return
 if(q.stop>0){
  const skip=min(q.stop,dt);q.stop-=skip;dt-=skip
  if(dt<1e-7)return
 }
 q.clock+=dt
 if(q.lesson){lessonTick(q,dt);return}
 if(q.phase==='close'){q.t+=dt;if(q.t>=1.95)backToCampus()}
 else if(q.phase==='gate')q.t+=dt
 else if(q.phase==='rise'){q.t+=dt;if(q.t>=2.75)changePhase(q,'fight')}
 else if(q.phase==='fight'){
  let [x,z]=realmInput(),steps=Math.ceil(dt*90)
  for(let i=0;i<steps&&q.phase==='fight';i++)duelTick(q,dt/steps,x,z,pressed.jab||pressed.KeyJ,true)
 }else if(q.phase==='finish'||q.phase==='end')finishTick(q,dt)
 if(q.phase==='finish'||q.phase==='end')saveHonor(q)
}
function drawRealm(q,t){
 const m=realm,h=q.hero,b=q.beast,atGate=q.phase==='gate',rise=q.phase==='rise'
 const site=q.site||0
 centre.fromArray(arenas[site].at);m.root.position.copy(centre)
 if(m.site!==site){
  m.site=site;ren.shadowMap.needsUpdate=true
  m.gate.position.set(site===1?1.3:site===3?-7:0,site===1?20.5:site===3?16:13.45,site===4?-13.65:site===2?-19:-25.6)
  m.rings[0].children.forEach(o=>o.material.color.set(arenas[site].color))
  m.rocks.forEach((o,i)=>o.material.color.set(site===2?[0xadffff,0x40d9fb,0xffffff][i%3]:[0x304663,0x7977a2,0xf35c31][i%3]))
  m.rocks.forEach(o=>o.material.emissive.set(site===2?0x32aaca:0x000000))
  m.pitRef=null
 }
 m.root.visible=true;m.time=t
 const closing=q.phase==='close'
 const factor=closing?1-ease(q.t/1.56):atGate?0:rise?ease((q.t-.21)/1.71):1
 const reveal=closing?1-ease(q.t/1.16):atGate?0:rise?ease((q.t-.62)/1.41):1
 realmPower=closing?factor:.57+.43*factor
 m.gate.visible=true;m.gate.scale.setScalar((.85+.14*factor+.022*sin(t*2))*(closing?factor:1))
 m.voidFace.material.uniforms.u.value=t
 m.rings.forEach((x,i)=>x.rotation.z=t*(i%2?.32:-.29)+i*.87)
 m.stars.rotation.y=.057*t;m.stars.visible=factor>.04||!closing
 m.debris.forEach((obj,i)=>{
  obj.visible=!q.lesson
  const a=i*2.4+t*.047
  obj.position.set(sin(a)*(14+i%7),4+i%14+.78*sin(t+i),cos(a)*(18+i%9))
  obj.rotation.set(a*3,t*.34+i,t*.31+i);obj.scale.setScalar((.19+.09*(i%7))*(closing?factor:1))
 })
 stageArchitecture(m,q,t,factor)
 drawCity(m,q,t,factor,closing)
 m.platform.visible=site===4||site!==2&&factor>.01;m.field.material.userData.city.value=site===4?1:0;m.platform.scale.y=site===4?1:max(.001,factor)
 if(m.platform.visible&&(m.pitRef!==q.pits||m.count!==q.pits.length))sculpt(q)
 if(atGate||rise||closing){
  const p=worldAt(h.x,1.12*(site===4?1:factor),h.z)
  studentModel.pose(p.x,p.y,p.z+.018,.42,false,0,0,0,t)
  studentModel.root.visible=reveal<.083
  h.y=1.12*(site===4?1:factor);b.y=h.y
 }else studentModel.root.visible=false
 drawGear(m.extras,q,t,reveal,closing)
 m.rig(0,h,t,reveal<.083?0:reveal);m.rig(1,b,t,rise?ease((q.t-1.17)/1.09):closing?1-ease(q.t/.8):reveal)
 m.ascend.visible=rise||(closing?q.t<1.23:q.inv>0)
 if(m.ascend.visible){
  m.ascend.position.set(h.x,h.y,h.z)
  const r=rise?1.4+2*sin(PI*q.t/2.75):closing?2.5*reveal:2.41
  m.beam.visible=rise||closing;m.beam.scale.set(r*.68,1,r*.68);m.beam.material.opacity=.32*sin(PI*q.t/(closing?1.23:2.75))
  m.ascend.children.slice(0,5).forEach((part,i)=>{
   part.position.y=(q.t*6.8+i*1.48)%8;part.scale.setScalar(r+.4*sin(t*6+i))
  })
 }
 m.warning.visible=!!b.move&&!b.move.hit&&b.move.kind==='quake'
 if(m.warning.visible){
  let c=b.move.snatch?0xce65ff:b.move.red?0xff1239:0xffc538
  for(let part of m.warning.children)part.material.color.set(c)
  m.charge.material.color.set(!b.move.red&&!b.move.snatch&&b.move.contact-b.age<=perfectTime?0xffffff:c)
  let p=q.target; m.warning.position.set(p.x,1.217,p.z);m.warning.scale.setScalar(b.move.tech==='charge'?2.28:b.move.tech==='echo'?3.05:4.26)
  m.charge.scale.setScalar(clamp(b.age/b.move.contact));m.fill.material.opacity=.24+.1*sin(t*22)
 }
 specialWarning(m,q)
 const pit=q.pits.at(-1),age=pit?q.t-pit.time:5
 for(let i=0;i<m.rocks.length;i++){
  const o=m.rocks[i],a=i*2.4
  o.visible=age>=0&&age<1.19&&!closing
  if(!o.visible)continue
  const d=1.58+age*(2.6+i%4)
  o.position.set(pit.x+cos(a)*d,1.3+age*(6.1+i%6)-10*age*age,pit.z+sin(a)*d)
  o.rotation.set(a+age*6,age*9,i);o.scale.setScalar((.109+i%5*.087)*clamp(1.56-age*1.4))
  if(site===2){o.scale.multiply(V(.56,2.25,.56));o.rotation.set(.6*sin(a),0,.64*cos(a))}
 }
 for(let i=0;i<6;i++){
  const fx=q.fx[q.fx.length-1-i],d=fx?q.t-fx.time:2,w=m.waves[i]
  w.visible=d>=0&&d<.56&&!closing
  if(w.visible){
   w.position.set(fx.x,fx.y,fx.z);w.scale.setScalar((.47+7.1*d)*fx.size);w.rotation.x=fx.y<3?-PI/2:.17
   w.material.color.set(fx.c);w.material.opacity=1-d/.56
  }
  for(let j=0;j<14;j++){
   let sp=m.sparks[i*14+j];sp.visible=d>=0&&d<.74&&!closing
   if(!sp.visible)continue
   let a=j*2.39+i,r=(5+j%7)*d*fx.size
   sp.position.set(fx.x+sin(a)*r,fx.y+(j%6+3)*d-10*d*d,fx.z+cos(a)*r)
   sp.material.color.set(j%3?fx.c:0xfff7b4);sp.rotation.set(t*6,a,t*9)
   sp.scale.set(.109,.106,.435).multiplyScalar(fx.size*clamp(1-d/.74))
  }
 }
 if(closing){
  mirrorView([h.x-2.3*reveal-1.28,1.03+7.73*reveal,h.z+1.75+13*reveal],[h.x+.51+2*reveal,.62+4.33*reveal,h.z-1.22],48)
 }else if(atGate||rise){
  let s=rise?ease(q.t/2.75):0
  if((atGate||site===4&&rise)&&site){
   const dist=(portrait?32:29)-s*8
   mirrorView([sin(t*.24)*4,site===2?9:site===4?10:6,dist],[0,site===2?6:site===1?11.4:9,-9],portrait?49:48,portrait?0:.21)
  }else mirrorView([h.x-.57-2.15*s,.83+7.83*s,h.z+2.08+11.77*s],[h.x+.22+4.48*s,1.02+3.87*s,h.z-1.56],48,.09)
 }else{
  const x=(h.x+b.x)*.5,z=(h.z+b.z)*.5
  const kick=q.impact?clamp(1-(q.t-q.impact.at)/.22):0
  const pull=clamp(max(h.lift,b.lift)/3.3)
  const r=5*pull+(site===1||site===3||site===4?3.1:0)+max(14.6,10.8+hypot(h.x-b.x,h.z-b.z)*.9)-kick*(q.impact?.n===3?1.14:.41)
  let jiggle=q.shake*sin(93*t)
  mirrorView([x+.09+jiggle,(site===4?6.15:8.77)+r*.164+pull*2,z+r*(portrait?1.42:1)],[x,(site===1||site===3||site===4?5.85:4.49)+1.47*pull+jiggle*.57,z],portrait?45:48)
 }
}
