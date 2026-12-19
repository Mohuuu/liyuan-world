// Collision shapes and the city renderer share metre coordinates in the combat frame.
// cx/cz are horizontal, y is the height above the arena origin.
const cityLots=[]
function lot(x,z,w,d,floors){return {x,z,w,d,floors,h:floors*1.32+.4}}
for(const s of [-1,1]){
 for(const j of [-2,-1,0,1,2])cityLots.push(lot(s*13.2,j*6.43,4.6,j===0?5.6:5.21,[13,8,10,14,9][s*j+2]))
 for(let j=-1;j<=1;j++)cityLots.push(lot(j*7,s*18.44,5.85,4.2,[13,8,15][j+1]))
}
const locations=[
 [[-10,-9],[10,-9],[0,-14]].map(([x,z])=>({x,z,w:2.83,d:2.74,h:6.81})),
 [{x:0,z:-12.75,w:9.1,d:4.52,h:12.7},{x:-10.05,z:-12.2,w:10.6,d:4.52,h:15.6},{x:10.05,z:-12.2,w:10.6,d:4.52,h:15.6}],
 [],[],cityLots
]
function charmsFor(mask){return Number.isInteger(mask)&&mask>=0&&mask<=6?mask:3}
function combatKit(){
 return {charms:charmsFor(honors.trinkets),throwCD:0,toss:null,heals:0,healAt:-5,powerAt:-5,ready:false,cast:null,
  throws:0,caught:0,impactAt:-5,prompt:'',promptUntil:0}
}
function equip(q,id){
 if(q.phase!=='gate'||![1,2,4].includes(id))return
 const bits=q.charms^id
 if(bits===7){q.changeAt=q.t;return}
 q.changeAt=null
 honors.trinkets=q.charms=bits
 try{playerStore.setItem(honorKey,JSON.stringify(honors))}catch{honorSaved=false}
}
function tell(q,s){q.prompt=s;q.promptUntil=q.t+1.05}
function lowHealth(q){
 if(q.hero.hp>0&&q.hero.hp*2<=q.hero.cap)q.ready=true
}
function ignite(q,audio){
 lowHealth(q)
 if(q.phase!=='fight'||q.paused||q.toss||q.hero.power)return
 if(!q.ready){tell(q,'生命降至一半时解锁');return}
 const h=q.hero
 h.power=true;q.powerAt=q.t;q.stop=.12
 burst(q,h.x,h.y+.65,h.z,0xff7828,1.92)
 if(audio){riftSound.sound('charge',.72);fishTone([392,587,784])}
}
const boosted=(q,n)=>round(n*(q.hero.power?1.5:1))
function replenish(q,trigger,audio){
 const h=q.hero
 if(!(q.charms&trigger)||!h.hp||h.hp>=h.cap)return
 const amount=min(h.cap-h.hp,round(h.cap*(trigger===1?.08:q.perfectAt===q.t?.12:.06)))
 q.healAt=q.t;q.heal=amount;h.hp+=amount;q.heals+=amount
 if(audio)fishTone([659,987])
}
function didDodge(q,red,audio){
 if(q.site===2)q.cool=max(0,q.cool-.65)
 q.dodges++;q.dodgeAt=q.t
 if(red)q.redDodges++
 if(q.inv>0)replenish(q,1,audio)
}
// Sweep along the actual segment so a thin wall cannot be skipped at low frame rates.
function firstWall(q,x,z,dx,dz,len,pad=0,y=4.6){
 let best=null
 const list=q.site===0&&q.gear<2?[]:locations[q.site]
 for(let i=0;i<list.length;i++){
  if(q.fractures.some(f=>f.id===i))continue
  const wall=list[i]
  if(wall.h+pad<y||y+pad<0)continue
  let enter=0,exit=len
  for(const [delta,vel,r] of [[wall.x-x,dx,wall.w/2+pad],[wall.z-z,dz,wall.d/2+pad]]){
   if(abs(vel)<1e-7){if(abs(delta)>r){exit=-1;break}}
   else{
    const a=(delta-r)/vel,b=(delta+r)/vel
    enter=max(enter,min(a,b));exit=min(exit,max(a,b))
   }
  }
  if(enter<=exit&&(!best||enter<best.dist))best={id:i,dist:enter,x:x+dx*enter,z:z+dz*enter}
 }
 return best
}
function smash(q,hit,why,audio){
 if(!hit||q.fractures.some(f=>f.id===hit.id))return false
 const {id,x,z}=hit
 q.fractures.push({id,x,z,at:q.t,why})
 q.broken=q.fractures.length
 burst(q,x,4.3,z,0xffb247,1.34)
 if(audio)riftSound.sound('quake',.54)
 return true
}
function slamWalls(q,x,z,r,audio){
 if(!q.site&&q.gear<2)return
 locations[q.site].forEach((o,id)=>{
  const px=clamp(x,o.x-o.w/2,o.x+o.w/2),pz=clamp(z,o.z-o.d/2,o.z+o.d/2)
  if(hypot(px-x,pz-z)<=r)smash(q,{id,x:px,z:pz},'quake',audio)
 })
}
function avoidWalls(q,a){
 if(!q.site&&q.gear<2)return
 locations[q.site].forEach((o,id)=>{
  if(q.fractures.some(f=>f.id===id))return
  const rx=o.w/2+1.13,rz=o.d/2+1.13,dx=a.x-o.x,dz=a.z-o.z
  if(abs(dx)>=rx||abs(dz)>=rz)return
  if(rx-abs(dx)<rz-abs(dz))a.x=o.x+(dx<0?-rx:rx)
  else a.z=o.z+(dz<0?-rz:rz)
 })
}
function impactPit(q,x,z,r){
 if(q.pits.length>=24){q.pits=q.pits.slice(1)}
 q.pits.push({x:clamp(x,-10.58,10.58),z:clamp(z,-15.7,15.7),time:q.t,r})
}
function aimVector(a,b,dx,dz){
 if(hypot(dx,dz)<.21){dx=b.x-a.x;dz=b.z-a.z}
 const length=hypot(dx,dz)||1
 return [dx/length,dz/length]
}
function launchWave(q,dx=0,dz=0){
 const h=q.hero,b=q.beast,[vx,vz]=aimVector(h,b,dx,dz)
 h.yaw=atan2(vx,vz)
 q.cast={x:h.x,z:h.z,y:h.y+4,dx:vx,dz:vz,d:0,hit:false,done:false,power:h.power}
}
function travelWave(q,audio){
 const s=q.cast
 if(!s||s.done||q.t-q.pulseAt<.21)return
 const b=q.beast,prev=s.d,reach=min(39,(q.t-q.pulseAt-.21)*60)
 const wall=firstWall(q,s.x+prev*s.dx,s.z+prev*s.dz,s.dx,s.dz,reach-prev,.42,s.y)
 s.d=wall?prev+wall.dist:reach
 const tx=b.x-s.x,tz=b.z-s.z
 const at=clamp(s.dx*tx+s.dz*tz,prev,s.d)
 if(q.phase==='fight'&&!s.hit&&hypot(tx-s.dx*at,tz-s.dz*at)<=2.08&&abs(b.y+b.lift+3.72-s.y)<3.65){
  s.hit=true;hitPulse(q,audio)
 }
 if(wall)smash(q,wall,'wave',audio)
 if(wall||reach>=39){s.done=true;s.ended=q.t}
}
function beginToss(q,enemy,dx=0,dz=0,audio=false){
 if(q.toss||q.paused||q.phase!=='fight')return false
 const a=enemy?q.beast:q.hero,v=enemy?q.hero:q.beast
 if(!enemy){
  if(v.lift>1.8){tell(q,'等夜鸢落地再抓！');return false}
  if(q.throwCD>0){tell(q,'投掷冷却中');return false}
  if(v.move&&!v.move.hit&&(v.move.red||v.move.snatch)){tell(q,'先闪开这次攻击');return false}
  if(hypot(a.x-v.x,a.z-v.z)>5.65){tell(q,'再靠近一点，才能抓住对手');return false}
  if(a.move?.kind==='dash')return false
  q.throwCD=4.6;q.throws++
 }else q.caught++
 guardUp(q,true);q.inv=0;q.queued=0
 const [vx,vz]=aimVector(a,v,dx,dz),dir=atan2(vx,vz)
 q.toss={enemy,age:0,dx:vx,dz:vz,fromX:v.x,fromZ:v.z,start:atan2(v.x-a.x,v.z-a.z),dir,landed:false,drop:0}
 for(const who of [a,v]){
  who.move=null;who.stride=0;who.age=0;who.flinch=0;who.stun=0;who.lift=0
 }
 if(audio)riftSound.sound('swing',.55)
 return true
}
function throwStep(q,dt,audio){
 const f=q.toss,a=f.enemy?q.beast:q.hero,v=f.enemy?q.hero:q.beast
 f.age+=dt
 const t=f.age,raise=ease(t/.44),spin=ease((t-.17)/.38),release=.55
 const angle=f.start+atan2(sin(f.dir-f.start),cos(f.dir-f.start))*spin
 a.yaw=angle;a.hoist=t<release?raise:1-ease((t-release)/.42)
 a.hurl=ease((t-.36)/.21)*(1-ease((t-.62)/.38))
 v.yaw=f.dir+PI
 if(t<release){
  const pull=ease(t/.25)
  v.x=lerp(f.fromX,a.x+sin(angle)*(3.06-raise*1.06),pull)
  v.z=lerp(f.fromZ,a.z+cos(angle)*(3.06-raise*1.06),pull)
  v.lift=raise*4.05;v.roll=raise*1.28
  return
 }
 if(!f.launched){
  f.launched=true;f.x=a.x;f.z=a.z
  f.range=16.6+(a.power?3:0)
  const boundary=(c,d,r)=>abs(d)<.00001?100:((d<0?-r:r)-c)/d
  f.range=max(0,min(f.range,boundary(f.x,f.dx,10.2),boundary(f.z,f.dz,15)))
  f.distance=0
  if(audio)riftSound.sound('dash',.62)
 }
 if(!f.landed){
  // Include the two metres between the thrower and the release point.
  const dist=min(f.range,2+(t-release)*21),k=clamp((dist-2)/max(.01,f.range-2))
  const hit=firstWall(q,f.x+f.distance*f.dx,f.z+f.distance*f.dz,f.dx,f.dz,dist-f.distance,1.52,2.65+v.lift)
  f.distance=hit?f.distance+hit.dist:dist
  v.x=f.x+f.dx*f.distance;v.z=f.z+f.dz*f.distance
  v.lift=(4.05+7*k)*(1-k);v.roll=1.28+.83*sin(k*PI)
  if(hit||dist>=f.range){
   const crashed=smash(q,hit,'throw',audio)
   f.landed=true;f.drop=t;f.high=v.lift;f.crash=crashed
   if(crashed){q.stop=.085;q.shake=.31}
  }
 }
 if(f.landed){
  const age=t-f.drop
  v.lift=f.high*(1-clamp(age/.22)**2)
  v.roll=1.3*(1-ease((age-.15)/.41))
  if(age>=(f.high>.3?.22:0)&&!f.damaged){
   f.damaged=true
   const n=f.enemy?round(q.damage*.62)+(f.crash?9:0):boosted(q,19+(f.crash?12:0)+(q.charms&4?8:0))
   v.hp=max(0,v.hp-n);lowHealth(q)
   if(!f.enemy)q.blows++
   q.impactAt=q.t;impactPit(q,v.x,v.z,f.crash?4.1:3.08)
   burst(q,v.x,1.41,v.z,q.site===2?0x66edff:0xffb544,1.8)
   tell(q,(f.crash?'撞楼':'重摔')+'   −'+n)
   if(audio)riftSound.sound('quake',.89)
  }
  if(age>.56){
   v.roll=v.lift=a.hoist=a.hurl=0;v.flinch=.24
   q.toss=null;q.wait=f.enemy?1.16:.65
  }
 }
 v.y=level(q,v.x,v.z)
}

