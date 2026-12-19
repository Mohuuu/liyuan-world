// The playable block is built from the very same boxes used by firstWall().
// All active floors share two draws. Distant lights sit beyond projectile range.
function skylineMesh(root){
 const district=group(root),floors=[],ribs=[],faces=[],focus={value:V()}
 const palettes=[0x244474,0x385471,0x513f67,0x173b55,0x415176,0x274c67]
 const edges=[0xffb358,0x47e4ff,0xff7787,0x74e1d8,0xffce6f,0xb594ff]
 const shape=(list,id,j,c,x,y,z,w,h,d)=>list.push({id,j,c,x,y,z,w,h,d})
 function construct(l,id,far=false){
  const {x,z,w,d,floors:n}=l,k=(id+72)%6
  const skin=palettes[k],line=edges[k],step=far?2.35:1.32
  for(let j=0;j<n;j++){
   const rise=step*(j+.5)+.28
   shape(floors,id,j,skin,x,rise,z,w,step*.965,d)
   if(j===n-1||(!far&&j%5===0)){
    shape(ribs,id,j,line,x,rise+step*.47,z,w+.08,j===n-1?.14:.054,d+.08)
   }
  }
  const y=n*step+.36
  shape(floors,id,n,skin,x,y+.5,z,w*.6,1,d*.7)
  if(id%3===0){
   shape(ribs,id,n,line,x,y+1.87,z,.088,2.81,.088)
   shape(ribs,id,n,0xff3030,x,y+3.3,z,.21,.21,.21)
  }
  if(!far){
   for(const s of [-1,1])for(const r of [-1,1]){
    // The broken edge follows its own floor; no unbroken strips over a collapsed block.
    for(let j=0;j<n;j++)shape(ribs,id,j,j%4===0?line:0x76899f,x+w*.486*s,j*step+.91,z+r*d*.489,.096,1.33,.103)
   }
   const label=['L Y  ·  01','云  境','荔  光','LIYUAN','映  月','花  城'][k]
   const face=badge(district,label,'#112741',tint(line),x,6,z+d*.5+.05,w*.9,1)
   face.rotation.x=0;faces.push(face)
  }
 }
 cityLots.forEach((l,i)=>construct(l,i))
 for(let i=0;i<57;i++){
  const a=i*TAU/57,r=66+i%4*7
  construct(lot(r*sin(a),r*cos(a),6+i%4,6+i%3,8+(i*17%13)),i+16,true)
 }
 const common=`varying vec3 loc;varying vec2 lotCentre;varying vec3 shade;varying vec3 vn;varying vec2 st;`
 const vertexShader=common+`
 void main(){
  loc=(instanceMatrix*vec4(position,1.)).xyz;lotCentre=instanceMatrix[3].xz;shade=instanceColor;vn=normal;st=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(loc,1.);
 }`
 const fragmentShader=common+`uniform vec3 focus;
 float hash(vec2 p){return fract(sin(dot(p,vec2(21.8793,83.6371)))*5621.13);}
 void main(){
  float dist=length(loc.xz);bool city=dist<40.;
  if(city&&lotCentre.y>focus.y+2.15&&loc.y>1.42){
   if(lotCentre.y>16.05||abs(lotCentre.x-focus.x)<(lotCentre.y-focus.y)*.94+2.1)discard;
  }
  vec3 c=shade;
  #ifdef EDGE
   c=shade*1.38;
  #else
   c*=.64+vn.z*.29+vn.y*.25;
   vec2 uv=st*vec2(8.,1.);
   vec2 tile=fract(uv);
   if(abs(vn.y)<.4&&min(tile.x,1.-tile.x)>.074&&tile.y>.16&&tile.y<.81){
    float seed=hash(floor(uv)+floor(loc.y*0.73)*2.1+floor(loc.xz*.05)*86.);
    c=mix(c*.4,vec3(.083,.25,.51),seed*.69+st.y*.22);
    if(seed>.63)c=seed>.84?vec3(1.,.48,.19):vec3(.43,.85,1.);
    if(tile.y>.69)c*=.68;
   }
   if(st.y<.038)c*=.28;
  #endif
  c=mix(c,vec3(.18,.13,.36),smoothstep(43.,109.,dist)*.83);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
 const bins=[floors,ribs].map((arr,i)=>{
  const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{focus},defines:i?{EDGE:1}:{}})
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,arr.length)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  arr.forEach((s,k)=>mesh.setColorAt(k,new T.Color(s.c)))
  district.add(mesh);return {arr,mesh}
 })
 const ground=group(district)
 // Raised kerbs, illuminated bollards and a double centre line.
 for(const side of [-1,1])for(let i=0;i<9;i++){
  const z=-14+i*3.5
  cub(ground,0x758198,10.3*side,.88,z,.6,.78,3.41)
  cub(ground,0xa6ecff,10.3*side,1.286,z,.49,.036,2.47)
  if(i%2===1){
   cub(ground,0x203343,10.3*side,2.18,z,.085,2.26,.085)
   cub(ground,0xffba58,10.3*side,3.29,z,.46,.14,.15)
  }
 }
 const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({flatShading:true}),100)
 dust.frustumCulled=false;district.add(dust)
 for(let i=0;i<100;i++)dust.setColorAt(i,new T.Color([0x8795b1,0xffbc54,0x32445a,0xbedbee][i%4]))
 return {district,ground,focus,faces,bins,dust}
}
function drawCity(m,q,t,factor,closing){
 if(q.site!==4){
  if(m.downtown)m.downtown.district.visible=false
 }else{
  const u=m.downtown??=skylineMesh(m.root),{district,ground,focus,faces,bins,dust}=u
  district.visible=true;ground.visible=true
  const h=q.hero,b=q.beast
  const x=(h.x+b.x)/2,z=(h.z+b.z)/2
  focus.value.set(x,z,0)
  const broken=[]
  for(const e of q.fractures)broken[e.id]=e
  faces.forEach((o,i)=>{
   const lot=cityLots[i]
   o.visible=!broken[i]&&lot.z<16&& (lot.z<=z+2.15||abs(lot.x-x)>=(lot.z-z)*.94+2.1)
  })
  const temp=arenaTemp
  if(u.last!==q.fractures||u.count!==q.fractures.length||u.moving){
   u.last=q.fractures;u.count=u.last.length;u.moving=q.fractures.length>0&&q.t-q.fractures.at(-1).at<2.64
   for(const {arr,mesh} of bins){
    arr.forEach((p,i)=>{
     const e=broken[p.id]
     let ax=0,ay=0,az=0,rx=0,ry=0,rz=0,s=1
     if(e){
      const lot=cityLots[p.id],u=clamp(q.t-e.at-.042*p.j,0,1.9),k=p.id*29+p.j*31
      const floorY=p.j*1.32+.88
      const fall=min(1,10.2*u*u/max(.5,floorY))
      ay=-(floorY-.74-.039*p.j)*fall
      ax=u*(sin(k)*.82+Math.sign(lot.x-e.x)*.36);az=u*(cos(1.7*k)*.77+Math.sign(lot.z-e.z)*.36)
      rx=u*.27*sin(k*.3);rz=u*.24*cos(k);ry=u*.35*sin(k*.76)
      s=1-.49*fall
     }
     temp.position.set(p.x+ax,p.y+ay,p.z+az);temp.rotation.set(rx,ry,rz);temp.scale.set(p.w*s,p.h*s,p.d*s)
     temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix)
    })
    mesh.instanceMatrix.needsUpdate=true
   }
  }
  let n=0
  for(const e of q.fractures.slice(-2)){
   const age=q.t-e.at
   if(age<0||age>1.6)continue
   for(let i=0;i<50;i++){
    const d=age*(2+i%5),a=i*2.3975
    temp.position.set(e.x+cos(a)*d,max(1.15,3.6+age*(i%9+2)-10*age*age),e.z+sin(a)*d)
    temp.rotation.set(t*7,a+age*6,t*3)
    temp.scale.set(.14,.14,.24).multiplyScalar((.92+i%4*.71)*(1-age/1.6))
    temp.updateMatrix();dust.setMatrixAt(n++,temp.matrix)
   }
  }
  dust.count=n;dust.visible=n>0;dust.instanceMatrix.needsUpdate=true
 }
 if(!m.crown){
  const crown=m.crown=group(m.root)
  for(let i=0;i<3;i++){
   const o=swanRing(crown,0xff8021,.028)
   o.rotation.x=-PI/2;o.rotation.y=(i-1)*.39
  }
 }
 m.crown.visible=q.hero.power&&q.phase==='fight'&&!closing
 if(m.crown.visible){
  const a=q.t-q.powerAt
  m.crown.position.set(q.hero.x,q.hero.y+.33,q.hero.z)
  m.crown.children.forEach((o,i)=>{
   const k=mod(t*.81+i*.333,1)
   o.scale.setScalar(1.48+k*1.44+2*clamp(1-a))
   o.position.y=k*(a<1?7:1.6);o.material.opacity=.93*(1-k)
  })
 }
}
function specialWarning(m,q){
 const b=q.beast,mv=b.move
 if(!m.lane){
  const g=m.lane=group(m.root)
  for(const side of [-1,1])cub(g,0xffe395,side*2.24,0,0,.11,.06,1)
  const floor=cub(g,0xffce44,0,0,0,4.43,.04,1)
  floor.material=new T.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false})
  const bolts=m.bolts=group(m.root)
  for(let j=0;j<8;j++){
   const ring=group(bolts);ring.rotation.y=j*PI/4
   const blade=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:j%2?0xffedad:0xe28bff}))
   ring.add(blade);blade.position.z=3.04;blade.scale.set(.12,1.38,.12)
  }
 }
 m.lane.visible=m.warning.visible&&mv.tech==='charge'
 m.bolts.visible=m.warning.visible&&(mv.tech==='dive'||mv.tech==='echo')
 if(m.lane.visible){
  const a=m.lane,d=mv.travel+2.75
  a.position.set(mv.x+mv.vx*d/2,1.244,mv.z+mv.vz*d/2)
  a.rotation.y=atan2(mv.vx,mv.vz);a.scale.z=d
  a.children[2].material.color.set(mv.red?0xff113c:0xffcc54)
 }
 if(m.bolts.visible){
  m.bolts.position.set(q.target.x,2.5+6*(1-b.age/mv.contact),q.target.z)
  m.bolts.rotation.y=q.t*3
 }
}
