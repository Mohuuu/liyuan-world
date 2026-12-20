const total=loopPath.length,mod=(x,n=total)=>(x%n+n)%n,turn=a=>atan2(sin(a),cos(a))
function onRoad(k){
 let f=floor(k),t=k-f,a=loopPath[mod(f)],b=loopPath[mod(f+1)]
 return V(lerp(a[0],b[0],t),lerp(a[1],b[1],t),.076)
}
function bearing(k){
 const v=onRoad(k+3).sub(onRoad(k-3));return atan2(v.x,v.y)
}
const platforms=[]
let line=0,station=0,halt=6,exitAt=-1,studentModel,coach
function initTraffic(){
 studentModel=student();coach=shuttle()
 for(const [name,k] of stops){
  let p=onRoad(k),dir=bearing(k),o
  for(let side of [1,-1])for(let d of [3.55,2.95,2.33]){
   const x=p.x+side*cos(dir)*d,y=p.y-side*sin(dir)*d
   if(terrain(x,y)<3&&!o)o={name,k,x,y,side,dir,z:.086}
  }
  if(!o)throw Error('Station '+name)
  platforms.push(o);stopSign(o)
 }
}
function busPose(k){
 let p=onRoad(k)
 coach.root.position.copy(p);coach.root.rotation.z=-bearing(k)
 coach.wheels.forEach(w=>w.rotation.x=-k*.5/.332)
}
function platformDist(o){return hypot(o.x-state.x,o.y-state.y)}
function nearby(){return platforms.findIndex(o=>platformDist(o)<12)}
function nearestStop(){
 let best=0;for(let j=1;j<6;j++)if(platformDist(platforms[j])<platformDist(platforms[best]))best=j
 return best
}
function stationJump(i){
 resetInput();stopRoute()
 let o=platforms[i],p=onRoad(o.k-6.3)
 Object.assign(state,{page:'play',air:false,ride:false,aboard:false,first:false,hop:0,x:p.x+o.side*cos(o.dir)*2.55,y:p.y-o.side*sin(o.dir)*2.55,z:1.83,yaw:o.dir-.67*o.side,tilt:-.22,speed:0,walk:0,spin:0,lean:0,heading:o.dir})
 if(terrain(state.x,state.y)>4){state.x=o.x-sin(o.dir)*.94;state.y=o.y-cos(o.dir)*.94}
 state.z=terrain(state.x,state.y)/6+1.75
 line=o.k;station=i;halt=7;exitAt=-1;note('已到站台  ·  点击「上车」搭乘 L1')
}
function board(i){
 if(i<0){openStops();return}
 resetInput();stopRoute();station=i;line=stops[i][1];halt=1.25;exitAt=-1
 Object.assign(state,{aboard:true,ride:false,speed:0,air:false,first:false,yaw:-.38,tilt:-.264,lean:0})
 note('L1 校园环线   ·   下一站 '+stops[(i+1)%6][0])
}
function offBus(){
 stationJump(station);halt=2.2;note('已下车  ·  '+platforms[station].name)
}
function busAction(){
 if(!state.aboard){board(nearby());return}
 if(halt>0)offBus()
 else{exitAt=exitAt<0?(station+1)%6:-1;note(exitAt<0?'已取消下车':'到站下车  ·  '+stops[exitAt][0])}
}
function stepBus(dt){
 let next=(station+1)%6,k=stops[next][1]
 if(halt>0)halt=max(0,halt-dt)
 else{
  const gap=mod(k-line),speed=min(21,4+mod(line-stops[station][1])*.65,4+gap*.55)
  if(gap<=dt*speed+.01){
   station=next;line=k;halt=4
   if(state.aboard){
    if(exitAt===next)offBus()
    else note('到站  ·  '+stops[next][0])
   }
  }else line=mod(line+speed*dt)
 }
 if(state.aboard){const p=onRoad(line);state.x=p.x;state.y=p.y;state.z=1.85}
}
let goal=-1,field=null,trail=[],targetDist=0,wayClock=0,wayToken=0
function stopRoute(){sunsetRoute=false;goal=-1;field=null;trail=[];wayToken++}
async function navigate(i){
 if(!state.z||state.air||state.aboard)jump(0)
 resetInput();state.page='play';stopRoute()
 let n=wayToken
 note('规划路线  ·  '+spots[i][0])
 const bytes=Uint8Array.from(atob(paths[i]),c=>c.charCodeAt(0))
 const buf=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(n!==wayToken)return
 goal=i;field=new Uint8Array(buf);until=0;trace()
}
function trace(){
 if(goal<0)return
 wayClock=elapsed+.21
 let cell=idx(state.x,state.y),len=0
 trail=[[state.x,state.y]]
 const [,tx,ty]=spots[goal]
 if(hypot(tx-state.x,ty-state.y)<8){const sun=sunsetRoute&&goal===8;visit(goal);stopRoute();if(sun)lakeEvening();else note('已到达目的地');return}
 while(len<15000){
  const d=field[cell]
  if(d===4)break
  if(d>3||d===undefined){note('请回到地面重新导航');stopRoute();return}
  cell+=d===0?1:d===1?-1:d===2?3200:-3200
  if(++len%5===0)trail.push([(cell%3200)/2-1050,1050-floor(cell/3200)/2])
 }
 trail.push([tx,ty]);targetDist=0
 for(let k=1;k<trail.length;k++)targetDist+=hypot(trail[k][0]-trail[k-1][0],trail[k][1]-trail[k-1][1])
}
