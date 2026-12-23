// Separate checkpoints so that autosave cannot overwrite a player's manual backup.
const slotKey='liyuan-pocket-09-',basePrefs={quality:1,sound:1,look:1,size:1}
const copyData=v=>JSON.parse(JSON.stringify(v))
let pocket='',pocketMsg='',pending=null,prefs={...basePrefs},cruise=false,canStore=true,saveDelay=0
const localRead=k=>{try{return JSON.parse(playerStore.getItem(k))}catch{return null}}
function putLocal(k,o){
 try{playerStore.setItem(k,JSON.stringify(o));return true}catch{canStore=false;return false}
}
function validPrefs(p){return p&&Object.keys(basePrefs).every(k=>[0,1,2].includes(p[k]))}
const oldPrefs=localRead(slotKey+'prefs')
if(validPrefs(oldPrefs))for(let k in prefs)prefs[k]=oldPrefs[k]
const volume=()=>[0,.57,1][prefs.sound]
const playerKeys=['x','y','z','yaw','tilt','heading','ride','air','aboard','first','sprint','selected']
function validSave(o){
 const inRange=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
 const integer=(n,m=1e8)=>Number.isSafeInteger(n)&&inRange(n,0,m)
 const list=(l,n,f)=>Array.isArray(l)&&l.length===n&&l.every(f)
 const ids=l=>Array.isArray(l)&&l.length<=12&&l.every(n=>integer(n,11))&&new Set(l).size===l.length
 if(!o||!['lyw-09','lyw-10'].includes(o.schema)||!integer(o.date,9e15))return false
 const {player:p,bus:b,sky:s,logbook:l,grades:g,honors:h}=o
 return !!(p&&s&&b&&l&&h&&g&&Object.keys(p).every(k=>playerKeys.includes(k))&&ids(o.friends)&&ids(o.stamps)&&
  inRange(p.x,-1049,548)&&inRange(p.y,-548,1049)&&inRange(p.z,0,741)&&integer(p.selected,11)&&
  ['yaw','heading','tilt'].every(k=>inRange(p[k],-1e6,1e6))&&
  ['ride','air','aboard','first','sprint'].every(k=>typeof p[k]==='boolean')&&
  (+p.ride + +p.air + +p.aboard<=1)&&(p.air?inRange(p.z,100,740):p.aboard||terrain(p.x,p.y)!==255)&&
  inRange(b.line,0,total)&&integer(b.station,5)&&inRange(b.halt,0,8)&&(b.exitAt===-1||integer(b.exitAt,5))&&
  Number.isInteger(o.goal)&&inRange(o.goal,-1,11)&&
  inRange(s.hour,0,24)&&[0,1,6].includes(s.speed)&&inRange(s.cloud,0,1)&&inRange(s.rain,0,1)&&integer(s.weather,3)&&inRange(s.t,0,1e9)&&
  (l.feathers===undefined||integer(l.feathers,31))&&(l.swans===undefined||validFlock(l.swans))&&(l.shop===undefined||goodShop(l.shop))&&integer(l.coins,1e9)&&integer(l.rod,2)&&list(l.owned,3,v=>typeof v==='boolean')&&l.owned[0]&&l.owned[l.rod]&&
  list(l.counts,6,n=>integer(n))&&list(l.best,6,n=>inRange(n,0,200))&&
  list(g.high,3,n=>integer(n,3))&&list(g.runs,3,n=>integer(n))&&inRange(g.best,0,120)&&
  integer(h.best,1e6)&&(h.site===undefined||integer(h.site,4))&&(h.trinkets===undefined||integer(h.trinkets,6))&&integer(h.count)&&typeof h.last==='string'&&h.last.length<=24)
}
let recent=null,backup=null
function loadSlots(){
 for(const [k,f] of [['auto',x=>recent=x],['manual',x=>backup=x]]){
  const x=localRead(slotKey+k)
  if(validSave(x))f(x)
 }
 try{playerStore.setItem(slotKey+'test','1');playerStore.removeItem(slotKey+'test')}catch{canStore=false}
 if(recent)recent={...recent,...currentStats()}
 music.muted=!prefs.sound;music.volume=volume()
}
function currentStats(){
 return {grades:copyData(grades),honors:copyData(honors),logbook:copyData(logbook),friends:[...friends],stamps:[...stamps]}
}
function snapshot(){
 const s=state.page==='rift'?suspended:state
 let player={}
 for(const k of playerKeys)player[k]=s[k]
 return {schema:'lyw-10',date:Date.now(),player,sky:{...day},bus:{line,station,halt,exitAt},goal:delivery?-1:planning>=0?planning:goal,sunset:sunsetRoute&&(goal===8||planning===8),...currentStats()}
}
function checkpoint(){
 if(!window.ready||biz?.preview)return
 const p=state.page
 let data
 if(p==='rift'&&suspended?.page==='home'){
  if(!recent)return
  data={...recent,...currentStats()}
 }else if(['play','sky','fish','swans','rift','shop'].includes(p)||(['map','stops'].includes(p)&&state.z))data=snapshot()
 else if(p==='school'){
  if(recent)data={...recent,...currentStats()}
  else{
   const [,x,y]=spots[11]
   data=snapshot()
   data.player={x,y,z:terrain(x,y)/6+1.75,heading:0,yaw:0,tilt:-.18,first:false,ride:false,air:false,aboard:false,sprint:false,selected:11}
  }
 }
 if(data&&validSave(data)){if(logbook.shop?.level)saveLog();recent=data;putLocal(slotKey+'auto',recent);saveDelay=5}
}
function locationName(o){
 if(o.player.aboard)return 'L1 校园小巴'
 const {x,y}=o.player
 let best=Infinity,name=''
 for(let [s,a,b] of spots){let d=hypot(a-x,b-y);if(d<best){best=d;name=s}}
 return name+(best>35?'附近':'')
}
function restore(o,replace,resumeRoute=true){
 if(!validSave(o)){pocketMsg='存档无法读取，当前进度已保留';return}
 if(replace){
  const v=copyData(o)
  stamps=new Set(v.stamps);friends.clear();v.friends.forEach(i=>friends.add(i))
  logbook=v.logbook;grades=v.grades;honors=v.honors
  if(honors.last==='赤光破晓者'&&honors.best>=3)shop().parry=true
  for(let [key,data] of [['lyw2',v.stamps],[friendKey,v.friends],[logKey,logbook],[gradesKey,grades],[honorKey,honors]])putLocal(key,data)
 }
 delivery=null;closePanel();stopRoute();resetInput()
 Object.assign(state,o.player,{page:'play',speed:0,lean:0,walk:0,dist:0,hop:0,spin:0,vy:0})
 for(let k of Object.keys(day))day[k]=o.sky[k]
 ;({line,station,halt,exitAt}=o.bus)
 if(state.aboard){const a=onRoad(line);state.x=a.x;state.y=a.y;state.z=1.85}
 else if(!state.air)state.z=terrain(state.x,state.y)/6+1.75
 chatWith=null;chatEnd=-1;nearPal=null;footpaths.forEach(p=>p.pause=0)
 if(resumeRoute&&o.goal>=0&&!state.air&&!state.aboard){navigate(o.goal);sunsetRoute=o.goal===8&&o.sunset===true}
 recent=copyData(o);putLocal(slotKey+'auto',recent);saveDelay=5
 note(canStore?'已继续  ·  '+locationName(o):'本次可玩，浏览器未允许保存')
}
function closePanel(){pocket='';pending=null;pocketMsg='';buttons=[];last=0}
function openPanel(){
 campusMenu=false;releaseLook()
 if(state.page==='play')checkpoint()
 else if(recent)recent={...recent,...currentStats()}
 resetInput();pocket='save';pending=null;pocketMsg=''
}
function readFile(){
 const picker=document.createElement('input');picker.type='file';picker.accept='.json,application/json'
 picker.hidden=true;document.body.append(picker);picker.oncancel=()=>picker.remove()
 picker.onchange=async()=>{
  picker.remove()
  const f=picker.files[0];if(!f)return
  try{
   if(f.size>32768)throw Error()
   const o=JSON.parse(await f.text(),(key,value)=>{
    if(['__proto__','constructor','prototype'].includes(key))throw Error()
    return value
   })
   if(!validSave(o))throw Error()
   if(pocket==='save'){pending=o;pocket='confirm';pocketMsg='';buttons=[]}
  }catch{pocketMsg='文件格式不正确，未改动存档'}
 }
 picker.click()
}
function pocketAction(k){
 if(pocket)buttons=[]
 if(k==='pocket'){openPanel();return}
 if(k==='resume'){if(recent)restore(recent,false);return}
 if(k==='cruise'){toggleCruise();return}
 if(k==='dismiss'){closePanel();return}
 if(['save','options'].includes(k)){pocket=k;pending=null;pocketMsg='';return}
 if(k==='commit'){
  if(pocket==='overwrite'){
   backup=copyData(recent);putLocal(slotKey+'manual',backup)
   pocketMsg=canStore?'手动存档已更新':'仅本次会话有效，请导出备份';pocket='save'
  }else if(pending)restore(pending,true)
  return
 }
 if(k==='write'&&recent){
  if(backup){pocket='overwrite';return}
  backup=copyData(recent);putLocal(slotKey+'manual',backup)
  pocketMsg=canStore?'已保存到手动存档':'仅本次会话有效，请导出备份';return
 }
 if(k==='read'&&backup){pending=backup;pocket='confirm';return}
 if(k==='import'){readFile();return}
 if(k==='export'&&recent){
  const a=document.createElement('a')
  const blob=new Blob([JSON.stringify({...recent,...currentStats()})],{type:'application/json'})
  a.href=URL.createObjectURL(blob);a.download='荔园世界_存档_'+Date.now()+'.json'
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  pocketMsg='已请求导出，请查看浏览器下载记录';return
 }
 const m=/^(quality|sound|look|size)([012])$/.exec(k)
 if(m){
  prefs[m[1]]=+m[2];putLocal(slotKey+'prefs',prefs)
  music.volume=volume();music.muted=!prefs.sound
  if(m[1]==='quality'){resize();ren.shadowMap.needsUpdate=true;frame()}
  if(m[1]==='sound'&&prefs.sound)fishTone([659,880])
  pocketMsg=canStore?'已生效，下次打开保留设置':'已生效，仅本次会话有效'
 }
}
function pauseOutside(){
 if(!window.ready)return
 checkpoint();cruise=false;pressed={};joy={x:0,y:0};touch={}
 if(duel&&duel.phase==='fight'&&!duel.paused)realmAction('pause')
 if(!pocket&&!campusMenu&&state.page==='play')openPanel()
}
addEventListener('pagehide',pauseOutside)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOutside();last=0})
// HUD and trailer both render this campus pass. Demo data is read-only.
const padRatio=()=>[.86,1,1.19][prefs.size]
function travelPass(x,y,w,o,label){
 const h=210
 box(x,y,w,h,23,'#f7f5df')
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,23);ctx.clip()
 const colors=['#c4e2ce','#7cbfae','#53a394']
 dot(x+w-69,y+68,49,'#ffab66')
 for(let i=0;i<3;i++){
  const z=y+105+33*i
  ctx.beginPath();ctx.moveTo(x+w-275,z+61);ctx.bezierCurveTo(x+w-105,z-45,x+w-100,z+20,x+w+10,z-47)
  ctx.lineTo(x+w+10,y+h);ctx.lineTo(x+w-280,y+h);ctx.fillStyle=colors[i];ctx.fill()
 }
 ctx.fillStyle='#156b61'
 for(let [j,d] of [[0,53],[32,82],[69,42],[100,33]]){
  ctx.fillRect(x+w-161+j,y+170-d,27,d)
  ctx.fillStyle='#fdf8b8'
  for(let k=0;k<d-14;k+=11)ctx.fillRect(x+w-155+j,y+180-d+k,15,4)
  ctx.fillStyle='#156b61'
 }
 ctx.restore()
 txt(label,x+23,y+31,18,ink,800)
 txt(o?locationName(o):'从紫薇斋出发',x+22,y+82,34,ink,900,'left',serif)
 txt(o?clockText(o.sky.hour)+'  ·  '+seasons[o.sky.rain>.2?3:o.sky.cloud>.45?2:1]+'  ·  '+(o.player.air?'航拍':o.player.aboard?'乘车':o.player.ride?'骑行':'步行'):'漫步校园后自动保存',x+24,y+124,20,ink,720)
 const values=o?[o.stamps.length,o.friends.length,creditsEarned(o.grades),totalFish(o.logbook),o.honors.best]:[stamps.size,friends.size,creditsEarned(grades),totalFish(logbook),honors.best]
 box(x,y+160,w,50,15,'#06493f')
 txt(['打卡','相遇','学分','鱼获','通关'].map((s,i)=>s+' '+values[i]).join('    '),x+w/2,y+185,18,paper,710,'center')
}
function panel(tab=pocket,auto=recent,slot=backup,settings=prefs,demo=false){
 const w=min(W-44,590),x=demo&&!portrait?W-w-70:(W-w)/2,y=(H-658)/2
 const l=x+24,n=w-48,half=(n-12)/2
 if(!demo)box(0,0,W,H,0,'#001a21a3')
 box(x,y,w,658,29,'#072f31f7')
 txt('荔园随行卡',l,y+46,34,paper,900,'left',serif)
 txt('LIYUAN    /    1.0',x+w-108,y+47,16,lime,800,'right')
 btn('dismiss','×',x+w-83,y+17,60,58,false,36)
 const key=(k,a,X,Y,B,sel=false)=>btn(k,a,X,y+Y,B,60,sel,22)
 if(tab==='confirm'||tab==='overwrite'){
  const over=tab==='overwrite'
  txt(over?'覆盖手动存档？':'读取这份存档？',l,y+126,26,lime,800)
  travelPass(l,y+168,n,over?auto:pending,over?'当前进度':'将要读取的进度')
  txt(over?'原手动存档将被替换。':'这会替换当前进度和自动存档。',l,y+432,22,paper,700)
  txt(over?'自动存档不受影响。':'手动存档和本机设置不受影响。',l,y+474,20,'#b7dad0',600)
  key('save','取消',l,550,half);key('commit',over?'确认覆盖':'确认读取',l+half+12,550,half,true)
  return
 }
 key('save','我的存档',l,90,half,tab==='save');key('options','游戏设置',l+half+12,90,half,tab==='options')
 let tip=''
 if(tab==='save'){
  travelPass(l,y+170,n,auto,auto?'自动存档  /  '+(demo?'刚刚保存':new Date(auto.date).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})):'校园档案')
  txt(slot?'手动存档   ·   '+locationName(slot)+'    '+clockText(slot.sky.hour):'手动存档   ·   空',l,y+414,20,paper,730)
  const field=(ok,k,s,X,Y,sel)=>ok?key(k,s,X,Y,half,sel):txt(s,X+half/2,y+Y+30,21,'#719793',700,'center')
  field(auto,'write','手动保存',l,446,true);field(slot,'read','读取存档',l+half+12,446)
  field(auto,'export','导出文件',l,518);key('import','导入文件',l+half+12,518,half)
  tip=canStore?'本机保存，换设备前请先导出文件。':'浏览器限制了存储，请导出文件备份。'
 }else{
  const row=(k,title,opts,v)=>{
   let a=(n-119)/3
   txt(title,l,y+v+30,21,paper,730)
   opts.forEach((s,i)=>key(k+i,s,l+126+i*a,v,a-7,i===settings[k]))
  }
  row('quality','画面',['流畅','均衡','高清'],192)
  row('sound','声音',['静音','轻柔','标准'],295)
  row('look','转向灵敏度',['慢','中','快'],398)
  row('size','触控摇杆',['小','中','大'],501)
  tip='摇杆大小适用于手机漫游和裂缝挑战。'
 }
 txt(demo?tip:pocketMsg||tip,x+w/2,y+614,19,'#b7dad0',670,'center')
}
