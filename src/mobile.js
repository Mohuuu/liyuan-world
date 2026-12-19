// Touch layout. All positions are expressed in safe-viewport HUD units.
let campusMenu=false
const uiGlass='#0d2939eb',uiMint='#acf4d8'
const glyphs={
 menu:'M4 7H28 M4 16H22 M4 25H28',
 home:'M3 15L16 4 29 15 M7 12V28H13V20H19V28H25V12',
 pocket:'M5 4H22L28 10V28H5Z M11 5V13H22V5 M11 27V19H22V27',
 venture:'M4 13L7 5H25L28 13Q25 20 20 14Q16 20 12 14Q7 20 4 13 M6 17V28H26V17 M13 28V21H19V28',
 map:'M3 7L12 4 20 8 29 5V25L20 28 12 24 3 27Z M12 4V24 M20 8V28',
 rift:'M17 2L6 19H15L13 30 27 12H17Z',
 flight:'M3 18L28 4 19 29 15 19Z M15 19L28 4',
 stations:'M5 24V8Q5 4 10 4H22Q27 4 27 8V24Z M6 16H26 M10 20H12 M20 20H22 M9 25V28 M23 25V28',
 view:'M2 16Q16 -4 30 16Q16 36 2 16Z M20 16A4 4 0 1 1 12 16A4 4 0 1 1 20 16Z',
 awards:'M9 4H23V11Q23 20 16 20Q9 20 9 11Z M9 7H3Q3 16 10 16 M23 7H29Q29 16 22 16 M16 21V27 M10 28H22',
 tour:'M8 4L28 16 8 28Z',
 fast:'M5 23L16 12 27 23 M5 14L16 3 27 14',
 leap:'M5 14L16 3 27 14 M16 4V24 M7 29H25',
 cycle:'M12 22A5 5 0 1 1 2 22A5 5 0 1 1 12 22 M30 22A5 5 0 1 1 20 22A5 5 0 1 1 30 22 M7 22L13 11H21L15 22H7 M15 22L10 6H6 M25 22L20 5H25',
 swans:'M4 19Q13 14 20 20Q23 23 22 18L20 10Q20 4 24 4Q27 4 28 7L31 9L25 9Q23 10 26 16Q30 26 17 27Q8 28 4 19Z M8 20Q13 25 18 23',
 lake:'M2 16Q11 4 23 14L30 8V24L23 18Q11 28 2 16Z M9 15H10',
 class:'M3 6Q10 4 16 8Q22 4 29 6V25Q22 23 16 27Q10 23 3 25Z M16 8V27',
 school:'M2 12L16 5 30 12 16 19Z M8 16V23Q16 28 24 23V16 M29 13V22',
 close:'M6 6L26 26 M26 6L6 26'
}
const iconPaths={}
function phoneIcon(name,x,y,c,size=32){
 if(!glyphs[name])return
 ctx.save();ctx.translate(x-size/2,y-size/2);ctx.scale(size/32,size/32)
 ctx.strokeStyle=c;ctx.lineWidth=2.35;ctx.lineCap='round';ctx.lineJoin='round'
 ctx.stroke(iconPaths[name]??=new Path2D(glyphs[name]));ctx.restore()
}
function phoneKey(k,t,x,y,w,h,fill=uiGlass,icon=k,size=24){
 const c=fill===uiGlass||fill==='#214557'?paper:ink
 box(x,y,w,h,20,k===hover?'#fff6cc':fill)
 const col=k===hover?ink:c
 const show=!!glyphs[icon],a=x+w/2-(t.length*size+(show?44:0))/2
 if(show)phoneIcon(icon,a+16,y+h/2,col,32)
 txt(t,x+w/2+(show?22:0),y+h/2,size,col,810,'center')
 hit(k,x,y,w,h)
}
function phoneHome(){
 const w=portrait?min(650,W-48):min(690,W*.54),x=portrait?(W-w)/2:W-w-35
 const y=portrait?H-579:110,g=12
 shade(0,0,W,H*.46,'#0c1e38b9','#0c1e3800')
 shade(0,H*.41,W,H*.59,'#00223300','#06192ef7')
 const left=portrait?35:48,top=portrait?min(H*.119,155):H*.35
 brand(left,32,.89)
 txt('深圳大学  ·  粤海校区',W-34,52,21,paper,700,'right',sans,4)
 txt('荔园世界',left-3,top+33,min(portrait?99:(W-w-114)*.226,108),paper,950,'left',serif,10)
 txt('你的江湖名  ·  '+heroName,left,top+115,portrait?28:min(26,(W-w-108)/17),paper,820,'left',sans,7)
 const wide=(w-g)/2,third=(w-g*2)/3
 phoneKey(recent?'resume':'wander',recent?'继续漫游':firstVisit()?'开始游戏':'漫步荔园',x,y,w*.59,94,lime,'flight',30)
 phoneKey('rift','进入裂缝',x+w*.59+g,y,w*.41-g,94,'#ffae73','rift',25)
 ;[['start','骑车','cycle'],['lake','钓鱼'],['school','赶早八'],['map','地图'],['class','上课'],['tour','预告']].forEach(([k,t,i],n)=>{
  phoneKey(k,t,x+n%3*(third+g),y+106+floor(n/3)*87,third,75,uiGlass,i,24)
 })
 phoneKey('venture','驿站创业',x,y+280,wide,78,uiMint)
 phoneKey('awards','荣誉排行',x+wide+g,y+280,wide,78,uiGlass)
 phoneKey('pocket','存档与设置',x,y+370,wide,76,uiGlass,'pocket',22)
 phoneKey(recent?'wander':'sourceMap',recent?'重新漫步':'GitHub ↗',x+wide+g,y+370,wide,76,uiGlass,recent?'home':'',22)
 phoneKey('intro','序章',x,H-119,137,61,uiGlass,'tour',21)
 phoneKey('swans','喂天鹅',x+148,H-119,153,61,uiGlass,'swans',21)
 if(recent){txt('游戏源码   GitHub ↗',W-35,H-83,19,uiMint,800,'right',sans,4);hit('sourceMap',W-265,H-112,238,56)}
 credits()
}
function menuSheet(){
 const s=state,items=delivery?[
  ['view',s.first?'第三人称':'第一人称'],['cycle',s.ride?'还车':'骑车'],
  ['continueRun','继续送餐','flight'],[mealDistance()<=10?'deliver':'drop',mealDistance()<=10?'交给同学':'放弃订单','venture']
 ]:[
  ['venture','驿站创业'],['rift','异次元'],['map','校园地图'],['stations','小巴站台'],
  ['flight',s.air?'返回地面':'航拍'],['view',s.aboard?(s.first?'车外视角':'车内视角'):s.first?'第三人称':'第一人称'],
  ['awards','荣誉排行'],['pocket','存档设置'],['sky','时间天气'],['home','回到首页'],
  [guide?'skipGuide':'teach',guide?'跳过教程':'新手教程','school'],[goal>=0?'cancel':'continueRun',goal>=0?'结束导航':'继续漫游','cycle']
 ].filter(([k])=>!(s.aboard&&k==='flight'||s.air&&k==='view'||(s.aboard||s.air)&&k==='teach'))
 const w=min(W-52,630),x=(W-w)/2,h=136+Math.ceil(items.length/2)*89,y=(H-h)/2,a=(w-64)/2
 buttons=[];box(0,0,W,H,0,'#04152594')
 box(x,y,w,h,32,'#0b293afc')
 txt(menuWelcome?'新生指引完成！':delivery?'配送菜单':'校园菜单',x+28,y+46,32,paper,870,'left',serif)
 txt(menuWelcome?'去裂缝救小禾，或在校园里找五只纸鸢。':heroName+'    ·    纸鸢  '+featherCount()+' / 5',x+29,y+87,19,uiMint,630)
 phoneIcon('close',x+w-58,y+55,uiMint,32);hit('mobileMenu',x+w-104,y+10,88,88)
 items.forEach(([k,t,icon],i)=>phoneKey(k,t,x+24+i%2*(a+16),y+116+floor(i/2)*89,a,76,i<2?uiMint:'#214557',icon))
}
function phonePad(){
 let x=153,y=H-158,r=padRatio()
 dot(x,y,94*r,'#06253785');dot(x,y,64*r,'#edfff33b');dot(x+joy.x*60*r,y+joy.y*60*r,35*r,paper)
 const pad=min(114,106*r);hit('joy',x-pad,y-pad,2*pad,2*pad)
}
function actionDisc(k,t,x,y,hot=false,icon=k){
 dot(x,y,58,hot?lime:uiGlass)
 phoneIcon(icon,x,y-14,hot?ink:paper,34)
 txt(t,x,y+23,22,hot?ink:paper,840,'center')
 hit(k,x-58,y-58,116,116)
}
function phonePlay(){
 const s=state,[i,d]=closest(),r=portrait?77:74,near=nearby()
 roadMarks();shade(0,0,W,228,'#04152977','#04223700')
 minimap(W-r-27,r+30,r)
 if(delivery){
  buttons=buttons.filter(b=>b.key!=='map')
  phoneKey('mobileMenu','菜单',26,27,155,76,uiGlass,'menu')
  deliveryUI()
 }else{
  const mode=s.air?'航拍  '+round(s.z)+'m':s.aboard?'L1 小巴':s.ride?'骑行':'步行'
  const name=s.aboard?stops[halt?station:(station+1)%6][0]:d<84?spots[i][0]:'粤海校区'
  box(24,26,293,99,23,uiGlass)
  txt(name,44,56,26,paper,850)
  txt(mode+'   ·   '+clockText(day.hour)+'   '+weatherText(),44,96,18,uiMint,750)
  hit('sky',24,26,293,99)
  phoneKey('mobileMenu','菜单',25,137,155,73,uiGlass,'menu')
  txt('地图',W-r-27,2*r+47,21,paper,820,'center',sans,6);hit('map',W-r-100,2*r+30,146,44)
  if(!guide&&goal>=0&&trail.length){
   const a=trail[min(4,trail.length-1)],x=portrait?W/2-175:W/2-155,y=portrait?246:34
   box(x,y,350,68,24,uiGlass);marker(x+35,y+34,atan2(a[0]-s.x,a[1]-s.y)-s.yaw,14)
   txt(spots[goal][0]+'  '+round(targetDist)+' m',x+66,y+34,21,lime,740)
   phoneIcon('close',x+315,y+34,paper,24);hit('cancel',x+281,y,69,68)
  }
 }
 if(!s.aboard){
  phonePad()
  phoneKey('cruise',cruise?'停止前进':'自动前进',W/2-70,H-112,140,68,cruise?lime:uiGlass,'',22)
  actionDisc('fast',s.sprint?'常速':'加速',W-93,H-112,s.sprint)
  if(s.air){
   phoneKey('up','升高',W-165,H-363,144,78)
   phoneKey('down','降低',W-165,H-273,144,78)
   phoneKey('flight','落地',W-325,H-271,142,78,uiMint)
  }else{
   if(!delivery)actionDisc('cycle',s.ride?'还车':'骑车',W-93,H-252,s.ride)
   if(!delivery)actionDisc('leap',s.ride?'响铃':'跳跃',W-229,H-190,false,s.ride?'':'leap')
   if(!delivery&&s.ride){txt('♪',W-229,H-204,38,uiMint,800,'center')}
  }
 }else{
  phoneKey('bus',halt?'立即下车':exitAt<0?'下站下车':'取消预约',W-244,H-154,215,96,lime,'stations')
  phoneKey('view',s.first?'车外视角':'车内视角',29,H-154,215,96)
 }
 if(delivery){
  if(goal>=0&&trail.length){
   const p=trail[min(5,trail.length-1)]
   marker(W/2,portrait?347:216,atan2(p[0]-s.x,p[1]-s.y)-s.yaw,20)
  }
  return
 }
 const ground=!s.air&&!s.aboard
 const items=[]
 if(ground){
  if(nearLake())items.push(['fish','湖畔钓鱼','lake'],['swans','喂天鹅','swans'])
  if(nearbyArena()===activeArena())items.push(['rift','进入裂缝','rift'])
  if(nearClass())items.push(['class','去上课','class'])
  if(i===1&&d<18)items.push(['venture','驿站创业','venture'])
  if(near>=0&&items.length<3)items.push(['bus','上车 L1','stations'])
  if(items.length<2&&nearPal&&chatEnd<=day.t)items.push(['chat','打招呼',''])
 }
 items.forEach(([k,t,icon],n)=>{
  const w=187,x=portrait?(W-(w+9)*items.length+9)/2+n*(w+9):W-217
  phoneKey(k,t,x,portrait?H-406:H-402-n*82,w,72,n===0?lime:uiGlass,icon,23)
 })
 const talk=ground&&chatWith&&chatEnd>day.t&&hypot(chatWith.pos.x-s.x,chatWith.pos.y-s.y)<12
 if(talk){
  const j=chatWith.path.i,[name,line]=locals[j],x=W/2-266,y=H-(portrait?535:384)
  box(x,y,532,106,19,uiGlass);txt(name+'   /   '+spots[j][0],x+22,y+30,20,lime,760)
  txt('遇见  '+friends.size+' / 12',x+510,y+30,18,paper,650,'right')
  txt(line,x+22,y+72,20,paper,670)
 }else if(elapsed<until||elapsed<chimeAt+.62){
  const y=portrait?H-471:179
  const text=elapsed<chimeAt+.62?'叮 铃 ♪':msg
  const w=clamp(text.length*21+55,212,540)
  box((W-w)/2,y-26,w,52,24,uiGlass);txt(text,W/2,y,20,lime,710,'center')
 }
 txt('© OpenStreetMap contributors',W-20,H-17,15,paper,500,'right',sans,4)

}
