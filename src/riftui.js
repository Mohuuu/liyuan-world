const midnight='#101833eb',frost='#78fff0',flare='#ff8759'
function portalBtn(k,s,x,y,w,h,active=false,size=22){
 const a=k===hover,c=a?paper:active?frost:midnight
 box(x,y,w,h,15,c)
 txt(s,x+w/2,y+h/2,size,a||active?'#112342':paper,800,'center')
 hit(k,x,y,w,h)
}
function life(a,x,y,w,c,name){
 box(x,y,w,83,16,midnight)
 txt(name,x+19,y+26,22,paper,850);txt(a.hp+' / '+a.cap,x+w-17,y+26,18,c,800,'right')
 box(x+18,y+51,w-36,13,6,'#414866')
 if(a.hp)box(x+18,y+51,(w-36)*a.hp/a.cap,13,6,c)
}
function realmUI(q,demo=false){
 let x=W/2,phase=q.phase,win=q.win
 const exitLabel=suspended?.page==='home'?'返回首页':'返回校园'
 shade(0,0,W,176,'#09113773','#09113700')
 shade(0,H-197,W,197,'#090c2800','#090c28a9')
 if(phase==='gate'){
  if(!q.mode){
   const w=min(544,W-56),a=(W-w)/2,y=H-323
   portalBtn('return',exitLabel,W-188,30,154,60)
   box(a,y,w,286,24,midnight)
   txt('异次元裂缝',a+26,y+47,32,paper,880,'left',serif)
   portalBtn('train','练一招    /    不计分',a+23,y+89,w-46,76,true,25)
   portalBtn('ranked',honors.best?'正式挑战    /    争取荣誉':'正式挑战    /    去接小禾',a+23,y+182,w-46,76,false,24)
   return
  }
  arenaGateUI(q)
  const w=portrait?min(W-45,636):min(516,W*.53),v=H-528
  x=portrait?x:33+w/2
  const l=x-w/2+21
  box(x-w/2,v,w,502,23,midnight)
  if(q.mode==='ranked'){
   txt(arenas[q.site].name+' · '+rivals[(q.wave-1)%3],l,v+38,28,paper,900,'left',serif)
   txt('已过 '+honors.best+' 波',l+w-43,v+38,20,frost,750,'right')
   const warn=q.changeAt!=null&&q.t-q.changeAt<1.6
   txt(warn?'已满两件，点亮起的饰品即可卸下':'战前饰品    /    最多装备两件',l,v+85,19,warn?'#ffb173':'#c1d1ec',740)
   const ww=(w-60)/3
   ;['风羽','玉盾','铁腕'].forEach((name,i)=>{
    const mask=1<<i,on=!!(q.charms&mask),a=l+(ww+9)*i
    box(a,v+110,ww,79,13,on?'#184d59':'#293657')
    txt((on?'✓  ':'')+name,a+ww/2,v+133,21,on?frost:paper,810,'center')
    txt(['闪避 +8%','格挡 +6%','投掷 +8'][i],a+ww/2,v+166,17,on?'#c7fcee':'#c4cde3',680,'center')
    hit('charm'+mask,a,v+110,ww,79)
   })
   portalBtn('enter','第 '+q.wave+' 波   /   '+suits[q.gear]+'    ↗',l,v+206,w-42,64,true,25)
   if(honors.best>0)portalBtn('first','从第 1 波开始',l,v+278,w-42,44,false,18)
   else txt(hand?'靠近投掷  ·  半血后可切换力量模式':'E  近身投掷     R  半血切换力量模式',x,v+304,19,'#ffda94',690,'center')
   portalBtn('modes','←  切换模式',l,v+412,w-42,61)
  }else{
   txt('练一招',l,v+39,28,paper,880)
   portalBtn('modes','←  切换模式',l+w-194,v+13,151,53,false,19)
   const lessons=[
    ['basicLesson','起始套','闪避后出拳','首战推荐'],
    ['parryLesson','职业套','潮钳完美格挡','试穿 · 首战后解锁'],
    ['waveLesson','梦幻套','躲红光再发波','试穿 · 过两波解锁']
   ]
   lessons.forEach(([key,suit,title,tag],i)=>{
    const y=v+82+i*76,on=hover===key||i===0
    box(l,y,w-42,66,14,on?frost:'#293958')
    txt(suit,l+15,y+33,20,on?ink:uiMint,790)
    txt(title,l+104,y+33,22,on?ink:paper,820)
    txt(i&&honors.best>=i?'已解锁':tag,l+w-56,y+33,17,on?ink:'#eace9e',720,'right')
    hit(key,l,y,w-42,66)
   })
   txt('自由练习',l,v+355,18,'#a7bdda',700)
   const span=(w-140)/3
   rivals.forEach((name,i)=>portalBtn('rival'+i,name,l+95+i*span,v+329,span-6,53,i===q.practiceRival,19))
   const cell=(w-32)/3
   ;['basic','pro','red'].forEach((key,i)=>portalBtn(key,suits[i],l+i*cell,v+400,cell-10,66,false,21))
  }
 }else if(phase==='rise'||phase==='close'){
  let fade=phase==='rise'?q.t:1.72-q.t
  if(fade>.36&&fade<1.25)box(0,0,W,H,0,'rgba(198,251,255,'+.29*sin(PI*(fade-.36)/.89)+')')
  txt(phase==='rise'?(q.practice?'自由练习':'第 '+q.wave+' 波')+'   /   '+suits[q.gear]:'裂 缝 闭 合   ·   回 归 校 园',x,H*.81,34,paper,900,'center',serif,12)
  if(phase==='rise')portalBtn('enter','跳过',W-151,32,116,51)
 }else if(phase==='fight'||phase==='finish'){
  if(q.lesson)return lessonHUD(q)
  let w=min(W*.378,428)
  life(q.hero,26,26,w,q.hero.power?'#ffad5a':frost,q.hero.power?'力量模式':suits[q.gear]);life(q.beast,W-26-w,26,w,flare,rivals[q.beast.species||0]+(q.practice?'':' · '+q.wave+'波'))
  if(!demo&&phase==='fight'){
   arenaNotice(q)
   if(q.site===4)cityRadar(q)
  }
  if(!demo)portalBtn('pause','Ⅱ',x-37,38,74,55)
  const danger=q.beast.move?.kind==='quake'&&!q.beast.move.hit
  if(phase==='fight'){
   const grab=danger&&q.beast.move.snatch,red=danger&&q.beast.move.red,perfect=q.t-q.perfectAt,stun=q.beast.stun
   const tech=danger&&q.beast.move.tech
   const hint=tech?(tech==='charge'?'巨钳冲锋':tech==='echo'?'落羽追击':'夜鸢俯冲')+(red?'  ·  躲开红区':q.gear&&q.beast.move.contact-q.beast.age<=perfectTime?'  ·  现在格挡！':tech==='charge'?'  ·  向侧面躲':'  ·  离开光圈'):grab?'紫光擒抱  ·  快闪避！':red?'红光扑击  ·  只能闪避！':danger?(q.gear?(q.beast.move.contact-q.beast.age<=perfectTime?'现在格挡！':'双臂举起  ·  准备格挡'):'金光重击  ·  闪避！'):
    q.toss&&!q.toss.landed?(q.toss.enemy?'被怪兽抓住了':'投掷  ·  破空'):q.t<q.promptUntil?q.prompt:
    q.t-q.powerAt<1.27?'力量模式  ·  伤害 +50%':q.ready&&!q.hero.power?(hand?'力量模式已就绪':'R  启动力量模式'):
    stun>0?(q.site===3&&q.t-(q.fractures.at(-1)?.at??-1)<.86&&perfect>.85?'时间凝滞  ·  ':'完美格挡  ·  硬直 ')+stun.toFixed(1)+' s':q.t-q.redHit<1?'红光破防  ·  请闪避':q.t-q.dodgeAt<.82?'闪避成功！':q.t-q.blockedAt<.67?'格挡成功':q.hero.guarding?'格挡中':
    q.t<2.6?(q.practice?(!q.gear?'闪避后按出拳反击':q.gear===1?'金圈合拢前按格挡':'红光亮起时闪避'):'按住出拳，自动接近对手'):q.t-q.last<.78?q.combo+' 连击':''
   if(hint){
    const w=hint.length>8?337:240,clr=grab?'#8339c3':red?'#bc1230':stun>0?paper:danger?'#ffda73':midnight
    box(x-w/2,130,w,53,24,clr)
    txt(hint,x,157,22,stun>0||danger&&!red&&!grab?'#101941':paper,850,'center')
    if(stun>0)box(x-w/2+16,188,(w-32)*stun/stunTime,6,3,paper)
    if(danger&&!red&&!grab&&q.gear){
     let ww=258,v=q.beast.move
     box(x-ww/2,191,ww,10,5,'#342613');box(x+ww/2-ww*perfectTime/v.contact,191,ww*perfectTime/v.contact,10,4,paper)
     dot(x-ww/2+ww*v.contact**-1*q.beast.age,196,8,'#42e6fc')
    }
   }
   if(q.impact&&q.t-q.impact.at<.41){
    const {n,harm,at}=q.impact
    const py=H*.33-54*(q.t-at)
    txt(['','直拳','横摆','升龙重击'][n]+'   −'+harm,x+min(W*.22,W*.5-250),py,n===3?31:23,n===3?'#ffda64':paper,900,'center',sans,8)
   }
   if(q.t-q.healAt<.96)txt('+'+q.heal+'  回血',112,212-(q.t-q.healAt)*36,26,'#8affbd',820,'center',sans,7)
   if(q.practice)txt('练习',x,101,17,paper,780,'center',sans,6)
   if(hand){
    const j=153,y=H-158
    dot(j,y,98*padRatio(),'#0a174699');dot(j,y,69*padRatio(),'#e0f7ff36');dot(j+joy.x*63*padRatio(),y+joy.y*63*padRatio(),33*padRatio(),frost);hit('joy',j-103*padRatio(),y-103*padRatio(),206*padRatio(),206*padRatio())
    const reachable=hypot(q.hero.x-q.beast.x,q.hero.z-q.beast.z)<=5.65&&!q.toss&&!q.throwCD&&!red&&!grab&&q.beast.lift<=1.8
    portalBtn('throw',q.throwCD>0?q.throwCD.toFixed(1)+' s':'投掷',W-341,H-(q.gear?365:252),143,88,reachable)
    if(q.ready&&!q.hero.power)portalBtn('power','力量模式',W-175,H-(q.gear===2?380:268),144,84,true,21)
    portalBtn('dash',q.cool>0?q.cool.toFixed(1)+' s':'闪避',W-341,H-142,143,96,!!red||!!grab)
    portalBtn('jab','出拳',W-175,H-164,144,118,true,29)
    if(q.gear)portalBtn('guard',q.hero.guarding?'格挡中':'格挡',W-341,H-258,143,98,q.hero.guarding)
    if(q.gear===2)portalBtn('pulse',q.powerCD>0?q.powerCD.toFixed(1)+' s':'发波',W-175,H-276,144,91)
   }else{
    const tips='WASD 移动   J 连拳   空格 闪避   E 投掷'+(q.throwCD>0?' '+q.throwCD.toFixed(1):'')+(q.gear?'   F 格挡':'')+(q.gear===2?'   L 发波'+(q.powerCD>0?' '+q.powerCD.toFixed(1):''):'')+'   R 力量   P 暂停'
    const sw=min(W-44,1010)
    box(x-sw/2,H-101,sw,62,19,midnight)
    txt(tips,x,H-70,min(20,(sw-15)/(tips.length*.77)),paper,730,'center')
   }
  }
  if(q.paused){
   box(0,0,W,H,0,'#050826aa');box(x-240,H/2-136,480,272,23,midnight);buttons=[]
   txt('挑战暂停',x,H/2-75,37,paper,850,'center',serif)
   portalBtn('pause','继续挑战',x-204,H/2-24,408,62,true)
   portalBtn('return',exitLabel,x-204,H/2+51,408,56)
  }
 }else{
  let w=min(640,W-52),v=H-343,a=x-w/2+19
  if(q.rescue&&prints[0]){
   const size=min(W*.56,(v-92)*.86,450)
   showPrint(0,x,v*.46,size,-.058,'爸，我到了。交到朋友了。')
  }
  box(x-w/2,v,w,305,24,midnight)
  txt((q.practice?'练习  ·  ':'第 '+q.wave+' 波  ·  ')+(win?'守护成功':'挑战结束'),x,v+47,37,paper,880,'center',serif)
  txt(q.practice?'练习不计入战绩':('荣誉称号    「'+q.title+'」'),x,v+105,25,frost,850,'center')
  txt('投掷 '+q.throws+'  ·  撞毁 '+(q.site===3?0:q.fractures.length)+'  ·  回血 '+q.heals+'  ·  闪避 '+q.dodges+'  ·  '+q.duration.toFixed(1)+' s',x,v+152,19,paper,670,'center')
  txt(q.rescue?'小禾  「还好，赶上和你一起过大一了。」':win&&!q.practice?('下一站 · '+arenas[nextArena(q.site)].name+(q.wave<3?'  /  解锁'+suits[q.gear+1]:'')):!q.gear?'起始套请用闪避躲开重击。':'金光可格挡，红光只能闪避。',x,v+193,19,'#fdd483',700,'center')
  const n=(w-62)/3
  portalBtn('withdraw',exitLabel,a,v+223,n,60)
  portalBtn('lobby','选择模式',a+n+12,v+223,n,60)
  portalBtn('again',win&&!q.practice?'下一波':'再战一次',a+2*n+24,v+223,n,60,true)
 }
 txt('© OpenStreetMap contributors',W-17,H-13,14,paper,600,'right',sans,5)
}

