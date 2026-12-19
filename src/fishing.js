// Species, lengths and coin values are game parameters.
const species=[
 ['金红锦鲤',0xfff4d7,0xfa542a,24,46,12,'花色'],
 ['银鲫',0xd1e2d1,0x598991,11,25,6,'常见'],
 ['青草鱼',0xbad475,0x357665,21,45,8,'常见'],
 ['蓝尾鲈',0x90ddef,0x2976b9,15,32,10,'花色'],
 ['荷花鲤',0xffc6da,0xe34472,18,37,16,'稀有'],
 ['荔枝龙鱼',0xffcf58,0xe23332,38,65,28,'传说']
]
const rods=[['竹青',0x199884,0],['晚霞',0xff5c45,18],['流金',0xf6b527,45]]
const blankLog=()=>({coins:0,owned:[true,false,false],rod:0,counts:species.map(()=>0),best:species.map(()=>0)})
const logKey='liyuan-wenshan-04'
let logbook=blankLog(),fishing,stored=true
try{
 const data=JSON.parse(playerStore.getItem(logKey))
 if(data&&data.counts?.length===6&&data.best?.length===6&&data.owned?.[data.rod]&&rods[data.rod])logbook=data
}catch{stored=false}
const saveLog=()=>{try{playerStore.setItem(logKey,JSON.stringify(logbook));stored=true}catch{stored=false}}
const found=b=>b.counts.filter(Boolean).length,totalFish=b=>b.counts.reduce((a,v)=>a+v,0)
function nearLake(){return !state.aboard&&!state.air&&hypot(state.x+523,state.y-26)<8}
function goFish(){
 jump(8);resetInput();state.page='fish'
 fishing={phase:'ready',t:0,book:false,rod:logbook.rod,index:0}
}
function fishTone(notes){
 if(!prefs.sound)return
 try{
  fx??=new AudioContext();fx.resume()
  notes.forEach((n,i)=>{
   let o=fx.createOscillator(),g=fx.createGain(),t=fx.currentTime+.125*i
   o.frequency.value=n;o.connect(g);g.connect(fx.destination)
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09*volume(),t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+.56)
   o.start(t);o.stop(t+.6)
  })
 }catch{}
}
function setPhase(phase){fishing.phase=phase;fishing.t=0}
function nextFish(){
 let n=totalFish(logbook),unknown=species.map((_,i)=>i).filter(i=>!logbook.counts[i])
 if(!n)return 0
 if(unknown.length&&n%3===2)return unknown[floor(Math.random()*unknown.length)]
 const pick=Math.random()
 return [0.18,.47,.71,.86,.96,1].findIndex(v=>pick<v)
}
function fishTick(dt){
 const f=fishing;f.t+=dt
 if(f.phase==='cast'&&f.t>=.89){setPhase('wait');fishTone([415,260])}
 else if(f.phase==='wait'&&f.t>=f.wait){setPhase('bite');fishTone([790,1185])}
 else if(f.phase==='bite'&&f.t>5){f.why='鱼游走了，试试早点收竿';setPhase('miss')}
 else if(f.phase==='lift'&&f.t>=1.68){setPhase('catch');fishTone([659,784,988,1318])}
}
function dial(f){return .5-.47*cos(TAU*f.t/(2.46-.055*f.index))}
const band=f=>.175+(f.rod*.022)-(f.index===5?.026:0)
function fishAction(k){
 let f=fishing,b=logbook
 if(k==='leave'){jump(8);return}
 if(k==='book'||k==='closeBook'){f.book=k==='book';f.hint='';return}
 if(f.book){
  if(!/^rod[012]$/.test(k))return
  let i=Number(k[3]),price=rods[i][2]
  if(!b.owned[i]){
   if(b.coins<price){f.hint='还差 '+(price-b.coins)+' 枚荔枝币';return}
   postMoney('鱼竿 · '+rods[i][0],-price);b.owned[i]=true
  }
  b.rod=f.rod=i;f.hint='已装备「'+rods[i][0]+'」';saveLog();fishTone([660,880]);return
 }
 if(k!=='cast')return
 if(['ready','miss','catch'].includes(f.phase)){
  f.index=nextFish();f.wait=1.25+Math.random()*1.45
  f.center=totalFish(b)===0?.5:.36+.28*Math.random()
  setPhase('cast');fishTone([360,515]);return
 }
 if(f.phase!=='bite')return
 const error=abs(dial(f)-f.center)
 if(error>band(f)){f.why='偏了一点，等白点进入绿色区再收竿';setPhase('miss');fishTone([392,262]);return}
 const i=f.index,s=species[i]
 f.cm=round(10*lerp(s[3],s[4],Math.random()))/10
 f.perfect=error<.052;f.coins=s[5]+(f.perfect?3:0)
 f.fresh=!b.counts[i];f.record=f.cm>b.best[i]
 b.counts[i]++;b.best[i]=max(b.best[i],f.cm);postMoney('钓鱼 · '+species[i][0],f.coins)
 saveLog();setPhase('lift');fishTone([523,784])
}
