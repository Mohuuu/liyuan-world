// Keep the illustrated shell responsive while the game bundle and geometry download.
function startLoading(expected,local){
 const root=document.getElementById('busy'),message=document.getElementById('progress')
 let current=0,problem=false
 function update(value,step){
  if(problem||value<current||Math.floor(value)===current&&current>5)return
  current=Math.floor(value)
  if(step)message.textContent=step
  root.querySelector('output').textContent=current+'%'
  root.querySelector('i').style.width=current+'%'
 }
 function fail(text){
  if(problem||window.ready)return
  problem=window.failed=true;message.textContent=text
  root.className='failed';root.querySelector('button').hidden=false
 }
 let idle
 function watch(){
  clearTimeout(idle)
  idle=setTimeout(()=>fail('下载中断了，请检查网络后重试'),45000)
 }
 async function load(){
  const response=await fetch('campus.bin')
  if(!response.ok)throw Error(response.status)
  if(!response.body)return response.arrayBuffer()
  const parts=[],reader=response.body.getReader()
  let size=0
  for(;;){
   const {value,done}=await reader.read()
   if(done)break
   parts.push(value);size+=value.length
   watch();update(5+73*size/expected,'正在载入校园')
  }
  if(size!==expected)throw Error('Incomplete campus')
  return new Blob(parts).arrayBuffer()
 }
 function finish(){
  clearTimeout(idle)
  if(problem)return
  update(100,'欢迎来到荔园')
  window.ready=true
  if(location.search.includes('studio'))root.remove()
  else{root.className='out';setTimeout(()=>root.remove(),500)}
 }
 watch();update(3,'正在打开校园')
 const campus=local||load()
 campus.catch(()=>fail('校园资源加载失败，请检查网络后重试'))
 return {update,fail,finish,campus}
}
