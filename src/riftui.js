const midnight='#101833eb',frost='#78fff0',flare='#ff8759'
function portalBtn(k,s,x,y,w,h,active=false,size=22){
 const a=k===hover,c=a?paper:active?frost:midnight
 box(x,y,w,h,15,c)
 txt(s,x+w/2,y+h/2,size,a||active?'#112342':paper,800,'center')
 hit(k,x,y,w,h)
}
function home(){
 if(hand)return phoneHome()
 const x=portrait?38:W*.05,w=portrait?W-2*x:min(494,W*.49)
 shade(0,0,W,H*.34,'#080f30b0','#0d144300')
 shade(0,H*.56,W,H*.44,'#06082a00','#090c28d9')
 if(!portrait)shade(0,0,W*.55,H,'#080d2cf2','#0b103000',true)
 brand(x,42,.94)
 txt('深圳大学  ·  粤海校区',W-x,63,portrait?18:21,paper,750,'right',sans,7)
 let y=portrait?max(134,H*.118):H*.151
 txt('V 1.2    /    湖 畔 回 响',x,y,21,frost,850,'left',sans,6)
 txt('荔园世界',x-5,y+(portrait?76:72),min(w*.232,103),paper,900,'left',serif,14)
 txt('今天也要守护荔园',x+1,y+(portrait?148:146),portrait?30:34,paper,800,'left',sans,8)
 const a=portrait?H-403:H-378
 const side=recent?min(160,w*.38):w
 if(recent)portalBtn('resume','继续  ·  '+locationName(recent),x,a-71,w-side-9,59,true,w<435?17:21)
 portalBtn('pocket','存档与设置',x+w-side,a-71,side,59,false,21)
 portalBtn('wander',firstVisit()?'开始游戏   ↗':'漫步荔园   ↗',x,a,w-151,75,true,w<440?21:29)
 portalBtn('rift','进入裂缝',x+w-141,a,141,75,false,21)
 portalBtn('intro','重看序章',W-192,106,141,54,false,20)
 portalBtn('swans','文山湖 · 喂天鹅',W-390,106,185,54,false,20)
 const gap=10,cw=(w-gap*2)/3
 for(let [i,k] of ['start','lake','school','map','class','tour'].entries())
  portalBtn(k,['骑车','钓鱼','赶早八','校园地图','直接上课','观看预告'][i],x+(i%3)*(cw+gap),a+86+floor(i/3)*64,cw,55,false,21)
 ticket('venture','菜鸟驿站  ·  创业',x,a+216,w*.58,60,2,21)
 ticket('awards','荣誉与排行',x+w*.58+10,a+216,w*.42-10,60,0,20)
 credits()
 txt('游戏源码  ·  GitHub ↗',W*.947,H-76,18,frost,750,'right',sans,5)
 hit('sourceMap',W*.947-224,H-98,236,43)
}
function life(a,x,y,w,c,name){
 box(x,y,w,83,16,midnight)
 txt(name,x+19,y+26,22,paper,850);txt(a.hp+' / '+a.cap,x+w-17,y+26,18,c,800,'right')
 box(x+18,y+51,w-36,13,6,'#414866')
 if(a.hp)box(x+18,y+51,(w-36)*a.hp/a.cap,13,6,c)
}
function realmUI(q,demo=false){
 let x=W/2,phase=q.phase,win=q.win
 shade(0,0,W,176,'#09113773','#09113700')
 shade(0,H-197,W,197,'#090c2800','#090c28a9')
 if(phase==='gate'){
  arenaGateUI(q)
  let w=portrait?W-56:min(506,W*.49),v=portrait?H-452:H-461
  x=portrait?x:35+w/2
  let l=x-w/2+21
  box(x-w/2,v,w,414,23,midnight)
  txt(arenas[q.site].name+' · 守护挑战',l,v+46,29,paper,900,'left',serif)
  txt('已过 '+honors.best+' 波',l+w-43,v+48,21,frost,750,'right')
  txt(honorSaved?(honors.last?'上次称号  ·  '+honors.last:'起始套  →  职业套  →  梦幻套'):'仅本次页面保留战绩',l,v+96,21,paper,660)
  portalBtn('enter','第 '+q.wave+' 波   /   '+suits[q.gear]+'    ↗',l,v+130,w-42,64,true,25)
  if(honors.best>0)portalBtn('first','从第 1 波开始',l,v+203,w-42,44,false,18)
  else txt('每过一波自动换装，第三波起出现红光。',x,v+226,19,'#d0dcff',650,'center')
  txt('自由练习    /    不计入战绩',l,v+277,18,'#a7bdda',700)
  for(let i=0;i<2;i++){
   let a=l+i*(w-31)/2,b=(w-53)/2
   box(a,v+305,b,86,14,hover===(i?'red':'pro')?'#43557a':'#2c3b61')
   txt(i?'红光闪避':'完美格挡',a+b/2,v+334,22,i?'#ff948f':frost,820,'center')
   txt(i?'梦幻套 · 第 3 波':'职业套 · 第 2 波',a+b/2,v+368,16,paper,650,'center')
   hit(i?'red':'pro',a,v+305,b,86)
  }
 }else if(phase==='rise'||phase==='close'){
  let fade=phase==='rise'?q.t:1.72-q.t
  if(fade>.36&&fade<1.25)box(0,0,W,H,0,'rgba(198,251,255,'+.29*sin(PI*(fade-.36)/.89)+')')
  txt(phase==='rise'?'第 '+q.wave+' 波   /   '+suits[q.gear]:'裂 缝 闭 合   ·   回 归 校 园',x,H*.81,34,paper,900,'center',serif,12)
  if(phase==='rise')portalBtn('enter','跳过',W-151,32,116,51)
 }else if(phase==='fight'||phase==='finish'){
  let w=min(W*.378,428)
  life(q.hero,26,26,w,frost,suits[q.gear]);life(q.beast,W-26-w,26,w,flare,'第 '+q.wave+' 波')
  if(!demo&&phase==='fight')arenaNotice(q)
  if(!demo)portalBtn('pause','Ⅱ',x-37,38,74,55)
  const danger=q.beast.move?.kind==='quake'&&!q.beast.move.hit
  if(phase==='fight'){
   const red=danger&&q.beast.move.red,perfect=q.t-q.perfectAt,stun=q.beast.stun
   const hint=red?'红光扑击  ·  只能闪避！':danger?(q.gear?(q.beast.move.contact-q.beast.age<=perfectTime?'现在格挡！':'双臂举起  ·  准备格挡'):'金光重击  ·  闪避！'):
    stun>0?(q.site===3&&q.t-(q.fractures.at(-1)?.at??-1)<.86&&perfect>.85?'时间凝滞  ·  ':'完美格挡  ·  硬直 ')+stun.toFixed(1)+' s':q.t-q.redHit<1?'红光破防  ·  请闪避':q.t-q.dodgeAt<.82?'闪避成功！':q.t-q.blockedAt<.67?'格挡成功':q.hero.guarding?'格挡中':
    q.t<2.6?(q.practice?(q.wave===2?'金圈合拢前按格挡':'红光亮起时闪避'):'按住出拳，自动接近对手'):q.t-q.last<.78?q.combo+' 连击':''
   if(hint){
    const w=hint.length>8?337:240,clr=red?'#bc1230':stun>0?paper:danger?'#ffda73':midnight
    box(x-w/2,130,w,53,24,clr)
    txt(hint,x,157,22,stun>0||danger&&!red?'#101941':paper,850,'center')
    if(stun>0)box(x-w/2+16,188,(w-32)*stun/stunTime,6,3,paper)
    if(danger&&!red&&q.gear){
     let ww=258,v=q.beast.move
     box(x-ww/2,191,ww,10,5,'#342613');box(x+ww/2-ww*perfectTime/v.contact,191,ww*perfectTime/v.contact,10,4,paper)
     dot(x-ww/2+ww*v.contact**-1*q.beast.age,196,8,'#42e6fc')
    }
   }
   if(q.impact&&q.t-q.impact.at<.41){
    const {n,harm,at}=q.impact
    const py=H*.33-54*(q.t-at)
    txt(['','直拳','横摆','升龙重击'][n]+'   −'+harm,x+W*.22,py,n===3?31:23,n===3?'#ffda64':paper,900,'center',sans,8)
   }
   if(q.practice)txt('练习',x,101,17,paper,780,'center',sans,6)
   if(hand){
    const j=153,y=H-158
    dot(j,y,98*padRatio(),'#0a174699');dot(j,y,69*padRatio(),'#e0f7ff36');dot(j+joy.x*63*padRatio(),y+joy.y*63*padRatio(),33*padRatio(),frost);hit('joy',j-103*padRatio(),y-103*padRatio(),206*padRatio(),206*padRatio())
    portalBtn('dash',q.cool>0?q.cool.toFixed(1)+' s':'闪避',W-341,H-142,143,96,!!red)
    portalBtn('jab','出拳',W-175,H-164,144,118,true,29)
    if(q.gear)portalBtn('guard',q.hero.guarding?'格挡中':'格挡',W-341,H-258,143,98,q.hero.guarding)
    if(q.gear===2)portalBtn('pulse',q.powerCD>0?q.powerCD.toFixed(1)+' s':'发波',W-175,H-276,144,91)
   }else{
    const tips='WASD 移动    J 连拳    空格 闪避'+(q.gear?'    F 格挡':'')+(q.gear===2?'    L 发波'+(q.powerCD>0?' '+q.powerCD.toFixed(1)+'s':''):'')+'    P 暂停    Esc 返回'
    box(x-409,H-101,818,62,19,midnight)
    txt(tips,x,H-70,20,paper,730,'center')
   }
  }
  if(q.paused){
   box(0,0,W,H,0,'#050826aa');box(x-240,H/2-136,480,272,23,midnight);buttons=[]
   txt('挑战暂停',x,H/2-75,37,paper,850,'center',serif)
   portalBtn('pause','继续挑战',x-204,H/2-24,408,62,true)
   portalBtn('return','返回校园',x-204,H/2+51,408,56)
  }
 }else{
  let w=min(640,W-52),v=H-343,a=x-w/2+19
  box(x-w/2,v,w,305,24,midnight)
  txt((q.practice?'练习  ·  ':'第 '+q.wave+' 波  ·  ')+(win?'守护成功':'挑战结束'),x,v+47,37,paper,880,'center',serif)
  txt(q.practice?'练习不计入战绩':('荣誉称号    「'+q.title+'」'),x,v+105,25,frost,850,'center')
  txt('命中 '+q.blows+'    ·    完美格挡 '+q.perfects+'    ·    闪避 '+q.dodges+'    ·    '+q.duration.toFixed(1)+' s',x,v+152,20,paper,670,'center')
  txt(win&&!q.practice?('下一站 · '+arenas[nextArena(q.site)].name+(q.wave<3?'  /  解锁'+suits[q.gear+1]:'')):!q.gear?'起始套请用闪避躲开重击。':'金光可格挡，红光只能闪避。',x,v+193,19,'#fdd483',700,'center')
  const n=(w-62)/3
  portalBtn('withdraw','返回校园',a,v+223,n,60)
  portalBtn('lobby','选择模式',a+n+12,v+223,n,60)
  portalBtn('again',win&&!q.practice?'下一波':'再战一次',a+2*n+24,v+223,n,60,true)
 }
 txt('© OpenStreetMap contributors',W-17,H-13,14,paper,600,'right',sans,5)
}
