const T=THREE,V=(...v)=>new T.Vector3(...v),{sin,cos,PI,abs,min,max,round,hypot,floor,atan2}=Math,TAU=PI*2
const clamp=(v,l=0,h=1)=>min(h,max(l,v)),lerp=(a,b,u)=>a+(b-a)*u,ease=u=>(u=clamp(u),u*u*(3-2*u))
const manual=location.search.includes('studio'),mobile=navigator.maxTouchPoints>0,screen3=document.querySelector('#stage'),hud=document.querySelector('#overlay'),ctx=hud.getContext('2d')
let seed=403
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,16/9,.12,4400),sun=new T.DirectionalLight(0xffefdb,2.16),skyLight=new T.HemisphereLight(0xe4f3ff,0xe6dcd3,1.89)
cam.up.set(0,0,1);skyLight.position.set(0,0,1)
const meshes=[],plants=[],timer={value:0}
let ren,nav,elapsed=0
function lights(){
 ren=new T.WebGLRenderer({canvas:screen3,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:manual})
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false
 scene.add(skyLight,sun,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?1024:manual?4096:2048);sun.shadow.normalBias=.043;sun.shadow.bias=-.00014
 scene.background=new T.Color(0xcdebf6);scene.fog=new T.FogExp2(0xd4ebf1,.00155)
 const sky=new T.Mesh(new T.SphereGeometry(3500,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;
 void main(){
  vec3 d=normalize(p);float h=pow(clamp(d.z*2.,0.,1.),.67);
  vec3 c=mix(vec3(.92,.973,.99),vec3(.26,.69,.96),h);
  c+=vec3(.31,.19,.07)*pow(max(0.,dot(d,normalize(vec3(-.52,-.72,.48)))),7.);
  gl_FragColor=vec4(c,1.);
 }`}))
 scene.add(sky);sky.name='sky'
}
async function unpack(){
 const bytes=await splashLoad.campus
 splashLoad.update(79,'正在搭建教学楼')
 const buf=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const h=new Uint32Array(buf,0,1)[0],header=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,h)))
 let off=4+h
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
 const water=mat.clone();lightWindows(mat)
 water.onBeforeCompile=sh=>{
  sh.uniforms.uT=timer;sh.uniforms.night=night;sh.uniforms.golden=golden
  sh.vertexShader='varying vec2 loc;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloc=position.xy;')
  sh.fragmentShader='varying vec2 loc;uniform float uT,night,golden;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   vec2 q=loc;float t=uT;float a=sin(q.x*1.2+q.y*4.6+t*1.5+sin(.6*q.x+.3*t))+sin(q.y*8.2-t*1.7+sin(q.x*1.81))+.62*cos(q.x*3.7+q.y*5.5-t*2.);
   float glint=smoothstep(2.1,2.6,a);
   diffuseColor.rgb=mix(vec3(.014,.27,.31),vec3(.055,.46,.55),.5+.4*sin(q.x*.12+q.y*.08)+.1*a)+vec3(.37)*glint;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.23,.11)+vec3(.9,.62,.21)*glint,golden*.69);vec2 lake=q-vec2(-523.43,26.56);
   float dusk=golden*(1.-smoothstep(48.,115.,length(lake)));
   float crossSun=abs(dot(lake,vec2(.296,-.955))+.31*a);
   float shine=1.-smoothstep(0.,1.25+.065*length(lake),crossSun);
   diffuseColor.rgb+=dusk*shine*vec3(1.,.58,.17)*(.14+.37*smoothstep(.6,1.8,a)+1.65*glint);
   diffuseColor.rgb+=night*glint*vec3(.55,.73,1.);
  `)
 }
 const rgb=header.pal.map(p=>p.map(v=>round(255*T.ColorManagement.toWorkingColorSpace(new T.Color(v/255,v/255,v/255),T.SRGBColorSpace).r)))
 for(const [type,x,y,z,sx,sy,sz,...count] of header.items){
  const n=count[3],pos=new Uint16Array(buf,off,n*9);off+=18*n
  const lamps=new Uint8Array(n*3),ids=new Uint16Array(buf,off,n);off+=2*n
  const coords=new Float32Array(n*9),colors=new Uint8Array(n*9)
  for(let i=0;i<n;i++){
   const id=ids[i],col=rgb[id]
   // Palette from the campus export. The 418–421 glass family includes curtain walls.
   if(id===434||id===436||id===415)lamps.fill(2,i*3,i*3+3)
   else if(id>=418&&id<=421||id===457||id===470)lamps.fill(1,i*3,i*3+3)
   for(let j=i*9;j<i*9+9;j+=3){
    coords[j]=x+sx*pos[j];coords[j+1]=y+sy*pos[j+1];coords[j+2]=z+sz*pos[j+2]
    colors[j]=col[0];colors[j+1]=col[1];colors[j+2]=col[2]
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(coords,3));geo.setAttribute('color',new T.BufferAttribute(colors,3,true))
  geo.setAttribute('lamp',new T.BufferAttribute(lamps,1));geo.computeVertexNormals();geo.computeBoundingSphere()
  const m=new T.Mesh(geo,type%2?water:mat)
  m.castShadow=type===0;m.receiveShadow=type!==2;m.userData={type,count}
  scene.add(m);meshes.push(m)
 }
 nav=new Uint8Array(buf.slice(off))
 forest(header.trees)
}
function forest(trees){
 const gold=[0x62a245,0x78b74e,0x419154,0x297555,0x459647,0x649f37,0x88bd58,0x39875a]
 const all={},tmp=new T.Object3D()
 const trunk=new T.CylinderGeometry(.14,.25,1,5).rotateX(PI/2),orb=new T.IcosahedronGeometry(1,0),leaf=new T.IcosahedronGeometry(1,1)
 const mat=new T.MeshLambertMaterial({flatShading:true})
 mat.onBeforeCompile=s=>arenaMask(s,true)
 for(let [k,x,y,z,u,v,w] of trees){
  let id=floor(x/246)+':'+floor(y/246),a=all[id]??={trunk:[],orb:[],leaf:[],fan:[]}
  function part(name,dx,dy,dz,r,b,h,color,angle=0,tilt=0){
   tmp.position.set(x+u*dx,y+v*dy,z+w*dz);tmp.scale.set(u*r,v*b,w*h)
   tmp.rotation.set(0,tilt,angle,'ZYX');tmp.updateMatrix()
   a[name].push([tmp.matrix.clone(),new T.Color(color).multiplyScalar(.8+rand()*.38)])
  }
  if(k<=2){
   const base=k===1?8.5+rand()*2:4.55+rand()*2.23
   part('trunk',0,0,base*.48,1,1,base*1.06,0x835533)
   if(k===1){
    for(let i=0;i<10;i++){
     let t=i*2.4,d=i%2?1.47:1.56
     part('fan',d*cos(t),d*sin(t),base+(i%2?.52:-.34),2.0,.55,.20,gold[i%7],t,i%2?-.32:.32)
    }
   }else{
    const c=k===2?[0xff688a,0xff958f,0xdc4d7c,0xe664ab][floor(rand()*4)]:gold[floor(rand()*8)],r=k===2?3.3:2.92+rand()
    part('orb',0,0,base+.93,r,r*.97,r*.96,c,rand()*6)
    for(let i=0;i<4;i++){
     const t=i*2.4+.43*base
     part('leaf',r*.58*cos(t),r*.58*sin(t),base+.84+rand()*1.7,r*.72,r*.67,r*.66,c,t)
    }
   }
  }else part('orb',0,0,.53,.92,.91,.68,k===4?0xff5286:0x62a036)
 }
 for(const bins of Object.values(all))for(const [key,arr] of Object.entries(bins)){
  if(!arr.length)continue
  const a=new T.InstancedMesh(key==='trunk'?trunk:key==='leaf'?leaf:orb,mat,arr.length)
  arr.forEach(([m,c],i)=>{a.setMatrixAt(i,m);a.setColorAt(i,c)})
  a.computeBoundingSphere();a.castShadow=a.receiveShadow=true;a.userData.detail=key==='leaf'
  plants.push(a);scene.add(a)
 }
}
let sunCenter=V(10000,0,0),lastSpan=0
function renderWorld(){
 const cut=realm.root.visible&&realm.site>0
 mirrorCut.value.set(centre.x,centre.y,cut?1:0)
 const p=cam.position,z=max(0,p.z),wide=clamp((z-10)/420)
 cam.near=clamp(z*.017,.14,12);cam.far=4400;cam.updateProjectionMatrix()
 if(camShift)cam.projectionMatrix.elements[8]=-camShift
 if(yard.root.visible&&portrait&&!biz?.job&&state.page==='shop')cam.projectionMatrix.elements[9]=-min(.69,695/H)
 if(manual)ren.shadowMap.needsUpdate=true
 scene.getObjectByName('sky').position.copy(p)
 scene.fog.density=lerp(.00165,.00072,wide)*haze
 let cutoff=lerp(mobile?620:860,1820,wide)*(manual?1:[.68,1,1.12][prefs.quality])
 for(const m of meshes){
  let b=m.geometry.boundingSphere,d=p.distanceTo(b.center)-b.radius
  m.castShadow=!cut&&m.userData.type===0;m.visible=d<cutoff
  if(m.visible){
   let lod=d>630?0:d>264?1:d>113?2:3,n=m.userData.count[lod]
   m.visible=n>0;m.geometry.setDrawRange(0,n*3)
  }
 }
 for(const m of plants){
  const b=m.boundingSphere,d=p.distanceTo(b.center)-b.radius
  m.castShadow=!cut;m.visible=d<(m.userData.detail?(prefs.quality===0?80:mobile?135:260):cutoff)
 }
 const reach=z<24?88:z<95?235:z<245?475:965
 const aim=p.clone().addScaledVector(cam.getWorldDirection(V()),reach*.47);aim.z=0
 if(lightChanged||aim.distanceTo(sunCenter)>reach*.24||reach!==lastSpan){
  sunCenter.copy(aim);lastSpan=reach
  sun.target.position.copy(aim);sun.position.copy(aim).addScaledVector(lightDir,reach+360);shadowDir.copy(lightDir)
  Object.assign(sun.shadow.camera,{top:reach,bottom:-reach,left:-reach,right:reach,near:.2,far:reach*3.1+750})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.000057;sun.shadow.normalBias=reach*.00048
  ren.shadowMap.needsUpdate=true
 }
 if(realmPower>0){
  scene.fog.density=.00165+realmPower*.00091
  if(manual||realmTick++%(mobile?4:2)===0)ren.shadowMap.needsUpdate=true
 }
 timer.value=elapsed;ren.render(scene,cam)
}
