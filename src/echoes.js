// A fixed-step replay, independent of the player's active save and interaction counters.
const echoes=(()=>{
 const cards=[
  ['文山湖  /  早安','今天，先去喂天鹅','有三个小家伙在湖边等我。'],
  ['湖畔来客  /  好感 +2','轻一点，别吓到它','等白点滑进金区，撒一把谷粒。'],
  ['镜像荔园  /  入口迁移','湖面上，怎么多了个洞？','裂缝离开了田径场。'],
  ['01   北区田径场','挡住这一拳','白光亮起，反击！'],
  ['02   设计教学楼','一掌击穿镜像','梦幻套发波，第一段回廊崩塌。'],
  ['02   设计教学楼','投向左翼','砸中哪一段，那一段才会坍塌。'],
  ['03   文山湖','红光来了，闪！','躲开砸水重击，借返潮再次闪避。'],
  ['04   时光广场','让时间停一下','击碎刻盘，趁怪兽凝滞时追击。'],
  ['镜像荔园  /  裂缝闭合','把怪兽留在另一边','胜利后，下一道裂缝将在别处开启。'],
  ['文山湖  /  晚安','它们还在等我','回到湖畔。今天的荔园，安然无恙。']
 ]
 let i,v
 function cameraAt(t){
  i=floor(t/2.5);v=t/2.5-i
  if(i>=10){skyline(t,(t-25)/5);return}
  setFilm(17.48,t)
  if(i<2||i===9){
   setFilm(i===9?17.82:8.5,t)
   const a=i===1?1.84*clamp((v-.09)/.84):0
   swanScene(t,{order:[0],turn:0,phase:i===1?'throw':i===9?'end':'aim',age:a,gain:2,dir:1})
   if(i===1)lakeView([-.68-.17*v,portrait?.89:1.32,1.17+.26*v],[portrait?-.75:-.9,4.02,.36],portrait?52:39)
   else if(i===9)lakeView([1.2-1.6*v,.61,1.45+.46*v],[0,4.3,.61],portrait?60:43)
   else if(!portrait)lakeView([.6-1.17*v,.82,1.25+.58*v],[0,4.36,.53],42)
   return
  }
  if(i===2){
   const q=encounter('gate',1,false,2);q.t=2.49*v
   drawRealm(q,t);studentModel.root.visible=false
   mirrorView([-6+v*7,5-v*2,22-v*10],[0,8,-6],portrait?56:48)
   return
  }
  const [site,key,start,length]=[
   [0,'perfect',.71,2.56],[1,'dream',2.27,2.11],[1,'dream',4.38,3.42],
   [2,'dream',1.26,1.81],[3,'dream',2.22,2.15],[2,'dream',6.48,3.72]
  ][i-3]
  const q=i===4||i===5?cityFilm.sample(i===4?'schoolWave':'schoolToss',v*2.49):scriptedDuel(start+v*length,key,site)
  drawRealm(q,t)
  const x=(q.hero.x+q.beast.x)/2,z=(q.hero.z+q.beast.z)/2
  if(i===4||i===5){
   const sign=i===4?1:-1
   mirrorView([sign*(5-8*v),i===4?6+v*3:10+v*6,(portrait?29:23)+sign*(1-2*v)],[0,7.8,-6],portrait?48:46)
  }else if(i===7)mirrorView([4-7*v,6+2*v,22],[0,6.8,-4],portrait?57:48)
  else if(i===6)mirrorView([x+2-4*v,12-v*3,z+19],[x-1.1,3.99,z],portrait?55:46)
  else mirrorView([x-3.9+6*v,5.35+1.7*v,z+(portrait?18:16.4)-2*v],[x,4.99,z],portrait?56:47)
 }
 function titles(city=false,fresh=false){
  const welcome=fresh&&campusPromo==='tour',ride=fresh&&campusPromo==='sunset'
  if(city||fresh){i=floor(state.time/2.5);v=state.time/2.5-i}
  let t=state.time,p=portrait,x=.052*W,mid=W/2
  shade(0,0,W,H*.25,'#061c30a0','#00103000')
  shade(0,H*.53,W,H*.47,'#080d2000','#050e22f5')
  if(i<10){
   const [tag,title,sub]=welcome?newcomerFilm.labels[i]:ride?sunsetFilm.labels[i]:fresh?freshFilm.labels[i]:city?cityFilm.labels[i]:cards[i],c=i>=3&&i<9?'#ffcc91':'#d9ff98'
   if(fresh&&!ride&&!welcome&&i===0)admission(v,true)
   if(fresh&&!ride&&!welcome&&i===5){
    const flash=clamp(max(1-v*9,v>.319?1-(v-.319)*8:0))
    if(flash)box(0,0,W,H,0,'rgba(255,251,242,'+flash+')')
   }
   brand(x,46,.89);txt(welcome?'荔园世界   /   1.6':ride?'荔园世界   /   1.5':fresh?'荔园世界   /   1.4':city?'荔园世界   /   1.3':'荔园世界   /   1.2',W-x,67,22,paper,790,'right',sans,7)
   if(city&&i>=4&&i<=7){
    const hp=cityFilm.life(),cap=i===5?150:185,yy=p&&!manual?202:112,cured=hp>72
    box(x,yy,266,71,14,'#071529e6')
    txt('生命   '+hp+' / '+cap,x+16,yy+24,22,paper,780)
    if(cured)txt('+'+(hp-72),x+247,yy+24,26,lime,900,'right')
    box(x+16,yy+46,234,9,4,'#ffffff42')
    box(x+16,yy+46,234*hp/cap,9,4,cured?lime:'#ffb271')
   }
   if(ride)sunsetFilm.overlay(i,v)
   const y=H*(p?.784:.818)+10*(1-ease(v*6))
   ctx.save();ctx.globalAlpha=.43+.57*ease(v*8)
   box(x,y-124,6,23,3,c);txt(tag,x+19,y-112,22,c,810,'left',sans,7)
   txt(title,x-4,y-46,min(p?59:70,(W-x*2)/title.length),paper,900,'left',serif,10)
   txt(sub,x,y+26,p?26:27,paper,670,'left',sans,7);ctx.restore()
   box(x,H-72,W-2*x,3,1,'#ffffff55');box(x,H-72,(W-2*x)*t/25,3,1,'#ffdfa4')
  }else{
   shade(0,0,W,H,'#07214556','#0a1a35ac')
   const a=ease((t-25)*2.5),y=H*(p?.316:.29)
   ctx.save();ctx.globalAlpha=a;ctx.translate(mid,18*(1-a))
   txt('L I Y U A N    W O R L D     /     V '+(welcome?'1.6':ride?'1.5':fresh?'1.4':city?'1.3':'1.2'),0,y-96,22,'#fff4bf',800,'center',sans,6)
   txt('荔园世界',0,y,p?121:132,paper,900,'center',serif,11)
   txt(welcome?'荔   园   新   生':ride?'落   日   骑   行':fresh?'入   学   风   云':city?'镜   城   交   锋':'湖   畔   回   响',0,y+104,41,'#ffe59f',830,'center',serif,8)
   if(manual&&window.promoQR){
    const size=p?242:193,h=y+(p?188:156)
    box(-size/2-6,h-6,size+12,size+12,12,'#fff');ctx.imageSmoothingEnabled=false
    ctx.drawImage(window.promoQR,-size/2,h,size,size)
    txt(welcome?'扫码试玩   ·   荔园世界':'扫码试玩   ·   深圳大学粤海校区',0,h+size+54,p?25:23,paper,730,'center',sans,5)
    txt('liyuan-world.pages.dev',0,h+size+94,22,'#dbfbc0',760,'center',sans,5)
   }
   ctx.restore()
   if(!manual&&a>.84&&fresh)portalBtn(welcome?'watchPlay':ride?'watchSun':'watchFresh',welcome?'进入荔园':ride?'骑去看日落':'观看序章',mid-138,y+206,276,77,true,26)
   else if(!manual&&a>.84&&city)portalBtn('watchCity','前往镜城',mid-138,y+206,276,77,true,26)
   else if(!manual&&a>.84){
    portalBtn('watchBirds','去喂天鹅',mid-231,y+201,219,75,true,25)
    portalBtn('watchRift','进入裂缝',mid+12,y+201,219,75,false,25)
   }
  }
  credits()
  if(!manual){
   portalBtn(welcome?'sunset':ride?'fresh':fresh?'city':city?'echoes':'previous',welcome?'1.5 预告':ride?'1.4 预告':fresh?'1.3 预告':city?'1.2 预告':'1.1 预告',W-472,114,148,61)
   portalBtn('sound',music.muted?'开声音':'静音',W-312,114,112,61)
   portalBtn('home','退出预告',W-188,114,150,61)
  }
 }
 return {cameraAt,titles}
})()
