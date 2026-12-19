const chalk='#fcf9e9',burnt='#b54b27',pine='#11594c'
function paperCard(x,y,w,h){
 ctx.save();ctx.shadowColor='#072d2955';ctx.shadowOffsetY=6;ctx.shadowBlur=22
 box(x,y,w,h,26,chalk);ctx.restore()
 for(let i=0;i<6;i++)dot(x+24+i*14,y+14,3,'#c1d6bf')
}
function schoolBtn(k,label,x,y,w,h,active=false){
 const c=hover===k?'#cdf994':active?lime:ink
 box(x,y,w,h,16,c);txt(label,x+w/2,y+h/2,23,c===ink?paper:ink,800,'center');hit(k,x,y,w,h)
}
function starIcon(x,y,r,color){
 ctx.beginPath()
 for(let i=0;i<10;i++){
  let a=i*PI/5,l=i%2?r*.47:r
  ctx.lineTo(x+sin(a)*l,y-cos(a)*l)
 }
 ctx.closePath();ctx.fillStyle=color;ctx.fill()
}
function drawFly(x,y,r,rot){
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(r,r)
 for(let [c,...p] of [['#fff6c3',-1,-.68,1.06,0,-.59,.05],['#76beaf',-.59,.05,1.06,0,-.6,.64],['#ffad4c',-.27,.29,-.6,.64,-.49,.22],['#fffdf6',-1,.41,1.06,0,-.29,.76]]){
  ctx.beginPath()
  for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
  ctx.closePath();ctx.fillStyle=c;ctx.fill()
 }
 ctx.restore()
}
function courseArt(i,x,y){
 if(i===0){
  for(let j=0;j<3;j++)dot(x+12*sin(TAU*j/3),y-12*cos(TAU*j/3),14,rgbInk[1<<j])
  dot(x,y,5,paper)
 }else if(i===1){
  for(let j=0;j<5;j++){
   let h=[15,37,25,44,17][j];box(x+9*(j-2)-3,y-h/2,6,h,3,[lime,'#70dfce','#ff9961'][j%3])
  }
 }else drawFly(x,y,24,-.31)
}
function dashUI(s){
 const brief=s.page==='brief',x=W/2
 shade(0,0,W,190,'#0c372e9b','#0c372e00')
 box(25,29,208,71,21,deep)
 txt('距上课',47,65,20,paper,700);txt(max(0,12-(brief?0:s.t)).toFixed(1)+' s',212,66,28,s.t>9?peach:lime,850,'right')
 if(brief){
  let w=min(W-64,635),a=x-w/2,y=H-307
  paperCard(a,y,w,261)
  txt('赶早八',a+32,y+61,41,ink,900,'left',serif)
  txt('07:59:48    /    设计教学楼',a+w-32,y+61,20,pine,800,'right')
  txt('小黄车自动前进，左右换道吃星星加速。',a+32,y+115,24,ink,700)
  txt('12 秒内到校算准时。迟到也能上课。',a+32,y+153,20,pine)
  schoolBtn('select','直接上课',a+27,y+184,176,57)
  schoolBtn('go',hand?'出发':'出发   /   空格',a+218,y+184,w-246,57,true)
 }else{
  const w=portrait?W-100:min(W-525,512),a=x-w/2,y=portrait?165:86
  const p=portrait?y+10:y-17
  box(a,p,w,14,7,deep);box(a,p,w*clamp(s.d/dashLength),14,7,lime)
  for(let i=0;i<5;i++)starIcon(a+w*energyAt(i)/dashLength,p+6,14,s.collected[i]?'#ff9a45':i<s.next?'#779084':paper)
  box(x-127,H-116,254,72,22,deep)
  starIcon(x-93,H-80,20,'#ffcb52')
  txt(s.stars+' / 5    '+(s.boost>0?'加速中':Math.ceil(dashLength-s.d)+' m'),x+19,H-79,25,paper,800,'center')
  schoolBtn('left',hand?'◀  左移':'◀   A',36,H-128,144,85,true)
  schoolBtn('right',hand?'右移  ▶':'D   ▶',W-180,H-128,144,85,true)
  btn('select','直接上课',W-188,35,158,58)
  if(s.boost>0)for(let j=0;j<14;j++){
   const v=(s.t*1.7+j*.272)%1
   ctx.beginPath();ctx.moveTo(j%2?W*.92:W*.08,H*(.21+.62*v));ctx.lineTo(j%2?W:0,H*(.132+.804*v));ctx.strokeStyle='#fffbd890';ctx.lineWidth=3;ctx.stroke()
  }
 }
 if(brief)btn('quitSchool','回主页',W-178,35,147,56)
}
function courseList(s,g){
 let n=creditsEarned(g),w=min(W-54,938),x=(W-w)/2,y=H-(portrait?629:359)
 paperCard(x,y,w,portrait?588:318)
 txt('今日课表',x+28,y+50,32,ink,900,'left',serif)
 let note=s.arrived||(g.best?'最快到校  '+g.best.toFixed(2)+' 秒':'每门三小关，重修保留最高分')
 txt(note,x+w-28,y+50,20,pine,700,'right')
 for(let [i,r] of courses.entries()){
  let k='course'+i,v=portrait?y+90+i*134:y+88,a=portrait?x+23:x+22+i*(w-31)/3,cw=portrait?w-46:(w-31)/3-12
  box(a,v,cw,portrait?122:151,18,hover===k?'#c2e68c':'#dfecda')
  dot(a+47,v+48,33,ink);courseArt(i,a+47,v+48)
  txt(r[0],a+92,v+36,25,ink,850)
  txt(g.runs[i]?'最高 '+g.high[i]+' / 3 学分':num(i+1)+'   初次选修',a+92,v+72,18,pine,700)
  if(portrait)txt('进入  ↗',a+cw-23,v+61,23,pine,850,'right')
  txt(portrait?r[1]:'进入课堂    ↗',a+(portrait?92:23),v+(portrait?102:119),portrait?17:20,pine,750)
  hit(k,a,v,cw,portrait?122:151)
 }
 txt(savedGrades?(n===9?'全科学分已集齐！':hand?'点选课程，开始上课':'按 1 / 2 / 3 或点选课程'):'本次存档仅在当前页面有效',x+28,y+(portrait?541:277),19,pine,700)
 schoolBtn('leaveClass','回到校园',x+w-190,y+(portrait?511:254),165,48)
}
function studyResult(s,g){
 const w=min(W-58,624),x=(W-w)/2,y=H*.52-220,i=s.course
 paperCard(x,y,w,435)
 txt(courses[i][0]+'    /    随堂评语',x+33,y+51,22,pine,800)
 txt('本次 '+s.score+' / 3',x+w-33,y+51,22,pine,800,'right')
 const title=s.score===0?'早八还在加载中':courses[i][s.score+1]
 txt(title,W/2,y+127,48,ink,900,'center',serif)
 for(let j=0;j<3;j++)starIcon(W/2+(j-1)*77,y+209,33,j<s.score?'#ff9a27':'#d2dec8')
 box(x+27,y+265,w-54,64,18,'#dcebd5')
 txt((s.gain?'新增 '+s.gain+' 学分':'最高分保留')+'    ·    本课最高 '+g.high[i]+' / 3    ·    累计 '+creditsEarned(g)+' / 9',W/2,y+297,21,pine,800,'center')
 schoolBtn('again','再上一次',x+27,y+351,w*.42,61)
 schoolBtn('select','查看课表',x+w*.42+41,y+351,w*.58-68,61,true)
}
function exercise(s){
 const w=min(W-44,798),x=(W-w)/2,y=H-359,a=x+26,r=w-52,i=s.course
 paperCard(x,y,w,318)
 txt('第 '+(s.round+1)+' / 3 关',a,y+47,22,pine,850)
 for(let j=0;j<3;j++)starIcon(x+w-121+j*38,y+46,16,s.passed[j]?'#f5952c':j<s.round?'#a6b4b0':'#cdd9c6')
 let title=i===1?(s.page==='listen'?'先听，记住亮起的顺序':'轮到你了，按顺序敲一遍'):courses[i][1]
 if(s.page==='feedback')title=(s.ok?'答对了！  ':'再接再厉  ')+s.tip
 txt(title,W/2,y+93,24,s.page==='feedback'&&!s.ok?burnt:ink,800,'center')
 let ready=s.page==='answer'
 if(i===0){
  for(let j=0;j<2;j++){
   let c=j?s.mix:s.target,xx=a+j*r*.51
   box(xx,y+131,r*.49,67,19,ink)
   txt(j?'当前':'目标',xx+21,y+165,20,paper)
   dot(xx+r*.248,y+164,23,rgbInk[c])
   txt(rgbNames[c]+(c?'光':''),xx+r*.325,y+165,21,paper,800)
  }
 }else if(i===1){
  let n=s.sequence.length
  for(let j=0;j<n;j++){
   const value=s.page==='listen'?(s.note===j&&s.light?s.flash:-1):s.picks[j]??-1
   let xx=W/2+(j-(n-1)/2)*73
   dot(xx,y+164,29,value<0?'#dae7d0':ink)
   txt(value<0?'·':value+1,xx,y+164,28,value<0?pine:lime,850,'center')
  }
 }else{
  let p=a+26,rw=r-52
  box(a,y+124,r,81,16,pine)
  const z=rw*frameRadius(s)
  box(p+rw*frameCenter(s)-z,y+130,z*2,69,11,'#83b36e')
  ctx.strokeStyle=lime;ctx.lineWidth=3;ctx.strokeRect(p+rw*frameCenter(s)-z,y+130,2*z,69)
  drawFly(p+rw*(ready?planeAt(s):s.snap??planeAt(s)),y+165,26,-.12)
  if(ready)box(a+6,y+211,(r-12)*clamp(1-s.t/7),5,2,peach)
 }
 if(s.page==='feedback'){schoolBtn('next',s.round===2?'查看评语  ↗':'下一关  ↗',a,y+231,r,63,true);return}
 if(i===2){schoolBtn('submit',hand?'按快门':'按快门    /    空格',a,y+231,r,63,true);return}
 let bw=r*.232
 for(let j=0;j<3;j++){
  let l=a+j*(bw+9),on=i===0?s.mix&(1<<j):s.flash===j&&s.light>0
  box(l,y+231,bw,63,16,on?lime:ink)
  dot(l+23,y+263,10,i===0?rgbInk[1<<j]:[peach,'#7bc4f2','#f1b95c'][j])
  txt((j+1)+'  '+(i===0?rgbNames[1<<j]:['咚','嗒','叮'][j]),l+bw*.56,y+263,21,on?ink:paper,800,'center')
  if(ready)hit('pad'+j,l,y+231,bw,63)
 }
 const xx=a+3*(bw+9)
 if(ready)schoolBtn(i?'repeat':'submit',i?'重播':'提交',xx,y+231,a+r-xx,63,true)
 else txt('聆听中',xx+(a+r-xx)*.5,y+263,20,pine,800,'center')
}
function schoolUI(s,g,demo=false){
 if(s.page==='brief'||s.page==='dash')dashUI(s)
 else{
  shade(0,0,W,165,'#032a299c','#032a2900')
  box(25,26,269,65,30,deep);txt('早八   /   '+creditsEarned(g)+' 学分',53,59,25,paper,800)
  if(s.page==='select'){btn('quitSchool','回主页',W-179,31,148,56);courseList(s,g)}
  else{
   btn('select','返回课表',W-179,31,148,56)
   if(s.page==='result')studyResult(s,g)
   else exercise(s)
  }
 }
 txt('© OpenStreetMap contributors',W-19,H-15,14,paper,600,'right',sans,4)
}
