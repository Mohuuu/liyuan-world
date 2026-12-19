// V1.1 feature, played entirely in the local renderer.
const feature=(()=>{
const source=shot
let i,v
const scenes=[
 ['昨晚  ·  文山湖','金鱼给我送了封信','我把深圳大学做成了游戏。'],
 ['寄件人  ·  明天的我','「傍晚，去田径场。」','纸上还沾着湖水。'],
 ['17:30  ·  镜像荔园','「另一座荔园，醒了。」','那里有只怪兽，正在等我。'],
 ['07:42  ·  早八','可是再不出发','我就要迟到了！'],
 ['07:51  ·  环校线','师傅，等一下！','搭一段小巴，让风把我吹醒。'],
 ['08:00  ·  教学楼','刚好赶上点名','三门小课，九个学分。'],
 ['12:30  ·  文山湖','午休，甩一竿','猜猜今天会上钩的，是鱼还是信？'],
 ['14:00  ·  宿舍区','下午接一单外卖','从菜鸟驿站出发，把午餐送到楼下。'],
 ['14:48  ·  菜鸟驿站','还有一整车快递','眼疾手快，按箱号上架。'],
 ['16:30  ·  站长日记','后来，我买下了驿站','扩建店面，派出骑手，招募加盟商。'],
 ['17:30  ·  田径场','信上说的那一刻，到了','走进裂缝，变身守护者苍翎。'],
 ['起始套  /  连击','迎上去，出拳！','直拳，摆拳，接一记重击。'],
 ['职业套  /  格挡','等这一瞬白光','完美格挡，反击！红光记得闪开。'],
 ['梦幻套  /  蓄能','守住另一座荔园','双掌发波，击穿镜像。']
]
function cameraAt(t){
 i=Math.floor(t/2.5);v=t/2.5-i
 if(i<=2)legacyShot([3.46,6.71,10.01][i]+[3.22,3.28,3.32][i]*v)
 else if(i===4)legacyShot(17.38+3.60*v)
 else if(i===9){
  setFilm(15.4,t);showYard(stationDemo,null,17.55+v*2.5,'film')
  const dest=V(5200,5196,1.67)
  view(V(5205-4*v,5186.9,2.05+v*.94),dest,portrait?49:45)
 }else if(i===12)legacyShot(13.36+3.98*v)
 else if(i===11||i===13){
  setFilm(17.42,t)
  let q=i===11?scriptedDuel(.12+2.12*v,'start'):scriptedDuel(2.38+1.35*v,'dream')
  drawRealm(q,t)
  let x=(q.hero.x+q.beast.x)/2,z=(q.hero.z+q.beast.z)/2
  const hit=q.impact?clamp(1-(q.t-q.impact.at)/.2):0,r=i===11?15:20
  mirrorView([x+3.2-6.4*v+hit*.18,(i===11?4.9:9)+v*1.27,z+r+(portrait?2:0)-v*1.35-hit*.42],[x,4.93,z],portrait?55:47)
 }else if(i>=14)skyline(t,(t-35)/5)
 else{
  source(({3:3,5:9,6:12,7:15,8:18,10:33})[i]+(i===3?2.799:2.999)*v)
  if(i===10&&portrait)camShift=.18
  if(i===8)cam.fov=portrait?71-v*5:40-v*3
 }
}
function titles(){
 const x=W*.055,p=portrait,mid=W/2,t=state.time
 shade(0,0,W,H*.24,'#08192da8','#07192d00')
 shade(0,H*.49,W,H*.51,'#080f2b00','#030c23f9')
 if(i<14){
  brand(x,48,.91)
  txt('荔园世界   /   1.1',W-x,69,21,paper,800,'right',sans,7)
  const [place,title,sub]=scenes[i],accent=i>=10?'#ffbe80':'#e0ffa0'
  const y=H*(p?.767:.805)+12*(1-ease(v*6))
  ctx.save();ctx.globalAlpha=(.38+.62*ease(v*7))*(1-.53*ease((v-.92)/.08))
  box(x,y-125,6,25,2,accent)
  txt(place,x+19,y-111,22,accent,790,'left',sans,6)
  txt(title,x-4,y-47,min(p?58:67,(W-2*x)/title.length),paper,900,'left',serif,9)
  txt(sub,x,y+25,p?26:27,paper,670,'left',sans,6)
  ctx.restore()
  box(x,H-76,W-2*x,3,1,'#ffffff52');box(x,H-76,(W-2*x)*t/35,3,1,'#f7dc99')
 }else{
  shade(0,0,W,H,'#07133851','#06173da3')
  let a=ease((t-35)*2.3)
  ctx.save();ctx.globalAlpha=a;ctx.translate(mid,(1-a)*17)
  const y=H*(p?.32:.29)
  txt('L I Y U A N    W O R L D     /     V 1.1',0,y-96,22,'#fff1c2',760,'center',sans,6)
  txt('荔园世界',0,y,p?121:132,paper,900,'center',serif,11)
  txt('明  天  的  来  信',0,y+104,35,'#ffe39c',800,'center',serif,8)
  const h=y+(p?228:190)
  txt('今天也要守护荔园',0,h,p?34:30,paper,800,'center',serif,8)
  ctx.restore()
  if(a>.8)portalBtn('watchPlay',recent?'继续漫游':'开始游戏',mid-134,h+48,268,77,true,27)
 }
 credits()
 if(!manual){
  portalBtn('classic','初版预告',W-472,114,148,61)
  portalBtn('sound',music.muted?'开声音':'静音',W-312,114,112,61)
  portalBtn('home','退出预告',W-188,114,150,61)
 }
}
return {cameraAt,titles}
})()