const rivals=['烬脊兽','潮钳','夜鸢']
function signature(q){return q.beast.species&&q.swings%3===0}
function windup(q,red,snatch,sound){
 const b=q.beast,h=q.hero,tech=signature(q)?(b.species===1?'charge':'dive'):''
 const delay=tech==='dive'?1.48:tech==='charge'?1.18:snatch?1.03:red?.96:max(.71,.98-.032*(q.wave-1))
 startMove(b,'quake',delay+.69,delay)
 const [vx,vz]=aimVector(b,h,0,0)
 Object.assign(b.move,{red,snatch,tech,x:b.x,z:b.z,vx,vz,travel:max(0,hypot(h.x-b.x,h.z-b.z)-2.75)})
 b.yaw=atan2(vx,vz);q.swings++
 q.target={x:h.x,z:h.z};q.wait=tech?delay+1.44:max(1.88,2.49-(q.wave-1)*.07)
 if(sound){
  if(tech)fishTone(tech==='charge'?[234,175,131]:[932,1318,1760])
  if(snatch)fishTone([311,415,622])
  if(red)fishTone([330,247,165])
  riftSound.sound('growl',.54)
 }
}
function specialMotion(q,sound){
 const b=q.beast,m=b.move,v=clamp(b.age/m.contact),air=m.tech==='dive'
 const slide=ease((v-(air?.51:.66))/(air?.49:.34))
 b.x=m.x+m.vx*m.travel*slide;b.z=m.z+m.vz*m.travel*slide
 b.lift=air?5.2*ease(v/.37)*(1-ease((v-.72)/.28)):0
 if(slide>0&&!m.launch){
  m.launch=true;if(sound)riftSound.sound('dash',.85)
 }
 if(!air&&slide>0&&b.age>(m.trailAt||0)){
  m.trailAt=b.age+.083
  q.fx.push({x:b.x,y:b.y+.15,z:b.z,c:0x53fff8,size:.48,time:q.t})
  if(q.fx.length>6)q.fx.shift()
 }
}
// The crab hits a lane. The owl's marker remains where it first spotted the player.
function outsideHit(q,m){
 const p=q.target,h=q.hero
 if(m.tech==='charge'){
  const x=h.x-m.x,z=h.z-m.z,k=clamp(x*m.vx+z*m.vz,0,m.travel+2.75)
  return hypot(x-k*m.vx,z-k*m.vz)>2.28
 }
 return (!m.red||!!m.tech)&&hypot(h.x-p.x,h.z-p.z)>(m.tech==='echo'?3.05:4.26)
}
function afterDive(q,m,sound){
 if(m.tech!=='dive'||q.beast.stun>0||!q.hero.hp)return
 const b=q.beast
 startMove(b,'quake',1.64,1.08)
 b.move.tech='echo';b.move.red=false
 q.target={x:q.hero.x,z:q.hero.z};q.wait=2.32
 if(sound)fishTone([784,587])
}
