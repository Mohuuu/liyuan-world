// The clock advances only during outdoor play. Cinematics sample their own sky.
const day={hour:7.5,speed:1,weather:0,cloud:0,rain:0,t:0}
const seasons=['随时间','晴天','多云','阵雨'],night={value:0},golden={value:0}
const lightDir=V(),shadowDir=V()
let haze=1,lightChanged=true,weatherSky,shower,dropSeed=[],filmDay=null
function weatherAt(h){
 const d=abs(h-14.25),wet=1-ease((d-.79)/.54)
 return [max(wet,1-ease((d-1.39)/1.42),.78*(1-ease((abs(h-3)-.54)/1.42))),wet]
}
function tickDay(dt){
 if(!['play','fish','swans'].includes(state.page))return
 day.t+=dt;day.hour=mod(day.hour+dt*day.speed/30,24)
 const [c,r]=day.weather?[+(day.weather>1),+(day.weather===3)]:weatherAt(day.hour)
 day.cloud=lerp(day.cloud,c,clamp(2.4*dt));day.rain=lerp(day.rain,r,clamp(2.4*dt))
}
function lightWindows(mat){
 mat.onBeforeCompile=s=>{
  s.uniforms.night=night
  s.vertexShader='attribute float lamp; varying vec4 facade;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfacade=vec4(position,lamp);')
  s.fragmentShader='uniform float night;varying vec4 facade;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(facade.w>.5&&night>0.){
    vec3 room=floor(facade.xyz/vec3(2.8,2.8,3.25));
    float hash=fract(sin(dot(room,vec3(44.32,83.16,5.2)))*1474.7);
    float on=facade.w>1.5?night:night*smoothstep(hash-.12,hash+.12,.72*night);
    totalEmissiveRadiance+=on*mix(vec3(1.,.46,.105),vec3(1.,.88,.54),hash);
   }`)
  arenaMask(s)
 }
}
function initDay(){
 const sky=scene.getObjectByName('sky');sky.material.dispose()
 weatherSky={sunVec:{value:V()},moonVec:{value:V()},night,golden,cloud:{value:0},t:{value:0}}
 sky.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:weatherSky,
 vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 pos;uniform vec3 sunVec,moonVec;uniform float night,golden,t,cloud;
 float hash(vec2 a){return fract(sin(dot(a,vec2(43.92,77.7)))*3265.23);}
 float noise(vec2 a){
  vec2 p=floor(a),u=fract(a);u*=u*(3.-2.*u);
  return mix(mix(hash(p),hash(p+vec2(1,0)),u.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1)),u.x),u.y);
 }
 void main(){
  vec3 d=normalize(pos);float h=max(0.,d.z);
  vec3 horizon=mix(vec3(.91,.968,.998),vec3(1.,.662,.38),golden);
  vec3 top=mix(vec3(.162,.591,.94),vec3(.362,.354,.682),golden);
  horizon=mix(horizon,vec3(.224,.274,.484),night);top=mix(top,vec3(.014,.033,.135),night);
  vec3 sky=mix(horizon,top,pow(min(h*1.45,1.),.63));
  float sun=distance(d,sunVec),moon=distance(d,moonVec);
  vec2 st=d.xy/(h+.72)*185.;
  sky+=night*smoothstep(.947,.998,hash(floor(st)))*(1.-smoothstep(.04,.31,length(fract(st)-.5)))*(.65+.25*sin(t*1.8+st.x));
  sky+=vec3(1.,.66,.28)*(.24*exp(-sun*5.)+.45*exp(-sun*15.));
  sky=mix(sky,vec3(1.,1.,.87),1.-smoothstep(.052,.056,sun));
  sky+=night*vec3(.34,.48,.62)*exp(-moon*13.);
  sky=mix(sky,vec3(1.,.98,.85),night*(1.-smoothstep(.039,.041,moon)));
  vec2 q=d.xy/(h+.09)*1.22+vec2(t*.024,0.);
  float f=noise(q)*.56+noise(q*2.41)*.27+noise(q*5.81)*.117+noise(q*12.)*.053;
  vec3 mist=mix(vec3(1.),vec3(1.,.706,.566),golden)*(1.-.71*night);
  mist=mix(mist,vec3(.48,.595,.72)*(1.-.74*night),cloud)*(.74+.35*f);
  sky=mix(sky,mist,smoothstep(.55-cloud*.46,.68-cloud*.29,f)*smoothstep(.018,.15,h)*(.8+.2*cloud-.53*night*(1.-cloud)));
  gl_FragColor=vec4(sky,1.);
 }`})
 const g=new T.BufferGeometry()
 for(let i=0;i<(mobile?900:1850);i++)dropSeed.push([rand()*25,rand()*25,rand()*16,.19+.24*rand()])
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(dropSeed.length*6),3))
 shower=new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,depthWrite:false,color:0xd9faff}))
 shower.frustumCulled=false;scene.add(shower);makeNeighbors()
}
function rainField(t,amount){
 shower.visible=amount>.04
 if(!shower.visible)return
 const p=cam.position,v=shower.geometry.attributes.position
 shower.material.opacity=.52*amount
 for(let i=0;i<dropSeed.length;i++){
  const [x,y,z,l]=dropSeed[i],a=p.x+mod(x+t*1.85-p.x,25)-12.5,b=p.y+mod(y-p.y,25)-12.5,c=p.z+mod(z-12.5*t-p.z,16)-7
  v.setXYZ(i*2,a,b,c);v.setXYZ(i*2+1,a-.148*l,b,c+l)
 }
 v.needsUpdate=true
}
function dayScene(){
 const p=state.page,cin=p==='intro'||p==='home'||p==='tour'||(p==='map'||p==='stops')&&!state.z
 const on=!yard.root.visible&&p!=='rift'&&p!=='school'&&realmPower===0&&!hall.visible
 const {hour:h,t,cloud:c,rain:r}=cin?filmDay:day
 const dark=night.value=on?ease((abs(h-12.2)-5.98)/1.28):0
 const amber=golden.value=on?1-ease(abs(abs(h-12.2)-5.82)/1.61):0
 const a=(h-6.2)*PI/12
 weatherSky.sunVec.value.set(cos(a),-.31,sin(a)).normalize()
 weatherSky.moonVec.value.set(-cos(a),.38,-sin(a)+.1).normalize()
 weatherSky.cloud.value=on?c:0;weatherSky.t.value=t
 haze=1
 if(on){
  const warm=amber*(1-c*.8)
  skyLight.color.set(0xe1f6ff).lerp(new T.Color(0xffc9cb),warm).lerp(new T.Color(0x799bfa),dark)
  skyLight.groundColor.set(0xffebdf).lerp(new T.Color(0x796a99),dark)
  skyLight.intensity=1.85-.68*dark-.23*c
  sun.color.set(0xfff3dc).lerp(new T.Color(0xff9645),warm).lerp(new T.Color(0xaaccff),dark)
  sun.intensity=(2.13+.5*warm-1.4*dark)*(1-.85*c)
  scene.fog.color.set(0xd5ebfc).lerp(new T.Color(0xffad7c),warm).lerp(new T.Color(0x9eafbf),c).lerp(new T.Color(0x263762),dark)
  haze=1+.49*c+.57*r-.29*dark
  lightDir.copy(weatherSky.sunVec.value).lerp(weatherSky.moonVec.value,dark)
  lightDir.z=max(.36,lightDir.z);lightDir.normalize()
 }else lightDir.set(-.53,-.58,1)
 lightChanged=shadowDir.distanceTo(lightDir)>.026
 rainField(t,on&&!(state.aboard&&state.first&&!cin)?r:0)
 neighborsAt(on&&p!=='fish',t,on?r:0,cin)
 fairTick(on&&p!=='fish'&&p!=='swans',t,r,cin)
 crowdFrame(t,cin)
}
