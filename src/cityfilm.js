// Use ordinary combat ticks and real hit tests for each staged excerpt.
// No interactive player stats or inventory are mutated by these replays.
const cityFilm=(()=>{
 const labels=[
  ['镜城   /   近身投掷','抓住它，扔出去！','方向键或摇杆，决定怪兽飞向哪边。'],
  ['街区   /   撞击','整座楼都在震','撞上外墙，碎片和楼板一起落下。'],
  ['烬脊兽   /   紫光擒抱','等一下，它也会这招？','紫光亮起，快闪开。'],
  ['反摔   /   地形破坏','这回，飞出去的是我','落地砸坑，撞楼再受一击。'],
  ['饰品   /   风羽','让它扑个空','闪过这一击，回复 8% 生命。'],
  ['饰品   /   玉盾','白光，刚刚好','成功格挡回复 6%，完美格挡回复 12%。'],
  ['苍翎   /   力量模式','半血，换我反击！','启动力量模式，伤害提升 50%。'],
  ['梦幻套   /   发波','瞄准这一条线','能量波穿过怪兽，击中路径上的楼。'],
  ['设计教学楼   /   镜像回廊','换个角度，送它上楼','投向左翼，另外两段依然完整。'],
  ['镜像荔园   /   决胜','这一拳，守住荔园','裂缝闭合，一切恢复如初。']
 ]
 let shown
 function sample(key,t){
  const name='replay-'+key
  if(!tracks.has(name)){
   const cache=[],q=encounter('fight',key==='block'?2:3,true,key.startsWith('school')?1:4)
   q.charms=3;q.hero.x=-2.23;q.hero.z=0;q.beast.x=2.11;q.beast.z=0;q.wait=7
   if(['counter','dodge','block'].includes(key))q.wait=.14
   if(key==='counter')q.swings=1
   if(['power','dodge','block','beam','finish'].includes(key)){q.hero.hp=72;lowHealth(q)}
   if(key==='beam'||key==='finish'){ignite(q,false);q.powerAt=-5;q.fx=[]}
   if(key==='beam'){q.hero.x=-6;q.beast.x=4.55;q.beast.stun=.42}
   if(key==='finish')q.beast.hp=16
   if(key==='schoolToss'){q.hero.x=-3.61;q.beast.x=-.11;q.hero.z=-1.3}
   for(let j=0;j<=468;j++){
    if(j===8&&key==='throw')beginToss(q,false,1,0)
    if(j===9&&key==='schoolToss')beginToss(q,false,-.57,-1)
    if(j===27&&key==='schoolWave')castPulse(q,false,0,-1)
    if(j===106&&key==='dodge')dashHero(q,-PI*.5)
    if(j===111&&key==='block')guardDown(q)
    if(j===149&&key==='block')guardUp(q)
    if(j===64&&key==='power')ignite(q,false)
    if(j===29&&key==='beam')castPulse(q,false,1,0)
    if(j%2===0)cache.push(JSON.stringify(q))
    if(q.phase==='fight')duelTick(q,1/120,0,0,key==='finish'&&j>51)
    else finishTick(q,1/120)
   }
   tracks.set(name,cache)
  }
  return JSON.parse(tracks.get(name)[clamp(round(t*60),0,234)])
 }
 function cameraAt(t){
  const i=floor(t/2.5),v=t/2.5-i
  setFilm(17.7,t)
  if(i>=10){
   const q=encounter('gate',3,true,4)
   q.t=t;drawRealm(q,t);studentModel.root.visible=false
   const u=(t-25)/5
   mirrorView([9-16*u,24+8*u,29+u*9],[0,8,-3],portrait?49:46)
   return
  }
  const [key,at,duration]=[
   ['throw',.02,1.15],['throw',1.13,1.93],['counter',0,1.39],['counter',1.39,1.99],
   ['dodge',.04,1.85],['block',.31,1.33],['power',0,1.79],['beam',.13,1.87],
   ['schoolToss',.02,2.27],['finish',.02,2.48]
  ][i]
  const q=shown=sample(key,at+duration*v),h=q.hero,b=q.beast
  drawRealm(q,t)
  const x=(h.x+b.x)*.5,z=(h.z+b.z)*.5,pr=portrait
  const amp=q.shake*sin(t*84)
  let eye=[x+3-5*v,6+3*v,z+(pr?22:18)],target=[x,5.44+amp,z],fov=pr?52:45
  if(i===0||i===3){
   eye=[x+(i?-3:3)*(1-2*v),6.3+v*4,z+(pr?25:21)]
   target=[x,6.43+amp,z]
  }
  if(i===1){eye=[1+5*v,11+6*v,pr?21:17];target=[8,5.8,-1]}
  if(i===2){eye=[-6+v*5,5.6+1.7*v,pr?19:16];target=[0,5.27,0]}
  if(i===4){eye=[x+3-v*6,13-v*4,pr?24:19];target=[x,4.33+amp,0]}
  if(i===6){eye=[-5+v*5,4.5+3*v,pr?15:13];target=[-2.21,5.68,0]}
  if(i===7){eye=[-3+8*v,9.3,pr?29:23];target=[1.6,5.1,0]}
  if(i===8){eye=[-3-4*v,9+6*v,pr?25:22];target=[-4,6.62,-5]}
  mirrorView(eye,target,fov)
 }
 return {cameraAt,labels,sample,life:()=>shown?.hero.hp}
})()
