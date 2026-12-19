const suits=['起始套','职业套','梦幻套'],perfectTime=.24,stunTime=2.6
const honorKey='ly-guardian-07'
let honors={best:0,count:0,last:''},honorSaved=true
try{
 const x=JSON.parse(playerStore.getItem(honorKey))
 if(x&&Number.isSafeInteger(x.best)&&x.best>=0&&Number.isSafeInteger(x.count)&&typeof x.last==='string')honors=x
}catch{honorSaved=false}
function fitGear(q,wave,practice){
 const tier=min(2,wave-1)
 Object.assign(q,{wave,practice,gear:tier,guardAt:-10,holdUntil:-1,held:false,lastPress:-10,blockedAt:-10,perfectAt:-10,redHit:-10,
  pulseAt:-10,powerCD:0,pulsed:true,perfects:0,blocks:0,swings:0,redDodges:0,broken:0,paid:false,
  chase:min(5.6,3.22+.23*(wave-1)),damage:min(68,34+3*(wave-1))})
 q.hero.hp=q.hero.cap=[100,150,185][tier];q.hero.tier=tier;q.hero.guarding=false
 q.beast.hp=q.beast.cap=140+45*(wave-1);q.beast.stun=0;q.beast.tier=tier
 return q
}
function startWave(wave,practice,site=duel.site){
 const rival=duel.practiceRival
 resetInput();duel=encounter('rise',wave,practice,site)
 duel.practiceRival=rival;duel.beast.species=practice?rival:(wave-1)%3
 riftSound.unlock();riftSound.sound('charge')
}
function awardName(q){
 if(q.beast.hp>0)return q.perfects?'迎光而上':'不屈挑战者'
 if(q.redDodges&&q.perfects)return '赤光破晓者'
 if(q.redDodges)return '踏影而行'
 if(q.perfects)return '白光守卫'
 return ['初代守护者','钢铁之心','梦幻先锋'][q.gear]
}
function saveHonor(q){
 if(q.paid||q.practice)return
 if(q.win&&q.wave>=3&&q.perfects&&q.redDodges){shop().parry=true;saveLog()}
 q.rescue=q.win&&!honors.best
 q.paid=true;honors.count++;honors.last=q.title
 if(q.win){honors.best=max(honors.best,q.wave);honors.site=nextArena(q.site)}
 try{playerStore.setItem(honorKey,JSON.stringify(honors))}catch{honorSaved=false}
}
function guardDown(q){
 if(q.toss||!q.gear||q.held||q.inv>0||q.phase!=='fight'||q.paused)return
 q.held=true;q.hero.guarding=true;q.holdUntil=q.t+perfectTime
 // Only a fresh press opens the parry window. Holding never refreshes it.
 q.guardAt=q.t-q.lastPress>=.36?q.t:-10;q.lastPress=q.t
 q.hero.move=null;q.queued=0
}
function guardUp(q,hard=false){
 q.held=false
 if(hard){q.guardAt=-10;q.holdUntil=-1;q.hero.guarding=false}
}
function resolveStrike(q,audio){
 const b=q.beast,h=q.hero,m=b.move,p=q.target
 m.hit=true
 const dodge=q.inv>0||outsideHit(q,m)
 if(!dodge&&!m.red&&h.guarding){
  q.blocks++;q.blockedAt=q.t
  if(q.t-q.guardAt<=perfectTime+1e-8){
   q.perfects++;q.perfectAt=q.t;q.stop=.107
   b.stun=stunTime;b.move=null;b.stride=0;b.flinch=0;q.wait=stunTime+.38
   burst(q,h.x+sin(h.yaw)*1.59,h.y+4.41,h.z+cos(h.yaw)*1.59,0xffffff,1.51)
   if(audio){fishTone([988,1319,1976]);riftSound.sound('charge',.33)}
  }else{
   burst(q,h.x,4.59,h.z,0x54ecff,.82)
   if(audio)riftSound.sound('step',.72)
  }
  replenish(q,2,audio)
  return
 }
 const radius=m.tech==='charge'?2.28:m.tech==='echo'?3.05:m.red?4.12:3.54
 impactPit(q,p.x,p.z,radius)
 slamWalls(q,p.x,p.z,radius,audio)
 burst(q,p.x,1.4,p.z,m.red?0xff1239:0xffc538,1.52)
 if(audio)riftSound.sound('quake',.85)
 if(dodge){didDodge(q,m.red,audio);return}
 if(m.red){q.redHit=q.t;guardUp(q,true)}
 h.hp=max(0,h.hp-(m.red?q.damage+22:m.tech==='echo'?round(q.damage*.57):q.damage));h.flinch=.36;h.move=null
 const [dx,dz]=aimVector(b,h,0,0)
 smash(q,firstWall(q,h.x,h.z,dx,dz,1.46,1.32),'knockback',audio)
 h.x+=dx*1.46;h.z+=dz*1.46;lowHealth(q)
}
function castPulse(q,audio,dx=0,dz=0){
 if(q.toss||q.gear<2||q.powerCD>0||q.held||q.hero.move?.kind==='dash'||q.paused||q.phase!=='fight')return
 guardUp(q,true);q.hero.move=null;startMove(q.hero,'nova',.76,.21)
 q.powerCD=4;q.pulseAt=q.t;launchWave(q,dx,dz)
 if(audio)riftSound.sound('rise',.66)
}
function hitPulse(q,audio){
 const b=q.beast
 q.stop=.08;b.hp=max(0,b.hp-(q.cast.power?80:53));b.flinch=.28;q.blows++
 if(q.site===3)arenaBreak(q)
 burst(q,b.x,4.4,b.z,0xffcc6b,1.82)
 if(audio)riftSound.sound('nova',.67)
}
function makeGear(root){
 const all=group(root),shield=group(all),flash=group(all),aura=group(all),stun=group(all),pulse=group(all)
 function disc(parent,r1,r2,c,op=1,n=64){
  const o=new T.Mesh(new T.RingGeometry(r1,r2,n),new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,side:T.DoubleSide,depthWrite:false}))
  parent.add(o);return o
 }
 function mist(parent,c,s){
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fff');g.addColorStop(.23,'#ffffffbb');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),color:c,depthWrite:false,blending:T.AdditiveBlending}))
  o.scale.setScalar(s);parent.add(o);return o
 }
 const cyan=0x68faff
 disc(shield,0,2.42,0x4afaff,.235,6)
 disc(shield,2.35,2.48,cyan,1,6);disc(shield,1.98,2.04,0xeaffff,.91,6)
 disc(shield,.82,.95,cyan,1,6)
 const glow=mist(flash,0xffffff,11)
 glow.material.depthTest=false;glow.renderOrder=4
 const shock=disc(flash,1.94,2.03,0xffffff)
 const rays=[]
 for(let i=0;i<18;i++){
  let o=new T.Mesh(new T.PlaneGeometry(.064+i%3*.034,1.6+i%5*.43),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,side:T.DoubleSide}))
  const a=TAU*i/18
  flash.add(o);o.position.set(-sin(a)*3.37,cos(a)*3.37,0);o.rotation.z=a;rays.push(o)
 }
 const ruby=mist(aura,0xff0024,15);ruby.material.depthTest=false;ruby.renderOrder=2
 for(let i=0;i<3;i++){
  let o=disc(aura,3.21,3.3,0xff0925);o.rotation.x=1.33;o.rotation.y=i*PI/3
  o.position.y=-i*.64
 }
 for(let i=0;i<5;i++){
  const node=group(stun,1.53*cos(TAU*i/5),0,1.53*sin(TAU*i/5))
  const o=new T.Mesh(new T.OctahedronGeometry(.26),new T.MeshBasicMaterial({color:i%2?0xffffff:0xffec7a}))
  o.scale.y=1.61;node.add(o)
 }
 const towers=[]
 for(let i=0;i<3;i++){
  let p=group(all,[-10,10,0][i],0,[-9,-9,-14][i]),segments=[]
  for(let j=0;j<6;j++){
   const f=group(p,0,j*1.12+.6,0)
   cub(f,0x403b77,0,0,0,2.72,1,2.59)
   cub(f,0x9ceefe,0,.5,0,2.89,.13,2.81)
   for(let k=-1;k<=1;k++)cub(f,0x53cced,k*.83,0,1.302,.58,.54,.038)
   cub(f,0x83dafa,(i===0?1:-1)*1.37,0,0,.034,.54,2.18)
   segments.push(f)
  }
  towers.push({p,segments})
 }
 const front=disc(pulse,1.7,1.84,0xfff3ae)
 const heart=mist(pulse,0xffb641,7.4)
 const core=new T.Mesh(new T.SphereGeometry(1.1,20,14),new T.MeshBasicMaterial({color:0xfff9ca}));pulse.add(core)
 const wake=new T.Mesh(new T.CylinderGeometry(.57,.08,1,16),new T.MeshBasicMaterial({color:0xffcf56,transparent:true,opacity:.86}))
 pulse.add(wake);wake.rotation.x=PI/2
 return {all,shield,flash,glow,rays,shock,stun,aura,ruby,pulse,wake,front,towers}
}
function drawGear(m,q,t,scale,closing){
 const h=q.hero,b=q.beast,warn=(b.move?.red||b.move?.snatch)&&!b.move.hit,dp=q.t-q.perfectAt
 m.all.visible=scale>.05&&!closing
 if(!m.all.visible)return
 const hx=h.x+sin(h.yaw)*1.83,hz=h.z+cos(h.yaw)*1.83
 m.shield.visible=h.guarding&&dp>.41
 m.shield.position.set(hx,h.y+4.23,hz+.54);m.shield.rotation.y=h.yaw*.60
 m.flash.visible=dp>=0&&dp<.53
 if(m.flash.visible){
  m.flash.position.set(hx,h.y+4.49,hz+1.12)
  m.flash.rotation.z=.64*dp;m.flash.scale.setScalar(.48+1.97*dp)
  m.glow.material.opacity=clamp(1.61-3.32*dp)
  for(let r of [...m.rays,m.shock])r.material.opacity=clamp(1.63-3*dp)
 }
 m.stun.visible=b.stun>0
 m.stun.position.set(b.x,b.y+7.28,b.z);m.stun.rotation.y=t*4
 m.aura.visible=!!warn
 if(warn){
  for(const part of m.aura.children)part.material.color.set(b.move.snatch?0xca52ff:0xff0925)
  m.aura.position.set(b.x,b.y+5,b.z)
  m.aura.rotation.y=t*3.5;m.ruby.material.opacity=.39+.16*sin(11*t)
 }
 const cast=q.cast
 m.pulse.visible=!!cast&&(!cast.done||q.t-cast.ended<.17)
 if(m.pulse.visible){
  const a=q.t-q.pulseAt,s=cast.done?clamp(1-(q.t-cast.ended)/.17):clamp(a/.19)
  m.pulse.position.set(cast.x+cast.dx*cast.d,cast.y,cast.z+cast.dz*cast.d)
  m.pulse.rotation.y=atan2(cast.dx,cast.dz)
  m.front.scale.setScalar(.76+sin(8*a)*.27)
  const length=min(12,cast.d)
  m.wake.position.z=-length/2;m.wake.scale.y=length
  m.pulse.scale.setScalar(s)
 }
 m.towers.forEach(({p,segments},i)=>{
  const broken=q.fractures.find(e=>e.id===i),k=broken?clamp((q.t-broken.at)/.98):0
  p.visible=!q.site&&q.gear===2&&(!broken||k<1)
  p.scale.setScalar(scale)
  if(!p.visible)return
  segments.forEach((f,j)=>{
   let v=broken?k:0
   f.position.set(sin(j*2.13)*v*2,(j*1.12+.6)*(1-v*v)+sin(v*PI)*1.3,cos(j*3)*v)
   f.rotation.set(j*.263*v,j*.92*v,-j*.23*v);f.scale.setScalar(1-v*v)
  })
 })
}
