import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createContext,runInContext} from 'node:vm'
import test from 'node:test'

function campus(){
 const store=new Map()
 const app=createContext({
  playerStore:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
  document:{addEventListener(){}},window:{ready:true},addEventListener(){},
  logbook:{coins:0},loopPath:[[]],fishTone(){},resetInput(){},pressed:{},joy:{},elapsed:0,
  hypot:Math.hypot,round:Math.round,max:Math.max,min:Math.min,
  spots:[['紫薇斋',53,489]],idx:()=>0,hand:true,note(){},
  state:{page:'home',x:53,y:489,speed:0}
 })
 const run=s=>runInContext(s,app)
 for(const name of ['route','pocket','station'])run(readFileSync(new URL('./src/'+name+'.js',import.meta.url),'utf8'))
 return {app,store,run}
}
test('previewing honors from home leaves a new player without a checkpoint',()=>{
 const {app,store,run}=campus()
 run("openBiz('awards');checkpoint();shopAction('closeBiz')")
 assert.equal(app.state.page,'home')
 assert.equal(run('recent'),null)
 assert.equal(store.size,0)
})
test('previewing honors neither changes a saved location nor advances the shop',()=>{
 const {run}=campus()
 run("recent={goal:8};shop().level=1;shop().elapsed=719;openBiz('awards');businessTick(3);checkpoint();quitBiz()")
 assert.equal(run('shop().elapsed'),719)
 assert.equal(run('recent.goal'),8)
})
test('a rider who overshoots the customer can follow the same route and stop again',()=>{
 const {run}=campus()
 run('state.page="play";delivery={dest:0,time:45};goal=0;field=new Uint8Array([4]);cruise=true;trace();businessTick(.05)')
 assert.ok(run('delivery.arrived&&!cruise&&goal===0&&field'))
 run('state.x=67;businessTick(.05)')
 assert.equal(run('delivery.arrived'),false)
 run('toggleCruise();state.x=62;state.speed=8;businessTick(.05)')
 assert.ok(run('delivery.arrived&&!cruise&&state.speed===0&&delivery.time<45'))
})
