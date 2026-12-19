const riftSound=(()=>{
const {pow}=Math
// The real-time synth and the video mix share the same event score.
let audioEngine=null,silent=false,barNext=0,seq=0
function createMix(context){
 const bus=context.createGain(),comp=context.createDynamicsCompressor(),out=context.createGain()
 comp.threshold.value=-14;comp.knee.value=11;comp.ratio.value=6;comp.attack.value=.004;comp.release.value=.21
 bus.connect(comp);comp.connect(out);out.connect(context.destination);out.gain.value=.8
 const noise=context.createBuffer(1,context.sampleRate*3,context.sampleRate)
 let state=546,arr=noise.getChannelData(0)
 for(let i=0;i<arr.length;i++){state=Math.imul(state,16807)>>>0;arr[i]=state/2147483648-1}
 function play(t,f,f2,d,v,w='sine',attack=.006,pan=0,lp=6500){
  let n=w==='noise',o=n?context.createBufferSource():context.createOscillator(),g=context.createGain(),fil=context.createBiquadFilter(),p=context.createStereoPanner()
  p.pan.value=pan;fil.type='lowpass';fil.Q.value=.81
  if(n){o.buffer=noise;fil.frequency.setValueAtTime(f,t);fil.frequency.exponentialRampToValueAtTime(f2,t+d)}
  else{o.type=w;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);fil.frequency.value=lp}
  g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+d)
  o.connect(fil);fil.connect(g);g.connect(p);p.connect(bus);o.start(t);o.stop(t+d+.021)
 }
 function fx(tag,v=1,t=context.currentTime+.008){
  const hit=(a,b,d,g,w='sine',at=.005,delay=0,p=0,lp=6200)=>play(t+delay,a,b,d,g*v,w,at,p,lp)
  const air=(a,b,d,g,at=.002,delay=0,p=0)=>hit(a,b,d,g,'noise',at,delay,p)
  if(['punch','quake','collapse','nova','step'].includes(tag)){
   const bass=tag==='step'?.31:tag==='punch'?.57:1.18
   hit(136,29,bass,.67);hit(77,21,bass*1.58,.525,'triangle')
   air(1670,68,.87*bass,1.4);air(5800,370,bass*.468,.68)
   if(tag==='punch'){hit(530,77,.209,.22,'sawtooth');air(560,40,.42,1.42)}
   if(tag==='collapse'||tag==='quake'||tag==='nova'){
    air(210,57,2.53,1.2,.13)
    for(let j=0;j<16;j++){
     let q=.035+j*j*.0034
     air(3333+(j*671)%4700,170,.18+.018*j,.262,.002,q,sin(j*4)*.8)
     hit(300+j*167%759,87,.144,.084,'triangle',.002,q,sin(j*3)*.75)
    }
   }
   if(tag==='nova'){hit(359,33,2.26,.23,'sawtooth',.027,0,0,980);hit(120,31,1.74,.71,'sine',.02,.16);air(4600,161,2.99,1.16)}
  }else if(tag==='dash'||tag==='swing'||tag==='miss'){
   air(177,4166,tag==='dash'?.62:.35,.7,.097);hit(332,52,.286,.133,'triangle',.051)
  }else if(tag==='roar'||tag==='growl'){
   const d=tag==='roar'?1.35:.75
   for(let j=0;j<4;j++)hit(128+8*j,35+1.81*j,d,.111,'sawtooth',.178,.047*j,(j-2)*.2,822)
   air(806,160,d,.9,.16)
  }else if(tag==='charge'||tag==='rise'){
   const d=tag==='rise'?.58:1.06
   air(210,5610,d,.6,d*.74);hit(80,467,d,.192,'triangle',d*.65)
   if(tag==='charge')for(let i=0;i<5;i++)hit(222+i*110,654+i*173,1,.061,'sine',.533,.023*i)
  }else{
   let melody=tag==='loss'?[58,55,51,46]:tag==='win'?[62,69,74,77,81,86]:[79,86]
   melody.forEach((q,i)=>{let f=440*pow(2,(q-69)/12);hit(f,f,.62,.123,'triangle',.004,i*.093);hit(f*.5,f*.5,1,.123,'sine',.005,i*.093)})
  }
 }
 const beat=60/132
 function music(i,t){
  let step=i%16,bar=floor(i/16)%8,root=[38,38,34,36,38,41,34,36][bar]
  let f=k=>440*pow(2,(k-69)/12)
  if([0,3,6,8,11,14].includes(step)){
   let note=f(root+(step===14?7:0))
   play(t,note,note*.996,.54,.148,'sawtooth',.013,0,352);play(t,note*.5,note*.5,.32,.147)
  }
  if(step%4===0||step===11){play(t,133,36,.352,.45);play(t,3722,134,.09,.26,'noise')}
  if([4,12].includes(step)){play(t,248,91,.217,.24,'triangle');play(t,5500,1140,.324,.29,'noise',.003,-.06)}
  if(step%2===0)play(t,11625,3206,.126,step%4===0?.042:.085,'noise',.003,.34)
  if(step%4===2||step===3||step===9||step===15){
   let k=[12,19,24,26,19,24,31,26][floor(step/2)],y=f(k+root)
   play(t,y,y,.518,.068,'triangle',.014,step%4?.37:-.37)
   play(t+.094,y*2,y*2,.573,.029,'sine',.031,-.41)
  }
  if(step===0||step===10){
   for(let j of [0,7,12]){let y=f(root+j+12);play(t,y,1.008*y,1.337,.03,'sawtooth',.14,j===7?.54:-.52,1102)}
  }
 }
 return {context,fx,music,period:beat/4,out}
}
function unlock(){
 if(manual)return
 try{
  audioEngine??=createMix(new AudioContext())
  audioEngine.context.resume()
  audioEngine.out.gain.value=silent?0:.8*volume()
 }catch(e){}
}
function sound(name,v=1){if(audioEngine&&!silent)audioEngine.fx(name,v)}
async function offlineMix(seconds,events){
 const sr=48000,ac=new OfflineAudioContext(2,sr*seconds,sr),mix=createMix(ac)
 for(let i=0;i*mix.period<seconds;i++)mix.music(i,i*mix.period)
 for(let e of events)if(e.what==='sfx')mix.fx(e.tag,e.v,e.at)
 mix.out.gain.setValueAtTime(.8,seconds-1.4);mix.out.gain.linearRampToValueAtTime(0,seconds-.07)
 const audio=await ac.startRendering()
 window.pcm=(i,end)=>{
  const size=min(end,audio.length)-i,buf=new Int16Array(size*2)
  for(let ch=0;ch<2;ch++){
   const data=audio.getChannelData(ch)
   for(let j=0;j<size;j++)buf[2*j+ch]=round(32767*clamp(data[j+i],-1,1))
  }
  let bytes=new Uint8Array(buf.buffer),str=''
  for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192))
  return btoa(str)
 }
 return audio.length
}

return {unlock,sound,offlineMix}
})()
