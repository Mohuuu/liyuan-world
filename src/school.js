const courses=[
 ['光色实验','开关三盏灯，调出目标色。','调色新手','光影玩家','人形调色盘'],
 ['节拍记忆','记住亮起的顺序，再敲一遍。','节拍实习生','校园鼓手','行走的节拍器'],
 ['课间抓拍','纸飞机进入取景框时按快门。','快门新手','追风摄影师','瞬间收藏家']
]
const gradesKey='liyuan-school-05'
const newGrades=()=>({high:[0,0,0],runs:[0,0,0],best:0})
let grades=newGrades(),study,savedGrades=true
try{
 const g=JSON.parse(playerStore.getItem(gradesKey))
 if(g?.high?.length===3&&g.runs?.length===3&&g.high.every(v=>Number.isInteger(v)&&v>=0&&v<=3))grades=g
}catch{savedGrades=false}
function saveGrades(){try{playerStore.setItem(gradesKey,JSON.stringify(grades));savedGrades=true}catch{savedGrades=false}}
const creditsEarned=g=>g.high.reduce((a,n)=>a+n,0)
const nearClass=()=>!state.aboard&&!state.air&&hypot(state.x-51,state.y+161)<14
const energySlots=[0,-1,1,1,0],energyAt=i=>14+19*i,dashLength=108
const dashPoint=(d,l=0)=>V(-28+(d+34-4.4-d*.027-2.4*l)*Math.SQRT1_2,-89-(d+34+4.4+d*.027+2.4*l)*Math.SQRT1_2,.085)
const freshStudy=()=>({page:'select',t:0,course:0,round:0,score:0,picks:[],sequence:[],target:0,mix:0,flash:-1,light:0,arrived:'',stars:0,collected:[],d:0,lane:0,side:0,boost:0,next:0,passed:[]})
function enterSchool(rush){
 resetInput();stopRoute();state.page='school'
 study=freshStudy();checkpoint()
 if(rush)study.page='brief'
}
function screenFor(page){study.page=page;study.t=0;buttons=[]}
function arrive(){
 let s=study
 if(s.t<=12){
  s.arrived='准时到校  ·  '+s.t.toFixed(2)+' 秒'
  grades.best=grades.best?min(grades.best,s.t):s.t;saveGrades();fishTone([523,659,784])
 }else s.arrived='迟到了 '+Math.ceil(s.t-12)+' 秒，也赶上了第一题'
 screenFor('select')
}
function dashStep(s,dt,audio){
 s.d+=dt*(s.boost>0?11.6:8);s.boost=max(0,s.boost-dt)
 s.side+=clamp(s.lane-s.side,-dt*4.4,dt*4.4)
 let i=s.next
 if(i<5&&s.d>=energyAt(i)){
  if(abs(s.side-energySlots[i])<.51){
   s.collected[i]=true;s.stars++;s.boost=1.68;if(audio)fishTone([784,988])
  }
  s.next++
 }
}
const rgbNames=['熄灯','红','绿','黄','蓝','品红','青','白']
const rgbInk=['#213532','#ff5048','#50e981','#ffe25a','#529bff','#fe71d4','#64f1ef','#fffef3']
const keyPitch=[523.25,659.25,784]
const frameCenter=s=>[.5,.68,.32][s.round]
const frameRadius=s=>[.136,.112,.091][s.round]
const planeAt=s=>.5-.455*cos(s.t*[1.91,2.23,2.61][s.round])
const beatAt=s=>floor(s.t/.64)
function studyTick(dt){
 let s=study;s.t+=dt;s.light=max(0,s.light-dt)
 if(s.page==='dash'){
  dashStep(s,dt,true)
  if(s.d>=dashLength)arrive()
 }else if(s.page==='listen'){
  const n=beatAt(s)
  if(n>=s.sequence.length){s.flash=-1;screenFor('answer')}
  else if(n!==s.note){s.note=n;s.flash=s.sequence[n];s.light=.45;fishTone([keyPitch[s.flash]])}
 }else if(s.page==='answer'&&s.course===2&&s.t>=7){s.snap=planeAt(s);judge(false,'没按快门，纸飞机飞远了。')}
}
function startRound(){
 const s=study
 s.snap=undefined;s.mix=0;s.picks=[];s.flash=-1;s.light=0;s.note=-1
 if(s.course===0)s.target=s.colors[s.round]
 if(s.course===1){
  s.sequence=Array.from({length:3+s.round},()=>floor(Math.random()*3))
  if(s.sequence.every(v=>v===s.sequence[0]))s.sequence[1]=(s.sequence[0]+1)%3
 }
 screenFor(s.course===1?'listen':'answer')
}
function judge(ok,tip){
 const s=study
 if(s.page!=='answer')return
 s.ok=ok;s.tip=tip;s.passed.push(ok)
 if(ok)s.score++
 fishTone(ok?[659,988]:[392,294])
 if(s.round===2){
  const i=s.course
  s.gain=max(0,s.score-grades.high[i]);grades.high[i]+=s.gain;grades.runs[i]++
  saveGrades()
 }
 screenFor('feedback')
}
function schoolAction(k){
 let s=study
 if(k==='leaveClass'){jump(11);return}
 if(k==='quitSchool'){checkpoint();state.page='home';state.z=0;action('home');return}
 if(k==='select'){s.arrived='';screenFor('select');return}
 if(s.page==='brief'&&k==='go'){screenFor('dash');fishTone([523,784]);return}
 if(s.page==='dash'){
  if(k==='left'||k==='right')s.lane=clamp(s.lane+(k==='left'?-1:1),-1,1)
  return
 }
 if((s.page==='select'&&/^course[012]$/.test(k))||(s.page==='result'&&k==='again')){
  if(k!=='again')s.course=Number(k[6])
  s.round=s.score=0;s.passed=[];s.colors=[3,5,6]
  for(let i=2;i>0;i--){let j=floor(Math.random()*(i+1));[s.colors[i],s.colors[j]]=[s.colors[j],s.colors[i]]}
  startRound();return
 }
 if(s.page==='feedback'&&k==='next'){
  if(s.round===2)screenFor('result')
  else{s.round++;startRound()}
  return
 }
 if(s.page!=='answer')return
 if(/^pad[012]$/.test(k)&&s.course<2){
  let i=Number(k[3]);s.flash=i;s.light=.22;fishTone([keyPitch[i]])
  if(s.course===0){s.mix^=1<<i;return}
  s.picks.push(i)
  if(s.picks.length===s.sequence.length){
   const ok=s.picks.every((v,j)=>v===s.sequence[j])
   judge(ok,(ok?'一拍不差！  ':'正确顺序  ')+s.sequence.map(v=>v+1).join(' · '))
  }
 }else if(k==='submit'&&s.course===0){
  const eq=[0,1,2].filter(i=>s.target&(1<<i)).map(i=>rgbNames[1<<i]).join('光 + ')
  judge(s.mix===s.target,eq+'光 = '+rgbNames[s.target]+'光')
 }else if(k==='repeat'&&s.course===1){s.picks=[];s.note=-1;screenFor('listen')}
 else if(k==='submit'&&s.course===2){
  let err=abs(planeAt(s)-frameCenter(s))
  s.snap=planeAt(s)
  judge(err<=frameRadius(s),err<.035?'正中画面，封面有了！':err<=frameRadius(s)?'纸飞机入镜，抓拍成功！':'差一点，让机身中心对准取景框。')
 }
}
function schoolKey(k){
 let p=study.page
 if(k==='Escape')return schoolAction(p==='select'||p==='brief'?'quitSchool':'select')
 if(k==='ArrowLeft'||k==='KeyA')return schoolAction('left')
 if(k==='ArrowRight'||k==='KeyD')return schoolAction('right')
 if(/^Digit[123]$/.test(k))return schoolAction((p==='select'?'course':'pad')+(Number(k[5])-1))
 if(k==='KeyR')return schoolAction('repeat')
 if(k==='Enter'||k==='Space')schoolAction(({brief:'go',feedback:'next',answer:'submit',result:'select'})[p]||'')
}
