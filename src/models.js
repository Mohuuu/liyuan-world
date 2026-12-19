// Local Y points along the road, Z is up. The student's feet follow the pedals.
const models=new Map(),materials=new Map(),up=V(0,0,1)
const orange=0xff6324,navy=0x18324a,skin=0xffbc87,teal=0x007d7a,sea=0x07c3b1,white=0xfff6df,black=0x14202a,gold=0xffb620,chrome=0xa4bbbf,glass=0x1e485d,hair=0x392532
function group(p,x=0,y=0,z=0){let m=new T.Group();p.add(m);m.position.set(x,y,z);return m}
function solid(p,key,c,x,y,z,w=1,d=1,h=1){
 if(!models.has(key))models.set(key,key==='ball'?new T.SphereGeometry(1,16,12):key==='tube'?new T.CylinderGeometry(1,1,1,12).rotateX(PI/2):new T.BoxGeometry(1,1,1))
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.7}))
 let a=new T.Mesh(models.get(key),materials.get(c));p.add(a);a.position.set(x,y,z);a.scale.set(w,d,h);a.castShadow=manual;return a
}
function oval(p,c,...q){return solid(p,'ball',c,...q)}
function cub(p,c,...q){return solid(p,'box',c,...q)}
function spanMesh(mesh,a,b,r,r2=r){
 const dir=b.clone().sub(a)
 mesh.position.copy(a).lerp(b,.5);mesh.scale.set(r,r2,dir.length()+.001);mesh.quaternion.setFromUnitVectors(up,dir.normalize())
}
function pipe(p,c,a,b,r){let m=solid(p,'tube',c,0,0,0);spanMesh(m,V(...a),V(...b),r);return m}
function badge(p,label,bg,fg,x,y,z,w,h,angle=0){
 let cv=document.createElement('canvas');cv.width=768;cv.height=round(768*h/w)
 const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,768,cv.height);c.fillStyle=fg
 c.font='900 '+cv.height*.71+'px "PingFang SC",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,384,cv.height*.51,735)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
 plane.position.set(x,y,z);plane.rotation.set(PI/2,0,angle,'ZXY');p.add(plane);return plane
}
function contact(p,w,d){
 let c=document.createElement('canvas');c.width=c.height=64
 let a=c.getContext('2d'),g=a.createRadialGradient(32,32,1,32,32,32)
 g.addColorStop(0,'#102c36ac');g.addColorStop(.53,'#142d3866');g.addColorStop(1,'#11223300')
 a.fillStyle=g;a.fillRect(0,0,64,64)
 let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
 m.position.z=.059;p.add(m);return m
}
function bicycle(p){
 let body=group(p),wheels=[],axle=group(body,0,.08,.34)
 for(const y of [-.49,.61]){
  const tire=group(body,0,y,.336);wheels.push(tire)
  for(let [r,d,c] of [[.312,.024,black],[.288,.013,chrome],[.267,.008,white]]){
   const ring=new T.Mesh(new T.TorusGeometry(r,d,8,40),new T.MeshStandardMaterial({color:c}))
   ring.rotation.y=PI/2;tire.add(ring)
  }
  for(let j=0;j<14;j++)pipe(tire,chrome,[0,0,0],[0,.284*cos(j*TAU/14),.284*sin(j*TAU/14)],.0034)
  pipe(tire,navy,[-.068,0,0],[.068,0,0],.04)
  cub(tire,orange,0,.22,0,.028,.063,.025)
 }
 const saddle=[0,-.105,.87],bb=[0,.08,.34],stem=[0,.469,.94]
 pipe(body,navy,saddle,[0,-.12,.94],.026);oval(body,navy,0,-.095,.938,.119,.16,.041)
 pipe(body,gold,saddle,bb,.036);pipe(body,gold,bb,[0,.52,.75],.046)
 pipe(body,gold,[0,-.053,.725],[0,.49,.83],.024)
 pipe(body,gold,[0,.53,.678],stem,.036)
 pipe(body,chrome,stem,[0,.45,1.125],.024);pipe(body,navy,[-.34,.444,1.129],[.34,.444,1.129],.022)
 cub(body,orange,0,-.491,.725,.18,.314,.048);cub(body,white,0,-.656,.72,.082,.018,.03)
 pipe(body,navy,[.11,-.49,.336],[.11,.08,.34],.048)
 for(let side of [-1,1]){
  for(let q of [saddle,bb])pipe(body,gold,[.061*side,-.49,.336],q,.017)
  pipe(body,gold,[.062*side,.61,.336],[.01*side,.51,.72],.019)
  pipe(body,chrome,[.06*side,-.49,.336],[.066*side,-.58,.72],.009)
  pipe(body,black,[.256*side,.444,1.13],[.35*side,.444,1.13],.031)
  pipe(axle,chrome,[.093*side,0,0],[.113*side,0,.171*side],.021)
  pipe(axle,black,[.113*side,0,.171*side],[.212*side,0,.171*side],.025)
 }
 pipe(body,chrome,[-.11,.08,.34],[.11,.08,.34],.072)
 for(let j=0;j<4;j++){
  let z=.79+j*.072
  for(let k of [-1,1]){
   cub(body,navy,0,.72+.14*k,z,.41,.012,.012)
   cub(body,navy,.2*k,.72,z,.012,.29,.012)
  }
 }
 for(let k of [-1,1])for(let j=0;j<7;j++)cub(body,navy,.2-j*.066,.72+k*.14,.9,.01,.01,.23)
 cub(body,gold,0,.72,.79,.41,.29,.022)
 return {body,wheels,axle}
}
function student(){
 const root=group(scene),shadow=contact(root,1.24,2.14),rig=group(root),torso=group(rig),head=group(torso,0,.013,.694)
 const bike=bicycle(rig),limbs=[]
 // College jacket, backpack, embroidered mark and cap.
 oval(torso,white,0,0,.279,.231,.152,.321)
 solid(torso,'tube',white,0,0,.238,.219,.14,.343)
 solid(torso,'tube',teal,0,0,.071,.221,.145,.055)
 solid(torso,'tube',skin,0,0,.566,.092,.085,.159)
 oval(torso,0xeee1c5,0,-.054,.52,.204,.161,.087)
 oval(torso,teal,0,-.197,.291,.218,.129,.265)
 cub(torso,teal,0,-.201,.273,.392,.161,.329)
 oval(torso,sea,0,-.283,.203,.176,.069,.116)
 cub(torso,gold,0,-.348,.221,.21,.015,.018)
 cub(torso,white,.083,-.356,.2,.012,.013,.035)
 badge(torso,'LI YUAN','#ffebbf','#064745',0,-.321,.372,.163,.058)
 oval(head,skin,0,.022,.046,.196,.187,.201)
 oval(head,hair,0,-.045,.083,.212,.168,.213)
 oval(head,hair,0,-.107,.016,.19,.112,.154)
 oval(head,orange,0,-.006,.182,.228,.218,.155)
 oval(head,orange,0,.208,.159,.20,.159,.023)
 oval(head,white,0,.189,.231,.053,.023,.046)
 oval(head,white,0,-.003,.333,.021,.021,.012)
 cub(head,navy,0,-.22,.157,.11,.013,.026)
 for(let e of [-1,1]){
  oval(head,hair,e*.156,.082,.108,.053,.048,.064)
  oval(head,skin,e*.192,.02,.024,.035,.039,.055)
  oval(head,black,e*.079,.193,.059,.014,.015,.025)
  oval(head,0xf88a6a,e*.121,.164,.013,.024,.014,.011)
  oval(torso,teal,e*.164,.006,.384,.044,.144,.169)
  const shoe=group(rig)
  oval(shoe,white,0,.031,0,.081,.151,.063);cub(shoe,white,0,.019,-.035,.144,.245,.035)
  cub(shoe,orange,0,-.091,.005,.138,.04,.061)
  let parts=[navy,navy,white,white].map(c=>solid(rig,'tube',c,0,0,0))
  const knee=oval(rig,navy,0,0,0,.083,.086,.083),elbow=oval(rig,white,0,0,0,.071,.071,.071),fist=oval(rig,skin,0,0,0,.052,.058,.052)
  oval(torso,white,e*.205,0,.444,.087,.097,.097)
  limbs.push({e,shoe,parts,knee,elbow,fist})
 }
 const waist=oval(rig,navy,0,0,0,.191,.141,.121)
 function bend(a,b,len,bias){
  let v=b.clone().sub(a),d=v.length();v.normalize()
  return a.clone().lerp(b,.5).addScaledVector(bias.addScaledVector(v,-bias.dot(v)).normalize(),Math.sqrt(max(.002,len*len-d*d/4)))
 }
 function pose(x,y,z,yaw,ride,dist,spin,motion,time,lean=0,hop=0,grips=null){
  root.visible=true;root.position.set(x,y,z);root.rotation.z=-yaw
  shadow.scale.y=ride?1:.55;rig.position.z=hop;rig.rotation.y=lean
  bike.body.visible=ride
  let phase=dist*3.79,t=spin/.34,crank=spin*TAU/5.4
  for(let a of bike.wheels)a.rotation.x=-t
  bike.axle.rotation.x=-crank
  const hips=V(0,ride?-.118:0,ride?1.016:.923-.048*abs(sin(phase))*motion+.008*sin(time*3))
  waist.position.copy(hips);torso.position.copy(hips);torso.rotation.x=ride?-.385:-.117*motion
  torso.rotation.z=ride?0:.127*sin(phase)*motion
  head.rotation.x=-torso.rotation.x*.90
  for(let {e,shoe,parts,knee,elbow,fist} of limbs){
   const gait=e*sin(phase)*motion
   let a=hips.clone().add(V(e*.099,0,0)),b=ride?V(e*.156,.061+e*.171*sin(crank),.416+e*.171*cos(crank)):V(e*.107,.32*gait,.078+.187*max(0,e*cos(phase))*motion+.22*hop)
   const m=bend(a,b,.449,V(e*.15,1,0))
   spanMesh(parts[0],a,m,.094);spanMesh(parts[1],m,b,.074);shoe.position.copy(b);knee.position.copy(m)
   let sh=V(e*.204,0,.448).applyEuler(torso.rotation).add(hips),hand=ride?V(e*.295,.446,1.149):hips.clone().add(V(e*.277,.071-.295*gait,-.132+abs(gait)*.137+.16*hop))
   if(grips)hand=grips[e>0?1:0]||hand
   let joint=bend(sh,hand,.314,V(e*.42,-1,-.55))
   spanMesh(parts[2],sh,joint,.082);spanMesh(parts[3],joint,hand,.068)
   elbow.position.copy(joint);fist.position.copy(hand)
  }
 }
 return {root,pose}
}
function shuttle(){
 const root=group(scene),wheels=[],mint=0x55e8a7,edge=0x22af76,blue=0x3262aa,frame=0xa5b9b4
 contact(root,3.45,6.43)
 // Low open running boards and exposed seat pedestals, front faces +Y.
 cub(root,black,0,0,.295,1.21,4.06,.296)
 cub(root,0x5b6a74,0,-.05,.384,1.827,4.91,.138)
 cub(root,frame,0,-.083,.412,1.861,4.859,.069)
 cub(root,0x47515a,0,-.12,.464,1.74,4.54,.055)
 cub(root,mint,0,2.17,.67,1.845,.67,.73)
 cub(root,mint,0,2.509,.668,1.763,.109,.618)
 cub(root,edge,0,2.533,.333,1.89,.18,.089)
 cub(root,navy,0,2.626,.346,.42,.015,.092)
 badge(root,'SZU · 01','#f6f2d6','#0b473d',0,2.639,.346,.38,.076,PI)
 cub(root,mint,0,-2.179,.646,1.808,.443,.51)
 cub(root,edge,0,-2.389,.388,1.87,.145,.087)
 // The front windscreen is curved at the roof. There is no glass beside the benches.
 let front=[[2.451,1.016],[2.451,1.39],[2.398,1.685],[2.305,1.922],[2.181,2.082],[2.035,2.188],[1.843,2.248]]
 let pane=[],seatBack
 for(let i=1;i<front.length;i++){
  let a=front[i-1],b=front[i]
  pane.push(-.87,...a,.87,...a,.87,...b,-.87,...a,.87,...b,-.87,...b)
 }
 let glassGeo=new T.BufferGeometry()
 glassGeo.setAttribute('position',new T.Float32BufferAttribute(pane,3));glassGeo.computeVertexNormals()
 const windowPane=new T.Mesh(glassGeo,new T.MeshPhongMaterial({color:0x6eafbf,specular:0xc8edff,shininess:39,transparent:true,opacity:.44,side:T.DoubleSide,depthWrite:false}))
 root.add(windowPane)
 cub(root,0x183935,0,2.44,1.017,1.816,.069,.064)
 cub(root,mint,0,-.194,2.277,1.882,4.534,.086)
 cub(root,0xa7ffcf,0,-.185,2.327,1.747,4.41,.04)
 for(let i=-3;i<=3;i++)cub(root,0x93efbc,i*.25,-.165,2.223,.026,4.312,.033)
 for(let h of [-1,1]){
  pipe(root,mint,[0,h>0?2.06:-2.466,2.27],[h*.934,h>0?2.06:-2.466,2.27],.058)
  pipe(root,mint,[h*.925,-2.466,2.267],[h*.925,2.06,2.267],.061)
  for(let i=1;i<front.length;i++){
   pipe(root,mint,[.878*h,...front[i-1]],[.878*h,...front[i]],.051)
   oval(root,mint,.878*h,...front[i],.052,.052,.052)
  }
  for(let v of [-1,1]){
   let y=v*1.553
   cub(root,mint,0,y,.644,1.809,.934,.429)
   let w=group(root,h*.821,y,.329);wheels.push(w)
   for(let [r,depth,c] of [[.332,.211,black],[.218,.227,chrome],[.177,.239,0x3a4142],[.143,.241,0xcbd5cf],[.062,.271,black]]){
    solid(w,'tube',c,0,0,0,r,r,depth).rotation.y=PI/2
   }
   for(let j=0;j<7;j++)oval(w,0x586263,h*.125,.093*cos(j*TAU/7),.093*sin(j*TAU/7),.011,.019,.019)
   for(let j=0;j<10;j++){
    let a=PI*j/10,b=PI*(j+1)/10
    pipe(root,edge,[h*.922,y+.39*cos(a),.332+.39*sin(a)],[h*.922,y+.39*cos(b),.332+.39*sin(b)],.042)
   }
  }
  for(let v of [-1.91,-.374,1.181]){
   pipe(root,frame,[.817*h,v,.46],[h*.817,v,2.26],.029)
   pipe(root,mint,[.817*h,v,.49],[h*.817,v,1.044],.044)
  }
  pipe(root,frame,[h*.823,-1.822,.89],[h*.823,-2.221,2.239],.031)
  // Side mirrors, paired round lamps, marker lights and tail lamps.
  pipe(root,black,[h*.874,2.19,2.07],[h*1.081,2.01,2.061],.024)
  pipe(root,black,[h*1.081,2.01,2.061],[h*1.081,2.06,1.723],.02)
  cub(root,black,h*1.079,2.061,1.717,.192,.104,.28)
  cub(root,chrome,h*1.079,2.001,1.717,.15,.015,.24)
  for(const [r,y,c] of [[.124,2.569,edge],[.107,2.58,0xd7e3dc],[.092,2.597,black],[.073,2.606,0xfff3b2],[.047,2.617,0xfffff4]]){
   pipe(root,c,[h*.627,y-.02,.744],[h*.627,y,.744],r)
  }
  for(let j=0;j<2;j++)pipe(root,j?0xff992d:0xe93122,[h*(.74-j*.145),-2.414,.526],[h*(.74-j*.145),-2.445,.526],.062)
 }
 pipe(root,black,[.34,2.522,.977],[.088,2.51,1.337],.012)
 pipe(root,black,[-.38,2.503,1.27],[.306,2.514,1.402],.014)
 badge(root,'荔 园  ◉  小 巴','#64e3a9','#123534',0,2.568,.738,.943,.171,PI)
 badge(root,'SHENZHEN UNIVERSITY BUS','#64e3a9','#153934',0,2.568,.616,.819,.068,PI)
 badge(root,'L1   荔园小巴','#197e59','#f6ffde',0,-2.407,.708,.936,.18)
 badge(root,'L1 校园环线','#bd263f','#fffdf3',-.484,2.424,1.168,.62,.215,PI)
 for(let [j,y] of [1.533,.583,-.194,-.978,-1.831].entries()){
  cub(root,j===1||j===3?mint:edge,0,y,.646,1.575,.417,.355)
  cub(root,blue,0,y,.871,1.566,.435,.105)
  for(let i=-1;i<=1;i++){
   const x=.52*i
   cub(root,blue,x,y-.207,1.102,.481,.101,.46).rotation.x=.09
   cub(root,0xf0f3e8,x,y-.222,1.267,.459,.117,.196).rotation.x=.09
   cub(root,blue,x,y-.284,1.264,.236,.008,.038)
  }
  for(let h of [-1,1]){
   const x=h*.78
   pipe(root,chrome,[x,y+.149,.803],[x,y+.149,1.077],.019)
   pipe(root,chrome,[x,y+.149,1.077],[x,y-.247,1.077],.02)
   pipe(root,chrome,[x,y-.247,.817],[x,y-.247,1.387],.017)
  }
  pipe(root,chrome,[-.78,y-.247,1.387],[.78,y-.247,1.387],.017)
 }
 cub(root,0x3a4244,0,2.17,1.01,1.526,.316,.119)
 pipe(root,black,[.35,2.085,.943],[.35,1.905,1.223],.037)
 let steering=new T.Mesh(new T.TorusGeometry(.179,.019,7,24),new T.MeshStandardMaterial({color:black}))
 steering.rotation.x=.51;steering.position.set(.35,1.905,1.223);root.add(steering)
 function passenger(x,y,c,h,cap=false,driver=false){
  const p=group(root,x,y,.921)
  oval(p,c,0,0,.214,.187,.127,.278)
  oval(p,skin,0,.012,.589,.16,.144,.177)
  oval(p,h,0,-.049,.658,.176,.148,.159)
  if(cap){oval(p,orange,0,0,.716,.187,.182,.119);oval(p,orange,0,.18,.71,.169,.118,.016)}
  for(let s of [-1,1]){
   oval(p,black,s*.066,.143,.598,.012,.012,.018)
   pipe(p,c,[s*.16,0,.36],[s*.201,.11,.13],.063)
   pipe(p,skin,[s*.2,.11,.13],[s*.139,driver?.397:.256,driver?.308:.061],.048)
   pipe(p,navy,[s*.079,0,.039],[s*.079,.261,.04],.077)
   pipe(p,navy,[s*.079,.261,.04],[s*.079,.297,driver?-.105:-.307],.068)
   oval(p,white,s*.079,.34,driver?-.101:-.323,.069,.119,.056)
  }
  return p
 }
 passenger(.35,1.53,0x69bced,black,false,true)
 passenger(-.443,-.96,0xffc96e,hair)
 const rider=passenger(.422,.568,white,hair,true)
 rider.visible=false
 return {root,wheels,rider}
}
function stopSign(o){
 const p=group(scene,o.x,o.y,o.z)
 p.rotation.z=-o.dir
 solid(p,'tube',teal,0,0,1.36,.057,.057,2.72)
 solid(p,'tube',navy,0,0,.28,.119,.119,.56)
 cub(p,teal,0,0,2.25,.85,.085,1.22)
 cub(p,gold,0,0,2.858,.87,.1,.082)
 for(const h of [-1,1]){
  let ang=h===1?PI:0
  badge(p,'L1','#087368','#fff4ba',0,h*.045,2.62,.74,.33,ang)
  badge(p,o.name,'#fff4d9','#005348',0,h*.045,2.27,.816,.3,ang)
  badge(p,'校园环线','#087368','#ffe594',0,h*.045,1.918,.788,.28,ang)
 }
 return p
}
