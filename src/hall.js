// A separate classroom set above the south campus. Coordinates are in metres.
let hall,dashRig,teacher,pupil,students,bolts,chalkboard,boardCourse=-1
const hallOrigin=V(51,-161,13)
const wood=0xe7a265,oak=0x9f623d,wall=0xfff2cb,slate=0x234b48
function roomView(a,b,fov,shift=0){
 view(hallOrigin.clone().add(V(...a)),hallOrigin.clone().add(V(...b)),fov,shift)
}
function deskBook(p,x,y,z,color,r=0){
 let b=group(p,x,y,z);b.rotation.z=r
 cub(b,color,0,0,.023,.262,.336,.041)
 cub(b,white,.013,0,.024,.245,.314,.025)
 cub(b,white,0,.042,.045,.162,.054,.005)
}
function figure(p,x,y,i){
 const staff=i<0,hero=i===0
 let base=group(p,x,y,staff?.19:0),body=group(base,0,0,staff?.95:.49)
 const color=staff?0x2f7d79:[white,0xeb7e57,0x689cdc,0xe4a34d,0xc590bf,0x65bda6][i%6]
 const hc=staff?0x432e29:[hair,0x563325,black][i%3],sc=[skin,0xffcf99,0xcf8862][abs(i)%3]
 if(staff)base.rotation.z=PI
 oval(body,color,0,0,.268,.242,.17,.337)
 solid(body,'tube',color,0,0,.22,.218,.151,.327)
 oval(body,white,0,.049,.519,.16,.134,.065)
 pipe(body,sc,[0,0,.48],[0,0,.69],.086)
 const head=group(body,0,0,.713)
 oval(head,sc,0,.012,.04,.22,.21,.229)
 oval(head,hc,0,-.066,.106,.232,.185,.224)
 if(hero){
  oval(head,orange,0,-.014,.204,.255,.241,.164)
  oval(head,orange,0,.217,.18,.23,.185,.025)
  oval(head,white,0,.199,.237,.056,.038,.052)
  oval(head,orange,0,0,.369,.026,.026,.019)
  cub(body,teal,0,-.181,.274,.386,.19,.343)
 }else{
  oval(head,hc,0,.019,.214,.234,.196,.126)
  oval(head,hc,.097,.152,.182,.137,.075,.067).rotation.y=.42
  if(i%3===1||staff)oval(head,hc,0,-.201,.231,.129,.12,.132)
 }
 for(let e of [-1,1]){
  oval(head,sc,e*.212,0,.052,.037,.031,.054)
  oval(head,black,e*.087,.204,.063,.015,.013,.029)
  oval(head,0xee826b,e*.139,.166,.014,.032,.016,.014)
  if(staff||i%5===1){
   let rim=new T.Mesh(new T.TorusGeometry(.069,.008,6,22),materials.get(black))
   rim.position.set(e*.088,.218,.062);rim.rotation.x=PI/2;head.add(rim)
  }
  if(hero)oval(body,teal,e*.165,0,.371,.045,.144,.193)
  let sh=[e*.206,0,.453],mid=[e*.28,.114,.211],end=[e*.125,.406,.33]
  if(staff){mid=[e*.294,.05,.198];end=[e*.266,.106,-.025]}
  if(!staff||e<0){
   pipe(body,color,sh,mid,.083);oval(body,color,...mid,.082,.082,.082)
   pipe(body,sc,mid,end,.057);oval(body,sc,...end,.063,.063,.06)
  }
  if(staff)pipe(base,navy,[e*.106,0,.985],[e*.14,0,.09],.103)
  else{
   pipe(base,navy,[e*.1,0,.489],[e*.13,.362,.465],.096)
   pipe(base,navy,[e*.13,.362,.465],[e*.14,.419,.114],.077)
  }
  oval(base,staff?black:white,e*.14,staff?.048:.451,.084,.089,.164,.078)
 }
 if(staff||i%5===1)pipe(head,black,[-.021,.219,.06],[.021,.219,.06],.008)
 for(let e of [-1,1])pipe(head,0x863729,[0,.216,-.021],[e*.039,.211,-.008],.006)
 let arm
 if(staff){
  arm=group(body,.197,0,.448)
  pipe(arm,color,[0,0,0],[.318,.05,0],.076)
  pipe(arm,sc,[.318,.05,0],[.565,.11,.12],.054)
  oval(arm,sc,.565,.11,.12,.071,.067,.074)
  pipe(arm,white,[.565,.11,.12],[.672,.064,.257],.016)
  badge(body,'SZU','#ffecd8','#287c72',-.091,.171,.324,.123,.09,PI)
 }
 return {head,body,arm}
}
function schoolDesk(p,x,y,i){
 const d=group(p,x,y,0)
 cub(d,wood,0,.538,.77,1.35,.648,.076)
 cub(d,oak,0,.546,.705,1.29,.591,.066)
 cub(d,0x416670,0,.811,.569,1.247,.04,.267)
 cub(d,0x427d74,0,0,.426,.484,.47,.055)
 cub(d,0x47867e,0,-.248,.707,.495,.065,.249)
 for(let h of [-1,1]){
  for(let a of [.326,.752])cub(d,slate,h*.56,a,.35,.041,.041,.695)
  for(let a of [-.205,.18])cub(d,slate,h*.198,a,.221,.032,.034,.412)
  cub(d,slate,h*.199,-.218,.563,.03,.032,.37)
  cub(d,white,.128*h,.486,.818,.252,.309,.016).rotation.y=h*.039
  for(let k=0;k<4;k++)cub(d,0xc2d9de,.127*h,.528-k*.037,.833,.195,.007,.004)
 }
 pipe(d,navy,[.064,.322,.843],[.279,.535,.845],.013)
 deskBook(d,-.442,.572,.817,[teal,orange,navy][i%3],.177)
 if(i%2===0)deskBook(d,-.428,.572,.862,gold,-.109)
 if(i%3!==1){
  let c=[0x43b4a5,0x9977cc,0xff8842][i%3]
  solid(d,'tube',c,.48,.717,.964,.061,.061,.297)
  solid(d,'tube',white,.48,.717,1.13,.058,.058,.045)
 }
 return figure(p,x,y,i)
}
function boardPaint(i){
 if(i===boardCourse)return
 boardCourse=i
 const c=chalkboard.material.map.image.getContext('2d')
 c.fillStyle='#164d45';c.fillRect(0,0,1664,530)
 c.textAlign='center';c.textBaseline='middle'
 c.strokeStyle='#add8bc';c.lineWidth=4
 function write(s,x,y,size,color='#f6f2cb'){
  c.fillStyle=color;c.font='bold '+size+'px "Kaiti SC","STKaiti","PingFang SC",sans-serif';c.fillText(s,x,y)
 }
 write('荔 园   /   第 一 节',839,82,44,'#a2ddba')
 write(courses[i]?.[0]||'早 八 快 乐',835,253,151)
 write('08 : 00     ·     设 计 教 学 楼',835,432,42,'#ffdd76')
 c.beginPath();c.moveTo(479,360);c.lineTo(1190,347);c.stroke()
 for(let j=0;j<3;j++){
  c.beginPath();c.arc(239+87*sin(j*TAU/3),263-87*cos(j*TAU/3),97,0,TAU)
  c.strokeStyle=['#ff9c74','#fff4aa','#75e9dc'][j];c.lineWidth=9;c.stroke()
 }
 c.strokeStyle='#e8ebc6';c.beginPath()
 for(let [x,y] of [[1320,212],[1577,111],[1515,330],[1438,264],[1403,307],[1392,243],[1320,212],[1577,111],[1438,264]])c.lineTo(x,y)
 c.stroke();write('♪   ♫',1416,401,73)
 chalkboard.material.map.needsUpdate=true
}
function hallPlant(p,x,y){
 solid(p,'tube',0xec8544,x,y,.268,.306,.306,.535)
 solid(p,'tube',oak,x,y,.545,.315,.315,.047)
 for(let i=0;i<14;i++){
  const a=i*2.4,b=group(p,x,y,.54)
  b.rotation.z=a
  pipe(b,0x277e46,[0,0,0],[.252,0,.41+i*.027],.017)
  oval(b,[0x5ca54e,0x38834c,0x8eba46][i%3],.33,0,.49+i*.032,.125,.049,.319).rotation.y=.31+i*.05
 }
}
// Batch furniture meshes sharing a material, keeping animated nodes independent.
function batchRoom(root){
 const bins=new Map();root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert()
 root.traverse(o=>{
  if(!o.isMesh||o.userData.live||!o.geometry.isBufferGeometry)return
  const key=o.geometry.id+'/'+o.material.id
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push(o)
 })
 for(let items of bins.values()){
  if(items.length<3)continue
  const m=new T.InstancedMesh(items[0].geometry,items[0].material,items.length)
  items.forEach((obj,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld));obj.removeFromParent()})
  root.add(m);m.castShadow=true;m.receiveShadow=true
 }
}
function initHall(){
 hall=group(scene,...hallOrigin.toArray());let fixed=group(hall)
 hall.visible=false;students=[]
 cub(fixed,0xf2dbad,0,4.9,-.085,11.5,10.8,.169).receiveShadow=true
 for(let j=0;j<12;j++){
  cub(fixed,0xd6c399,j-5.5,4.86,.002,.013,10.68,.003)
  cub(fixed,0xd6c399,0,j-.44,.003,11.41,.013,.003)
 }
 for(let h of [-1,1]){
  const x=h*5.611
  cub(fixed,0x83cfc0,x,5,.479,.163,10.42,.969)
  cub(fixed,wall,x,5,3.94,.186,10.42,.56)
  for(let y=0;y<=10;y+=1.25)cub(fixed,y%5?white:wall,x,y,2.293,y%5?.065:.262,y%5?.076:.33,2.82)
  for(let z of [1,2.97,3.64])cub(fixed,white,x,5,z,.241,10.2,.069)
  for(let j=0;j<7;j++)cub(fixed,0xffc97e,x-h*.12,4.38+j*.145,2.319,.141,.163,2.72+.084*(j%2))
  cub(fixed,wall,0,h>0?10:-.24,2.116,11.28,.16,4.34)
  cub(fixed,0x8bd3c4,0,h>0?9.87:-.101,.459,11.28,.12,.91)
  hallPlant(fixed,h*4.93,9.14)
  for(let j=0;j<3;j++){
   cub(fixed,0x90a9a2,h*2.63,1.88+j*3.22,3.739,2.5,.447,.083)
   cub(fixed,0xfffcdf,h*2.63,1.88+j*3.22,3.69,2.41,.414,.024)
  }
 }
 cub(fixed,0xf8f1d7,0,5,4.31,11.42,10.4,.181).castShadow=false
 cub(fixed,oak,0,8.68,.093,9.43,2.24,.187)
 cub(fixed,wood,0,9.731,2.162,7.57,.21,2.519)
 chalkboard=badge(fixed,'','#164d45','#ffffff',0,9.606,2.162,7.369,2.348)
 chalkboard.material.map.image.width=1664;chalkboard.material.map.image.height=530
 boardPaint(-2)
 cub(fixed,wood,0,9.56,.999,7.633,.278,.055)
 cub(fixed,white,.57,9.466,1.05,.166,.032,.036)
 cub(fixed,0xef8b48,-1.97,9.466,1.085,.284,.119,.121)
 let clock=group(fixed,-4.59,9.827,2.92)
 for(let [c,y,r] of [[teal,0,.47],[white,-.058,.421]])solid(clock,'tube',c,0,y,0,r,r,.095).rotation.x=PI/2
 for(let i=0;i<12;i++)cub(clock,slate,.352*sin(i*PI/6),-.119,.352*cos(i*PI/6),.021,.022,.072).rotation.y=i*PI/6
 pipe(clock,slate,[0,-.126,0],[0,-.126,.294],.016)
 pipe(clock,slate,[0,-.128,0],[-.19,-.128,-.11],.024)
 badge(fixed,'荔 园  ·  设 计  101','#30645c','#fcf5be',0,-.11,2.64,3.88,.61,PI)
 for(let j=0;j<4;j++){
  cub(fixed,wood,(j-1.5)*2.28,-.07,1.34,2.18,.36,2.51)
  for(let k=0;k<4;k++){
   cub(fixed,oak,(j-1.5)*2.28,.136,.37+k*.55,2.08,.051,.472)
   for(let l=0;l<10;l++)cub(fixed,[teal,wall,gold,white,0xa66f50][(k+l+j)%5],(j-1.5)*2.28-.92+l*.189,.21,.328+k*.55,.159,.164,.322+.074*((l+j+k)%3))
  }
 }
 cub(fixed,wood,-1.24,8.04,.709,1.64,.715,1.054)
 cub(fixed,oak,-1.24,8.04,1.238,1.753,.784,.067)
 deskBook(fixed,-1.53,7.993,1.278,teal)
 teacher=figure(hall,2.274,8.39,-1)
 for(let j=0;j<3;j++)for(let [k,x] of [-4.15,-2.77,-.69,.69,2.77,4.15].entries()){
  const i=j===2&&k===3?0:1+j*6+k
  let body=schoolDesk(i?fixed:hall,x,1.32+j*1.98,i)
  if(i)students.push(body);else pupil=body
 }
 batchRoom(fixed)
 dashRig=group(scene);dashRig.visible=false
 bolts=energySlots.map((v,i)=>{
  let p=group(dashRig),b=dashPoint(energyAt(i),v);p.position.copy(b)
  let coin=solid(p,'tube',gold,0,0,0,.68,.68,.14);coin.rotation.x=PI/2
  for(let a of [-1,1])solid(p,'tube',0xf06e1c,0,.077*a,0,.542,.542,.017).rotation.x=PI/2
  for(let a of [-1,1])for(let k=0;k<5;k++){
   const q=group(p,0,.098*a,0);q.rotation.y=k*TAU/5
   oval(q,0xfff1a9,0,0,.162,.116,.024,.268)
  }
  return p
 })
}
function showHall(i,time){
 hall.visible=true;boardPaint(i)
 teacher.arm.rotation.y=-.72+.39*sin(2.47*time);teacher.head.rotation.z=.41*sin(1.62*time)
 pupil.head.rotation.set(.084*sin(2*time),.05*sin(time),-.21+.26*sin(1.53*time))
}
function showDash(s,t){
 dashRig.visible=true
 bolts.forEach((p,i)=>{p.visible=i>=s.next;p.rotation.z=.79+.46*sin(t*3+i);p.position.z=1.21+.16*sin(3.71*t+i)})
 let v=dashPoint(s.d,s.side)
 studentModel.pose(v.x,v.y,v.z,PI*.75+.027,true,s.d,s.d,1,t,.23*(s.lane-s.side))
 view(v.clone().add(V(-3.78,3.78,2.73)),v.clone().add(V(1,-1,1.01)),portrait?48:s.boost?64:56)
}
function schoolCamera(s,t){
 if(s.page==='brief'||s.page==='dash'){showDash(s,t);return}
 let front=['select','result'].includes(s.page)
 showHall(s.page==='select'?-2:s.course,t)
 if(front&&portrait)roomView([0,2.42,1.76],[0,9,1.04],55)
 else if(front)roomView([-.67,3.14,1.786],[.28,8.77,1.72],53,.04)
 else if(portrait)roomView([.21,4.3,1.67],[.15,9,1.44],67)
 else roomView([.26,5.56,1.71],[.19,9.4,1.42],60)
}
