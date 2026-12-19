const neighbors=[],footpaths=[],friends=new Set(),friendKey='liyuan-friends-08'
const locals=[
 ['阿桔','小禾说，她的纸鸢藏在五个社团摊位附近。'],
 ['阿棠','取完快递啦！借辆车回去快一点。'],
 ['阿远','体育馆前面这片空地，适合练滑板。'],
 ['小川','跑完最后一圈，去坐小巴兜风吗？'],
 ['黎明','楼顶要是能看星星就好了。'],
 ['拾一','我在图书馆借了本讲深圳的书。'],
 ['乐乐','欢迎来荔园！一直往前就是时光广场。'],
 ['小满','听说在这里拍毕业照，黄昏的光最好看。'],
 ['小鱼','浮漂沉下去再提竿，试试能不能钓到锦鲤。'],
 ['乔乔','过了天桥，南区见！'],
 ['彬彬','今天的运动目标还差一千步。'],
 ['小染','下节是光色实验课，一起去调色吗？']
]
const beforeRescue=locals[0],afterRescue=['小禾','谢谢你来找我！还记得我们约好的毕业照吗？']
try{for(const n of JSON.parse(playerStore.getItem(friendKey)||'[]'))if(Number.isInteger(n)&&locals[n])friends.add(n)}catch{}
let nearPal=null,chatWith=null,chatEnd=-1
function walker(i){
 const root=group(scene),coat=[0xe9524c,0x007d87,0x6b64bd,0xffad2a,0xf581ae,0x1866ae][i%6],tone=i%3===1?0xd88d54:skin
 contact(root,1.32,1.32)
 const trunk=group(root),head=group(trunk,0,0,.68),back=i%2?0xe4ab56:0x193553
 oval(trunk,coat,0,0,.26,.239,.159,.342)
 solid(trunk,'tube',coat,0,0,.205,.228,.152,.35)
 oval(trunk,back,0,-.17,.28,.204,.121,.24)
 cub(trunk,white,0,-.285,.29,.152,.015,.03)
 oval(trunk,white,0,0,.518,.19,.15,.055)
 oval(head,tone,0,.02,.045,.189,.182,.207)
 oval(head,hair,0,-.05,.112,.211,.189,.227)
 oval(head,hair,0,.061,.199,.212,.154,.094)
 if(i%2===0)oval(head,hair,0,-.2,.247,.12,.125,.124)
 if(i%4===1){oval(head,white,0,0,.234,.23,.22,.118);oval(head,white,0,.206,.19,.2,.135,.022)}
 const legs=[],arms=[]
 for(let side of [-1,1]){
  oval(head,black,.073*side,.191,.059,.014,.017,.026)
  oval(head,tone,.189*side,0,.02,.031,.04,.052)
  const leg=group(root,side*.1,0,.845),knee=group(leg,0,0,-.39)
  solid(leg,'tube',navy,0,0,-.164,.092,.09,.47)
  solid(knee,'tube',navy,0,0,-.176,.078,.074,.385)
  oval(knee,white,0,.045,-.369,.092,.164,.083)
  cub(knee,coat,0,.018,-.346,.185,.075,.021)
  const arm=group(trunk,side*.222,0,.44),elbow=group(arm,0,0,-.29)
  oval(arm,coat,0,0,-.109,.085,.089,.207)
  solid(elbow,'tube',tone,0,0,-.115,.055,.052,.281)
  oval(elbow,tone,0,0,-.256,.059,.059,.07)
  legs.push({leg,knee,side});arms.push({arm,elbow,side})
 }
 const umbrella=parasol(trunk,.26,i%2?0xffb327:0x0dbda7)
 root.scale.setScalar(.91+.036*(i%4));root.visible=false
 return {root,pose(x,y,yaw,d,t,wet,wave){
  let f=d*4.66,g=wave?0:sin(f)
  root.visible=true;root.position.set(x,y,terrain(x,y)/6+.076);root.rotation.z=-yaw
  trunk.position.z=.837+.04*g*g+.008*sin(3*t)
  trunk.rotation.z=g*.076
  umbrella.visible=wet
  for(const {leg,knee,side} of legs){
   leg.rotation.x=.42*g*side+.06;knee.rotation.x=-.1-(wave?0:.47*max(0,side*cos(f)))
  }
  for(const {arm,elbow,side} of arms){
   let holding=wet&&side>0,hi=wave&&side<0
   arm.rotation.x=hi?1.83:holding?.08:-.39*side*g
   arm.rotation.y=hi?.7+.37*sin(t*8):-.09*side
   elbow.rotation.x=hi?1.12:holding?1.61:.28
  }
 }}
}
// Find two walkable segments at each landmark using the same half-metre grid as the player.
function patrol(i,j){
 const [,x,y,a,b]=spots[i],yaw=atan2(a-x,b-y),z=terrain(x,y)
 let best=null,score=-1e3
 for(let k=0;k<32;k++){
  let theta=yaw+(k%2?1:-1)*Math.ceil(k/2)*PI/16,dx=sin(theta),dy=cos(theta)
  let X=x+(j?1.75:-.92)*dy,Y=y-(j?1.75:-.92)*dx
  if(i===0){X=53;Y=j?484.6:486;theta=PI/2;dx=1;dy=0}
  let length=0
  for(let n=0;n<=68;n++){
   const u=X+dx*n*.25,v=Y+dy*n*.25
   if(terrain(u,v)!==z||terrain(u+.36*dy,v-.36*dx)!==z||terrain(u-.36*dy,v+.36*dx)!==z)break
   length=n*.25
  }
  let s=min(8,length)+.14*length-(j?.089:.29)*k
  if(length>=3&&s>score){score=s;best={i,j,x:X,y:Y,theta,length}}
 }
 if(!best)throw Error('No footpath '+i+' '+j)
 return best
}
function makeNeighbors(){
 myUmbrella=parasol(studentModel.root,1.11,0xff6e24)
 myUmbrella.visible=false
 for(let i=0;i<spots.length;i++)for(let j=0;j<2;j++)footpaths.push(patrol(i,j))
 for(let i=0;i<6;i++)neighbors.push(walker(i))
}
function along(p,t){
 let n=p.length,L=2*n,phase=mod(t*(p.j?1.36:1.07)+(p.j?3:L-min(n*.78,4)),L)
 let d=n-abs(n-phase),heading=p.theta+(phase>=n?PI:0)
 return {x:p.x+sin(p.theta)*d,y:p.y+cos(p.theta)*d,yaw:heading,d}
}
function neighborsAt(active,t,r,cin){
 locals[0]=honors.best?afterRescue:beforeRescue
 nearPal=null
 myUmbrella.visible=active&&!cin&&!state.ride&&!state.aboard&&!state.air&&r>.25
 myUmbrella.position.z=1.11+(state.hop||0)
 for(let m of neighbors)m.root.visible=false
 if(!active||cam.position.z>68||(!cin&&state.air))return
 if(cin&&!filmDay.wave)return
 let slot=0,dist=9,used=new Set()
 for(let p of footpaths){
  if(hypot(cam.position.x-p.x,cam.position.y-p.y)>64||slot>=neighbors.length)continue
  const met=chatWith?.path===p&&t<chatEnd&&!cin
  let q=met?chatWith.pos:along(p,t-(cin?0:p.pause||0))
  if(cin&&filmDay.wave&&p.i===7&&!p.j)q=along(p,1.2)
  const {x,y,d}=q,dd=hypot(x-state.x,y-state.y)
  if(!p.j&&!cin&&state.page==='play'&&!state.aboard&&!state.air&&dd<dist){nearPal={path:p,pos:q};dist=dd}
  if(!cin&&hypot(cam.position.x-x,cam.position.y-y)<.75)continue
  let id=(p.i*2+p.j)%neighbors.length
  while(used.has(id))id=(id+1)%neighbors.length
  used.add(id);slot++
  const wave=cin&&filmDay.wave&&p.i===7&&!p.j
  neighbors[id].pose(x,y,met?atan2(state.x-x,state.y-y):wave?atan2(cam.position.x-x,cam.position.y-y):q.yaw,d,t,r>.25,met||wave)
 }
}
function greet(){
 if(!nearPal||chatEnd>day.t)return
 chatWith=nearPal;chatEnd=day.t+3.2
 chatWith.path.pause=(chatWith.path.pause||0)+3.2
 const i=chatWith.path.i
 friends.add(i)
 try{playerStore.setItem(friendKey,JSON.stringify([...friends]))}catch{}
 until=0;fishTone([587,880])
}
const clockText=h=>num(floor(h))+':'+num(floor(h*60)%60)
const weatherText=()=>seasons[day.rain>.2?3:day.cloud>.45?2:1]
const presets=[6.5,12,18,21],speeds=[0,1,6]
function dayAction(k){
 if(state.page==='home'&&k==='wander'){jump(0);state.yaw=state.heading=2.14;return true}
 if(state.page==='play'&&(k==='chat'||k==='sayHi')){greet();return true}
 if(state.page==='play'&&k==='sky'){resetInput();state.page='sky';return true}
 if(state.page!=='sky')return false
 if(k==='done'){state.page='play';resetInput();return true}
 if(k.startsWith('hour'))day.hour=presets[Number(k.slice(4))]
 if(k.startsWith('rate'))day.speed=speeds[Number(k.slice(4))]
 if(k.startsWith('weather'))day.weather=Number(k.slice(7))
 ;[day.cloud,day.rain]=day.weather?[+(day.weather>1),+(day.weather===3)]:weatherAt(day.hour)
 return true
}
function dayHUD(){
 btn('sky',clockText(day.hour)+'  '+weatherText()+(hand?'  ›':'  T'),28,255,191,50,false,21)
 if(!state.air&&!state.aboard&&nearPal&&chatEnd<=day.t){
  const {path,pos}=nearPal
  let v=V(pos.x,pos.y,terrain(pos.x,pos.y)/6+(day.rain>.25?2.77:2.24)).project(cam)
  let x=W*(1+v.x)/2,y=H*(1-v.y)/2
  if(abs(v.z)<1&&x>222&&x<W-222&&y>186&&y<H-225){
   box(x-55,y-19,110,38,19,deep)
   txt(locals[path.i][0]+(friends.has(path.i)?'  ✓':'  ···'),x,y,18,lime,700,'center')
   hit('sayHi',x-55,y-19,110,38)
  }
  btn('chat',hand?'打招呼':'C  打招呼',28,316,153,49,true,20)
 }
 if(!state.air&&!state.aboard&&chatWith&&chatEnd>day.t&&hypot(chatWith.pos.x-state.x,chatWith.pos.y-state.y)<12){
  const i=chatWith.path.i,[name,line]=locals[i],w=min(530,W-34),x=(W-w)/2,y=hand?H-361:H-232
  box(x,y,w,106,19,deep)
  txt(name+'   /   '+spots[i][0],x+22,y+30,20,lime,750)
  txt('遇见  '+friends.size+' / 12',x+w-21,y+30,18,paper,650,'right')
  txt(line,x+22,y+72,20,paper,670)
 }
}
function dayMenu(){
 const w=min(510,W-42),x=portrait?(W-w)/2:40,y=portrait?H-498:(H-457)/2
 box(x,y,w,457,25,'#052f35f5')
 txt('荔园的一天',x+26,y+46,32,paper,900,'left',serif)
 txt(clockText(day.hour)+' · '+weatherText(),x+w-26,y+48,23,lime,760,'right')
 function row(key,label,v,titles,offset){
  txt(label,x+26,y+offset,18,'#acd6ce',700)
  const n=(w-52+8)/titles.length
  titles.forEach((s,i)=>btn(key+i,s,x+26+i*n,y+offset+21,n-8,49,i===v,20))
 }
 row('hour','选择时段',presets.indexOf(day.hour),['清晨','正午','黄昏','夜晚'],96)
 row('weather','天气',day.weather,seasons,192)
 row('rate','时间流速',speeds.indexOf(day.speed),['暂停','正常 · 12 分钟','加快 · 2 分钟'],288)
 txt(friends.size===12?'荔园好朋友  ·  12 / 12':'已遇见  '+friends.size+' / 12 位同学',x+27,y+405,19,paper,640)
 btn('done','回到校园',x+w-187,y+379,161,53,true,22)
}

let myUmbrella
function parasol(parent,z,color){
 const umbrella=group(parent,.23,.231,z)
 solid(umbrella,'tube',black,0,0,.476,.012,.012,1.15)
 const canopy=new T.Mesh(new T.ConeGeometry(.83,.31,12).rotateX(PI/2),new T.MeshStandardMaterial({color:color,side:T.DoubleSide,flatShading:true}))
 umbrella.add(canopy);canopy.position.z=.937
 for(let j=0;j<12;j++){
  let a=TAU*j/12;pipe(umbrella,white,[0,0,1.1],[.83*sin(a),.83*cos(a),.785],.009)
 }
 oval(umbrella,navy,0,0,1.115,.041,.041,.04)
 return umbrella
}
