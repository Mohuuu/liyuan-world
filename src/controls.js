// Only free exploration owns the pointer. Menus, cutscenes and mini-games use a cursor.
let mouseMode=!mobile,guide=null,menuWelcome=false,lockPending=false,softLook=false,hadLock=false,expectedExit=false
const canExplore=()=>state.page==='play'&&!pocket&&!campusMenu
const locked=()=>document.pointerLockElement===hud
const looking=()=>locked()||softLook
function freeLook(on){
 if(softLook===on)return
 softLook=on;hover='';hud.style.cursor=on?'none':'default'
}
function releaseLook(){
 freeLook(false)
 if(locked()){expectedExit=true;document.exitPointerLock()}
}
// Relative mouse motion also works within the canvas when the host denies pointer lock.
// Only ask for the native lock during a gesture. A timed prologue finish has no gesture.
function grabLook(native=true){
 if(manual||!mouseMode||!canExplore()||locked())return
 freeLook(true)
 if(!native||lockPending||!hud.requestPointerLock)return
 lockPending=true
 const failed=()=>{lockPending=false}
 try{hud.requestPointerLock()?.catch(failed)}catch{failed()}
}
document.addEventListener('pointerlockerror',()=>{lockPending=false})
document.addEventListener('pointerlockchange',()=>{
 lockPending=false
 if(locked()){
  freeLook(false);expectedExit=false;hadLock=true;hover=''
  if(!canExplore())releaseLook()
 }else{
  const escaped=hadLock&&!expectedExit&&canExplore()&&!document.hidden
  hadLock=expectedExit=false
  if(escaped)setMenu(true)
 }
})
hud.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!locked())freeLook(false)})
addEventListener('blur',()=>freeLook(false))
function turnView(dx,dy,s=state){
 if(cruise&&goal>=0&&hypot(dx,dy)>2)cruise=false
 const factor=[.6,1,1.65][prefs.look]
 const bounds=s.aboard&&s.first?[-1.32,.91]:s.first||s.air?[-1.53,1.35]:[-1.19,.125]
 s.yaw+=dx*.0041*factor
 s.tilt=clamp(clamp(s.tilt,...bounds)-dy*.0035*factor,...bounds)
 if(guide&&guide.step===1)guide.pan+=hypot(dx,dy)
}
document.addEventListener('mousemove',e=>{
 if(!looking()||!canExplore()||e.sourceCapabilities?.firesTouchEvents)return
 // Ignore pointer warps when the browser switches between a menu and the canvas.
 if(softLook&&hypot(e.movementX,e.movementY)>max(200,hud.clientHeight*.33))return
 turnView(e.movementX,e.movementY)
})
function setMenu(open){
 campusMenu=open;hover='';resetInput();last=0
 if(open){
  releaseLook()
  menuWelcome=guide?.step===3
  if(menuWelcome)finishGuide(true)
 }else{menuWelcome=false;grabLook()}
 paint()
}
function beginGuide(){
 if(state.aboard||state.air||delivery)return
 if(state.ride)toggleCycle()
 guide={step:0,pan:0,start:state.dist}
 until=0;showUI=true
}
function finishGuide(done=false){
 guide=null;putLocal('liyuan-guide-11',true)
 if(!done)note(nearestKite())
}
function guideTick(){
 if(!guide||!canExplore())return
 if(delivery||state.air||state.aboard){guide=null;return}
 const {step,start,pan}=guide
 if(step===0&&state.dist<start)guide.start=state.dist
 if((step===0&&state.dist-start>=2)||(step===1&&pan>=55)||(step===2&&state.ride)){
  guide.step++;fishTone([660,880]);until=0
 }
}
function guideHUD(){
 if(!guide||campusMenu||!showUI)return
 const step=guide.step
 const tips=hand&&!mouseMode?['推动左下摇杆，走出两米','在空白处上下滑动，看看四周','轻点右边的「骑车」','点左上角「菜单」，看看还能做什么']:
  ['用 W A S D 走出两米',looking()?'移动鼠标环顾，向下看一看':'点击空白处，再移动鼠标环顾','按 B 骑上单车','按 Tab 打开校园菜单']
 const w=min(630,W-40),x=(W-w)/2,y=portrait?235:W<1270?208:34
 const size=hand?22:23
 box(x,y,w,102,21,uiGlass)
 for(let i=0;i<4;i++)box(x+22+i*38,y+21,30,6,3,i<=step?lime:'#ffffff44')
 txt('新生指引   '+(step+1)+' / 4',x+186,y+25,18,uiMint,760)
 txt(tips[step],x+22,y+65,size,paper,770)
 const sw=hand?135:150
 phoneKey('skipGuide',hand&&!mouseMode?'跳过教程':'X  跳过教程',x+w-sw-14,y+16,sw,70,'#214557','',20)
}
function deskPlay(){
 const s=state,[i,d]=closest()
 roadMarks()
 shade(0,0,W,142,'#021c3873','#04223700')
 if(delivery){
  deliveryUI()
  if(goal>=0&&trail.length>0){
   const v=trail[min(5,trail.length-1)]
   marker(W/2,229,atan2(v[0]-s.x,v[1]-s.y)-s.yaw,22)
  }
 }else{
  const place=s.aboard?stops[halt?station:(station+1)%6][0]:d<84?spots[i][0]:'粤海校区'
  const mode=s.air?'航拍 '+round(s.z)+'m':s.aboard?'L1 小巴':s.ride?'骑行':'步行'
  box(28,26,270,91,22,uiGlass)
  txt(place,49,54,26,paper,800)
  txt(mode+'   ·   '+clockText(day.hour)+'   '+weatherText(),49,90,17,uiMint,720)
  hit('sky',28,26,270,91)
  if(!guide&&goal>=0&&trail.length){
   const a=trail[min(4,trail.length-1)],x=(W-372)/2
   box(x,40,372,60,25,uiGlass);marker(x+30,70,atan2(a[0]-s.x,a[1]-s.y)-s.yaw,15)
   txt(spots[goal][0]+'   '+round(targetDist)+' m',x+66,70,21,lime,760)
   phoneIcon('close',x+339,70,paper,24);hit('cancel',x+308,40,64,60)
  }
 }
 minimap(W-115,119,78)
 if(delivery)buttons=buttons.filter(b=>b.key!=='map')
 phoneKey('mobileMenu','Tab  菜单',29,129,164,53,uiGlass,'menu',19)
 if(!delivery&&!guide)phoneKey('hideUI','H  取景',204,129,110,53,uiGlass,'',19)
 if(looking()){dot(W/2,H/2,4,'#07273388');dot(W/2,H/2,2.3,paper)}
 const tips=[]
 if(goal>=0)tips.push(cruise?'Z  停止跟随':'Z  沿线走')
 if(delivery)tips.push('R  交餐','Tab  配送菜单')
 else if(s.aboard)tips.push('V  切换视角','E  '+(halt?'立即下车':exitAt<0?'下站下车':'取消预约'))
 else if(s.air)tips.push('Q / E  降低或升高','F  回地面')
 else{
  if(nearLake())tips.push('R  钓鱼','Y  喂天鹅')
  if(nearbyArena()>=0)tips.push('G  裂缝')
  if(nearClass())tips.push('R  上课')
  if(nearby()>=0)tips.push('E  上车')
  if(nearPal&&chatEnd<=day.t)tips.push('C  打招呼')
  if(i===1&&d<18)tips.push('N  驿站创业')
  if(!tips.length)tips.push('B  '+(s.ride?'还车':'骑车'),'M  地图')
  if(!guide)tips.push('V  换视角')
 }
 if(looking()&&!delivery)tips.push('Tab  菜单')
 const help=looking()?tips.join('      '):'点击画面用鼠标环顾      Tab  菜单'
 const w=min(W-110,max(360,help.length*17))
 box(W/2-w/2,H-87,w,52,24,uiGlass)
 txt(help,W/2,H-61,19,paper,720,'center')
 if(chatWith&&chatEnd>day.t&&!delivery&&hypot(chatWith.pos.x-s.x,chatWith.pos.y-s.y)<12){
  const [n,t]=locals[chatWith.path.i]
  box(W/2-315,H-181,630,70,20,uiGlass)
  txt(n+'   ·   '+t,W/2,H-146,20,uiMint,760,'center')
 }else if(elapsed<until||elapsed<chimeAt+.62){
  txt(elapsed<chimeAt+.62?'叮 铃 ♪':msg,W/2,H-125,22,lime,800,'center',sans,6)
 }
 txt('© OpenStreetMap contributors',W-22,H-19,15,paper,500,'right',sans,4)
}
function playUI(){
 if(hand)phonePlay();else deskPlay()
 if(campusMenu)menuSheet();else guideHUD()
}