// Keep the camera-side buildings on the radar even while their facade is cut away.
function cityRadar(q){
 const h=q.hero,b=q.beast,s=W<900?3.32:3.78,x=W-24-s*18,y=123+s*22
 const f=q.toss,beam=q.cast&&(!q.cast.done||q.t-q.cast.ended<.18)?q.cast:null
 const a=f?.enemy?b:h
 const [dx,dz]=f?[f.dx,f.dz]:beam?[beam.dx,beam.dz]:aimVector(h,b,...realmInput())
 const ox=beam&&!f?beam.x:a.x,oz=beam&&!f?beam.z:a.z
 const edge=(v,d,r)=>abs(d)<1e-6?100:(Math.sign(d)*r-v)/d
 const len=min(edge(ox,dx,15.5),edge(oz,dz,20))
 const aim=firstWall(q,ox,oz,dx,dz,len,f?1.52:.42)
 const color=f?.enemy?'#eb9aff':beam?'#ffda71':frost
 ctx.save()
 ctx.translate(x,y);ctx.scale(s,s)
 box(-18,-22,36,44,4,'#080f29da')
 for(const pit of q.pits)dot(pit.x,pit.z,pit.r,'#9050478c')
 for(const [i,l] of cityLots.entries()){
  const e=q.fractures.find(c=>c.id===i)
  const col=e?q.t-e.at<.42?'#ff7e38':'#33354c':i===aim?.id?color:'#8896be'
  box(l.x-l.w/2,l.z-l.d/2,l.w,l.d,.72,col)
 }
 const reach=aim?.dist??len
 ctx.strokeStyle=color;ctx.lineWidth=.72;ctx.setLineDash([1.13,.76])
 ctx.beginPath();ctx.moveTo(ox,oz);ctx.lineTo(ox+dx*reach,oz+dz*reach);ctx.stroke()
 if(beam)dot(ox+dx*min(beam.d,len),oz+dz*min(beam.d,len),1.08,paper)
 for(const who of [b,h]){
  dot(who.x,who.z,1.86,'#101325')
  dot(who.x,who.z,1.41,who===b?flare:frost)
 }
 ctx.restore()
}

