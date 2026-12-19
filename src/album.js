const tint=c=>'#'+c.toString(16).padStart(6,'0')
function fishPrint(i,x,y,w,seen=true){
 let [,c,d]=species[i],a=seen?tint(c):'#d3dfd2',b=seen?tint(d):'#adbfaf'
 ctx.save();ctx.translate(x,y);ctx.scale(w/200,w/200)
 const oval2=(x,y,rx,ry,color,angle=0)=>{
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,TAU);ctx.fill()
 }
 function fin(color,path){
  ctx.fillStyle=color;ctx.beginPath()
  for(let j=0;j<path.length;j+=2)ctx.lineTo(path[j],path[j+1])
  ctx.closePath();ctx.fill()
 }
 fin(b,[-44,1,-97,-28,-86,0,-97,29])
 fin(b,[-43,-17,-20,-43,33,-19])
 fin(b,[-43,12,-16,39,21,23])
 let h=[32,34,25,27,32,26][i],g=ctx.createLinearGradient(0,-h,0,h)
 g.addColorStop(0,b);g.addColorStop(.51,a);g.addColorStop(1,seen?'#fffcea':a)
 oval2(13,0,74,h,g)
 if(seen){
  ctx.save();ctx.clip()
  for(let j=0;j<4;j++){
   if(i===3)oval2(-38+24*j,-18,6,21,b,-.24)
   else if(i%2===0)oval2(-34+30*j,-17+(j%2)*11,11-j,11,b,.44)
   else for(let k=0;k<3;k++)oval2(-32+18*j+5*(k%2),-8+k*11,4,2.3,paper)
  }
  ctx.restore()
  oval2(16,10,20,8,b,-.48)
  oval2(61,-4,9,9,paper);dot(62,-4,6,ink);dot(64,-6,2,paper)
 }else txt('?',15,1,30,paper,800,'center')
 ctx.restore()
}
function purse(x,y,b){
 dot(x,y,15,'#ffd66a');dot(x,y,11,'#ff8750');dot(x-3,y-3,3,paper)
 txt(b.coins+'  荔枝币',x+23,y+1,21,paper,800)
}
function albumUI(f,b){
 box(0,0,W,H,0,'#042b29a8')
 let w=portrait?630:min(941,W-62),h=portrait?925:714
 let x=(W-w)/2,y=(H-h)/2
 ctx.save()
 box(x,y,w,h,30,'#f6f6e9')
 box(x,y,w,96,29,ink);box(x,y+56,w,42,0,ink)
 txt('文山湖图鉴',x+31,y+50,31,paper,900,'left',serif)
 txt(found(b)+' / 6',x+210,y+52,23,lime)
 purse(x+w-275,y+49,b)
 btn('closeBook','返回  ×',x+w-122,y+25,96,47,true)
 const cols=portrait?2:3,cw=(w-64)/cols
 for(let i=0;i<6;i++){
  let a=x+32+i%cols*cw,v=y+120+floor(i/cols)*177
  let seen=b.counts[i]>0
  box(a+5,v,cw-10,166,18,seen?'#e4eedd':'#ebeee5')
  txt('Nº '+num(i+1),a+21,v+21,15,'#56756d',750)
  if(seen)txt(species[i][6],a+cw-22,v+21,16,'#337669',800,'right')
  fishPrint(i,a+cw/2,v+58,161,seen)
  txt(seen?species[i][0]:'尚未发现',a+cw/2,v+109,23,seen?ink:'#829889',850,'center')
  txt(seen?b.counts[i]+' 尾    最大 '+b.best[i].toFixed(1)+' cm':'继续抛竿解锁',a+cw/2,v+141,17,'#547068',600,'center')
 }
 let v=y+h-(portrait?262:225)
 txt('我的鱼竿',x+37,v+18,24,ink,850)
 txt('升级后收竿绿区更宽',x+w-37,v+19,18,'#417664',600,'right')
 for(let i=0;i<3;i++){
  let a=x+32+i*(w-64)/3,n=(w-64)/3-10,selected=b.rod===i
  box(a+5,v+51,n,96,19,selected?ink:'#dbeadd')
  dot(a+n/2-27,v+79,8,tint(rods[i][1]))
  txt(rods[i][0],a+n/2+13,v+80,22,selected?paper:ink,850,'center')
  txt(selected?'使用中':b.owned[i]?'点击装备':rods[i][2]+' 币兑换',a+n/2+4,v+118,19,selected?lime:ink,650,'center')
  hit('rod'+i,a+5,v+51,n,96)
 }
 txt(f.hint||(!stored?'无法存储，仅本次有效':'累计钓获 '+totalFish(b)+' 尾    ·    游戏虚构鱼种与数据'),W/2,v+184,20,ink,750,'center')
 ctx.restore()
}
function fishUI(f,b,demo=false){
 if(f.book){albumUI(f,b);return}
 let phase=f.phase,t=f.t,win=phase==='catch',bite=phase==='bite',idle=phase==='ready'||phase==='miss',x=W/2
 shade(0,0,W,162,'#022e2ca3','#072a2900')
 box(32,32,portrait?302:313,66,33,deep)
 txt('文山湖',61,66,25,paper,850,'left',serif)
 purse(166,65,b)
 btn('book','图鉴  '+found(b)+'/6',W-313,37,144,56)
 btn('leave','收竿离开',W-158,37,133,56)
 if(idle&&!demo)phoneKey('swans','喂天鹅',32,114,157,62,uiGlass,'swans',23)
 if(win){
  let w=portrait?W-62:min(454,W*.39),a=portrait?31:W*.05,v=portrait?H-395:H*.243
  box(a,v,w,343,24,'#fffcefF7')
  box(a+25,v+23,129,34,17,ink)
  txt(f.fresh?'图鉴解锁':f.record?'长度新纪录':'本次钓获',a+89,v+40,18,lime,850,'center')
  txt(f.perfect?'精准收竿 +3':'文山湖',a+w-24,v+40,19,'#ae491a',800,'right')
  txt(species[f.index][0],a+26,v+103,42,ink,900,'left',serif)
  txt(f.cm.toFixed(1)+' cm',a+27,v+161,29,ink,780)
  txt('+'+f.coins+'  荔枝币',a+26,v+213,23,'#a64721',800)
  fishPrint(f.index,a+w*.736,v+161,w*.41)
  btn('cast','再抛一竿'+(hand?'':'    /    空格'),a+22,v+256,w-44,63,true,24)
 }else if(bite||idle){
  let w=min(600,W-60),v=H-(bite?215:159)
  box(x-w/2,v,w,bite?176:124,26,deep)
  txt(bite?'咬钩了！白点进入绿色区时收竿':phase==='miss'?f.why:'看浮漂，等鱼咬钩',x,v+30,22,paper,750,'center')
  if(bite){
   let left=x-w/2+35,ww=w-70
   box(left,v+61,ww,21,11,'#48736a')
   box(left+ww*(f.center-band(f)),v+61,ww*band(f)*2,21,10,'#94ed62')
   box(left+ww*f.center-2,v+57,4,29,2,ink)
   let cx=left+ww*dial(f)
   dot(cx,v+72,16,ink);dot(cx,v+72,12,paper)
   box(x-w/2+22,v+4,(w-44)*clamp(1-t/5),4,2,peach)
  }
  btn('cast',(bite?'收竿':idle&&phase==='miss'?'再试一次':'抛竿')+(hand?'':'    /    空格'),x-w/2+17,v+(bite?103:51),w-34,57,true,24)
 }else{
  box(x-172,H-109,344,67,34,deep)
  txt(phase==='cast'?'抛竿中':phase==='lift'?'上鱼了！':'等浮漂下沉'+'.'.repeat(1+floor(t*3)%3),x,H-75,25,lime,800,'center')
 }
 if(!demo)txt('© OpenStreetMap contributors',W-16,H-14,14,paper,550,'right',sans,5)
}
