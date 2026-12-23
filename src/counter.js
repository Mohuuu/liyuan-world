const creamPaper='#fff5d9',orangeHot='#ffab57',seaDark='#052c31',dimMint='#acd1c8'
function ticket(k,label,x,y,w,h=56,hot=0,sz=21){
 let c=hot===2?orangeHot:hot?lime:'#205052',fg=hot?seaDark:paper
 box(x,y,w,h,13,k===hover?creamPaper:c)
 txt(label,x+w*.5,y+h*.5,sz,k===hover?ink:fg,820,'center')
 hit(k,x,y,w,h)
}
function deliveryUI(){
 if(!delivery)return
 const d=delivery,near=mealDistance()<=10
 let w=portrait?418:440,x=(W-w)/2,y=portrait?223:99
 box(x,y,w,74,17,seaDark)
 txt('外卖  ·  '+spots[d.dest][0],x+18,y+23,21,orangeHot,820)
 txt(Math.ceil(d.time)+' 秒    '+round(mealDistance())+' m    +'+d.pay+' 币',x+18,y+51,19,paper,680)
 if(near)ticket('deliver','交给同学',x+w-126,y+10,115,54,1,20)
 else txt(planning>=0?'规划中':cruise?'跟随中':hand?'点沿线走':'按 Z 跟随',x+w-68,y+37,20,lime,760,'center')
}
function sortUI(b){
 const j=b.job,i=j.flight?j.last:j.list[j.i],w=min(W-44,674),x=(W-w)/2
 box(x,24,w,122,20,seaDark)
 txt('卸货入库',x+25,62,33,creamPaper,900,'left',serif)
 txt('已分拣  '+j.i+' / 9',x+w*.52,61,24,lime,830,'center')
 txt(Math.ceil(j.seconds)+' 秒',x+w-26,62,25,j.seconds<10?'#ff8c6c':paper,780,'right')
 box(x+23,101,w-46,9,5,'#255154')
 box(x+23,101,(w-46)*j.seconds/35,9,5,orangeHot)
 const y=H-202
 box(x,y-12,w,187,22,seaDark)
 txt(j.flash>0?'货架不对  ·  扣 3 秒':j.flight?'入库中…':'看箱号，送到对应货架   ·   '+('ABC'[i]||'')+' '+(areas[i]||''),W/2,y+24,24,j.flash>0?'#ff9471':paper,810,'center')
 let a=(w-48)/3
 for(let r=0;r<3;r++){
  let left=x+16+(a+8)*r
  box(left,y+55,a,70,14,tint(swatches[r]))
  txt((r+1)+'    '+'ABC'[r]+'  '+areas[r],left+a/2,y+90,24,paper,850,'center',sans,4)
  hit('bin'+r,left,y+55,a,70)
 }
 txt('每件 8 币  ·  全对奖励 24 币',x+20,y+150,18,dimMint)
 txt('放弃本车',x+w-20,y+150,18,paper,680,'right')
 hit('closeBiz',x+w-154,y+128,150,49)
}
function counter(b=biz,s=shop(),demo=false){
 if(b.job)return sortUI(b)
 const awards=b.tab==='awards'||b.tab==='board'
 const w=min(590,W-28),x=portrait?(W-w)/2:30,y=portrait?H-695:61,h=661
 box(x,y,w,h,26,'#052c31f7')
 const l=x+23,n=w-46
 const line=(str,Y,size=21,color=paper,X=l,align='left')=>txt(str,X,y+Y,size,color,740,align)
 function key(k,str,X,Y,width=n,hot=0,sz=21,height=54){ticket(k,str,l+X,y+Y,width,height,hot,sz)}
 function duo(k,t,k2,t2,Y,on=1,second=0){
  key(k,t,0,Y,n/2-6,on);key(k2,t2,n/2+6,Y,n/2-6,second)
 }
 line(awards?'荔园荣誉馆':'菜鸟驿站',48,32,creamPaper)
 if(!awards)purse(l+235,y+46,demo?{coins:648}:logbook)
 else line('三冠收藏',48,19,orangeHot,l+235)
 key('closeBiz','×',n-61,17,61,0,34,59)
 const tabs=['work','manage','riders','journal','awards']
 tabs.forEach((k,i)=>key(k,[s.level&&!demo?'站长':'接单','店面','派单','账本','荣誉'][i],i*(n+8)/5,92,(n-32)/5,+(k===b.tab||k==='journal'&&b.tab==='log'||k==='awards'&&awards),21))
 const r=forecast(s),cap=s.level,site=branches[s.sites],next=s.level?'扩至 '+(cap+1)+' 级':'收购驿站'
 const label=rankIndex(s)
 const opening=!cap&&!demo,need=max(0,prices[0]-logbook.coins)
 const progress='首单 '+(s.orders?'✓':'0/1')+'｜卸货 '+min(1,s.loads)+'/1 车｜开店 '+logbook.coins+'/'+prices[0]+' 币'
 if(opening&&b.tab==='work'){
  const step=!s.orders?'short':!s.loads?'load':need?'short':'buy',o=offer(0),f=offer(1)
  line('见习店员   /   开一家自己的驿站',183,21,lime)
  line(progress,239,22,creamPaper)
  const tip=!s.orders?'取餐后跟着导航，把餐交给同学。':!s.loads?'把 9 件快递放上对应货架，全部正确再奖 24 币。':need?'还差 '+need+' 币，再跑一单或卸一车。':'条件已达成！收购后每天按处理件数结算。'
  line(tip,287,20,dimMint)
  key(step,step==='load'?'去卸货    /    最高 96 币':step==='buy'?'收购驿站    /    '+prices[0]+' 币':(s.orders?'再接一单':'接首单')+'    /    '+spots[o.dest][0]+'   +'+o.pay+' 币',0,327,n,1,24,74)
  line('其他工作',446,20,dimMint)
  const choices=[['short',spots[o.dest][0]+'   +'+o.pay+' 币'],['far',spots[f.dest][0]+'   +'+f.pay+' 币'],['load','卸货入库']].filter(([k])=>k!==step)
  const a=(n+9)/choices.length
  choices.forEach(([k,title],i)=>key(k,title,i*a,475,a-9,0,choices.length>2?16:20,62))
 }else if(cap&&b.tab==='work'&&!demo){
  const left=Math.ceil((720-s.elapsed)/(b.fast?60:1))
  const active=s.areas.reduce((total,num)=>total+num,0)
  const eta=floor(left/60)+' 分 '+String(left%60).padStart(2,'0')+' 秒'
  line('站长日志    /    第 '+r.day+' 日   ·   '+r.title,183,22,lime)
  box(l,y+218,n,106,17,'#134949')
  line('预计净收入',248,18,dimMint,l+19)
  line((r.net>=0?'+':'')+r.net+' 币',292,32,r.net<0?'#ffb695':lime,l+19)
  line('距结算'+(b.fast?'   ×60':''),248,18,dimMint,l+n-19,'right')
  line(eta,291,26,creamPaper,l+n-19,'right')
  line('预计入库 '+r.pieces+' / '+r.arrivals+' 件    ·    当日上限 '+r.capacity+' 件',355)
  line('骑手出勤 '+active+' / '+s.riders+' 人    ·    预计配送 '+r.jobs+' 单',393,20,dimMint)
  key('firstDay',b.fast?'停止加速':(s.days?'加速到本日结算':'看看第一天收益')+'   ·   ×60',0,426,n,1,22,63)
  duo('jobs','亲自接单 / 卸货','riders',s.riders?'安排骑手':'招募骑手',506,0,2)
 }else if(b.tab==='work'||b.tab==='jobs'){
  line(ranks[label]+'    /    外卖 '+s.orders+' 单  ·  卸货 '+s.loads+' 车',183,21,lime)
  line('从驿站取餐，按导航送到同学手中。',225,21)
  for(let i=0;i<2;i++){
   let o=offer(i),v=253+i*72
   line(spots[o.dest][0]+'   ·   '+o.time+' 秒',v+28,22)
   key(i?'far':'short','接单  +'+o.pay+' 币',n-191,v,191,i?0:1)
  }
  line('货车到站   /   9 件快递，按箱号上架',425,22)
  key('load','卸货入库    ·    最高 96 币',0,459,n,2)
  line(cap?'点「站长」返回。卸货可提高当天处理上限。':'收购条件    送餐 1 单  ·  卸货 1 车  ·  160 币',550,20,dimMint)
 }else if(b.tab==='manage'){
  line((cap?'门店 Lv.'+cap:'见习店员')+'   ·   口碑 '+s.rep+'   ·   '+ranks[label],181,22,lime)
  line(cap?r.title+'   预计到件 '+r.arrivals+'   处理上限 '+r.capacity+' 件':'接单和卸货攒下第一笔收购款',226)
  line(cap?'件费 2 币   ·   每日店租 '+r.cost+' 币   ·   加班容量 +'+s.extra:'收购后按件计费，每天自动结算。',263,19,dimMint)
  key('buy',cap===4?'店面已满级':next+'    /    '+prices[cap]+' 币',0,290,n,cap===4?0:1)
  line('加盟点  '+s.sites+'/3   ·   每日收租 '+r.rent+' 币',388,23)
  line(site?'下家  '+site[0]+'    租金 +'+site[2]+'/日    开店费 '+site[1]:'文山湖、元平体育馆、设计教学楼均已营业',429,20,dimMint)
  key('site',site?'招募加盟商    ·    需要 '+(s.sites+2)+' 级店和 '+(s.sites+1)*12+' 骑手单':'加盟网络已建成',0,456,n,site?2:0)
  line('累计骑手单 '+s.meals+'    ·    累计投入 '+s.invest+' 币',548,20)
 }else if(b.tab==='riders'){
  const free=s.riders-s.areas.reduce((a,b)=>a+b,0)
  line('在岗 '+(s.riders-free)+' / '+s.riders+'    ·    每人可送 '+r.rate+' 单',184,22,lime)
  line('每单 +6 币，出勤每人 19 币 / 日。排班每天沿用。',222,20,dimMint)
  for(let i=0;i<3;i++){
   let Y=251+i*70
   line(areas[i]+'    '+r.served[i]+' / '+r.demand[i]+' 单',Y+27,23)
   key('dispatch-'+i,'−',n-217,Y,70,0,28)
   line(s.areas[i]+' 人',Y+27,21,creamPaper,l+n-108,'center')
   key('dispatch+'+i,'＋',n-70,Y,70,1,25)
  }
  key('hire',s.riders===4?'团队满员':'招募骑手   ·   '+(90+60*s.riders)+' 币    /    空闲 '+free+' 人',0,476,n,2)
  line('本日配送净收入  '+(r.food-r.wage)+' 币',556,20)
 }else if(b.tab==='journal'){
  const d=s.reports[b.offset]||r
  line((s.reports.length?'第 '+d.day+' 日  /  已结算':'今日试算  /  待营业')+'    净收益 '+(cap?d.net:0)+' 币',184,23,lime)
  const rows=[['快递收入',d.pieces+' 件',d.fee],['配送收入',d.jobs+' 单',d.food],['加盟租金','',d.rent],['骑手工资','',-d.wage],['门店租金','',-d.cost]]
  rows.forEach(([name,count,num],i)=>{
   line(name,233+i*40);line(cap?count:'',233+i*40,19,dimMint,l+186)
   line(cap?(num>0?'+':'')+num:'—',233+i*40,21,num<0?'#ffae87':paper,l+n-8,'right')
  })
  line('累计利润 '+s.profit+'    ·    总入库 '+s.parcels+' 件    ·    投资 '+s.invest,443,20,orangeHot)
  key('older','前一天',0,485,139);key('newer','后一天',153,485,139);key('log','收支流水',307,485,n-307,1)
 }else if(b.tab==='log'){
  line('最近 25 笔  /  日期按经营日记',181,20,dimMint)
  if(!s.ledger.length)line('还没有收支，先去接一单吧。',252)
  s.ledger.slice(b.offset,b.offset+6).forEach(([d,why,a,bal],i)=>{
   const Y=228+i*43;line('D'+d+'   '+why,Y,19);line((a>=0?'+':'')+a,Y,20,a<0?'#ffae87':lime,l+n-140,'right')
   line('余 '+bal,Y,19,paper,l+n,'right')
  })
  duo('journal','经营日报','nextLog','下一页',504)
 }else if(b.tab==='awards'){
  const all=stageGoals(),earned=all.filter(x=>x[1]).length
  line(earned===3?'✦   荔园传奇    /    三冠达成':'终极称号  ·  荔园传奇     '+earned+' / 3',185,25,lime)
  all.forEach(([title,done,detail],i)=>{
   line((done?'◆  ':'◇  ')+title,236+i*84,23,done?orangeHot:creamPaper)
   line(detail,271+i*84,19,dimMint)
  })
  line('创业   /   '+ranks[label]+'    ·    下一级 '+(['送餐和卸货各 1 次','收购驿站','骑手送满 20 单','开出加盟店','达成实业家','已满级'][label]),488,19,orangeHot)
  line(s.secret?'隐藏称号 · 听湖人    谢谢你，听见湖的回信。':'湖边的传闻  ·  日落时分，车铃响三声……',532,20)
  duo('card','收藏纪念卡','board','联网排行榜',579,1,2)
 }else if(b.tab==='board')boardUI(line,key,duo)
 if(!awards){
  box(l,y+577,n,2,0,'#41726c')
  line(cap?b.tab==='work'?'门店 Lv.'+cap+'    累计利润 '+s.profit+' 币':'D'+r.day+'  '+r.title+'   预计净收 '+r.net+' 币':opening?(b.tab==='work'?'开店后每天自动结算':progress):'营业后将自动结算',610,19,dimMint)
  if(cap){
   if(b.tab==='work')key('journal','看日报',n-147,592,147,0,20,47)
   else key('rush',b.fast?'恢复常速':'加速 ×60',n-147,592,147,b.fast?2:0,20,47)
   box(l,y+634,n-168,6,3,'#31595b');box(l,y+634,(n-168)*s.elapsed/720,6,3,lime)
  }else if(!opening||b.tab==='work')key('manage','查看店面',n-147,592,147,1,20,47)
 }
 if(!demo&&bizNote&&elapsed<bizUntil){
  box(l,y+155,n,55,15,'#ffe2a5');line(bizNote,182,19,ink,l+n/2,'center')
 }
 if(!demo&&b.confirm){
  buttons=[];const [why,cost]=quote(b.confirm,s)
  box(x,y,w,h,25,'#061d28ef')
  line(why+'？',216,32,lime,l+n/2,'center')
  line('支出 '+cost+' 币    ·    剩余 '+(logbook.coins-cost)+' 币',288,24,creamPaper,l+n/2,'center')
  let effect=b.confirm==='buy'?'新上限 '+[32,52,80,118][s.level]+' 件 / 日，店租 '+[22,34,48,65][s.level]+' 币':b.confirm==='hire'?'加入空闲队伍，请在派单页分配片区':'每个经营日收取固定租金'
  line(effect,345,20,dimMint,l+n/2,'center')
  duo('no','取消','ok','确认投资',405)
 }
}