function lessonHUD(q){
 const w=min(W-60,536),x=(W-w)/2,y=H-223,m=q.beast.move
 const ratio=m&&!q.result?clamp(q.beast.age/m.contact):q.result?1:0
 const edge=m?1-perfectTime/m.contact:1
 const now=m&&!q.result&&ratio>=edge
 portalBtn('lessonBack','←  练一招',25,28,154,60)
 portalBtn('toRanked','正式挑战  ↗',W/2-92,28,184,60)
 txt('成功 '+q.wins+' / '+q.tries,W-32,58,23,frost,790,'right')
 box(x,y,w,198,24,midnight)
 if(q.lesson!=='parry'){
  const phase=q.counterAt?2:m?1:0,wave=!!q.gear
  const title=q.result||[wave?'梦幻套   /   留意红光':'起始套   /   留意金圈',wave?'红光不能挡，快闪避！':'现在闪避！',wave?'躲开了，发波！':'躲开了，出拳！'][phase]
  const hint=q.result?'即将再来一次':phase===2?'趁对手收招，立即反击':wave?'躲开重击，再用能量波反击':'闪开第一击，再按出拳自动接近'
  txt(title,W/2,y+38,26,q.blows?frost:'#ffda90',840,'center')
  txt(hint,W/2,y+77,19,paper,710,'center')
  const key=phase===2?(wave?'pulse':'jab'):'dash'
  portalBtn(key,(hand?'':phase===2?wave?'L  ':'J  ':'空格  ')+(phase===2?wave?'发波':'出拳':'闪避'),x+25,y+107,w-50,70,phase>0&&!q.result,24)
  return
 }
 const label=q.result|| (now?'现在格挡！':'潮钳冲锋    /    等金条进入亮区')
 txt(label,W/2,y+38,26,q.perfects?frost:'#ffda90',840,'center')
 if(q.result){
  txt((q.perfects?'白光震退潮钳':q.result==='按早了'?'再等一下，别提前按住':'在撞上前按下')+'   ·   即将再来一次',W/2,y+76,20,paper,740,'center')
 }else{
  const a=x+28,n=w-56
  box(a,y+70,n,14,7,'#52607a')
  if(m)box(a+n*edge,y+70,n*(1-edge),14,6,frost)
  if(ratio)box(a,y+70,n*ratio,14,7,'#ffc450')
  box(a+n*ratio-4,y+65,8,24,4,paper)
 }
 portalBtn('guard',hand?'格挡':'F   格挡',x+25,y+105,w-50,73,now||q.held,26)
}
