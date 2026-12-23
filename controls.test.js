import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createContext,runInContext} from 'node:vm'
import test from 'node:test'

// Run the game scripts against minimal input and persistence adapters, without WebGL.
function setup(native=true){
 const events={}
 const listen=(k,fn)=>events[k]=fn
 const app=createContext({
  state:{page:'play',dist:0,tilt:-.2,yaw:0},prefs:{look:1,sound:1},pocket:'',delivery:null,cruise:false,goal:-1,
  hud:{addEventListener:listen,style:{},clientHeight:800},
  document:{addEventListener:listen,getElementById:()=>({pause(){},play:async()=>{}})},
  mobile:false,manual:false,addEventListener:listen,showUI:true,until:0,last:0,hover:'',campusMenu:false,
  nearestKite:()=>"最近的纸鸢",resetInput(){},paint(){},fishTone(){},note(){},checkpoint(){},hypot:Math.hypot,max:Math.max,
  clamp:(v,l,h)=>Math.max(l,Math.min(v,h)),toggleCycle:()=>{app.state.ride=!app.state.ride},
  recent:null,volume:()=>.5,dayAction:()=>{app.state.page='play'},
  putLocal:(k,v)=>app[k]=v,localRead:k=>app[k]
 })
 function lock(target){app.document.pointerLockElement=target;events.pointerlockchange()}
 app.hud.requestPointerLock=()=>{if(!native)throw new Error('Denied');lock(app.hud)}
 app.document.exitPointerLock=()=>lock(null)
 const run=code=>runInContext(code,app)
 for(const f of ['controls','story'])run(readFileSync(new URL('./src/'+f+'.js',import.meta.url),'utf8'))
 return {run,app,events}
}

test('a downward drag lowers pitch and instantly reverses even at the lower limit',()=>{
 const {app,run}=setup()
 for(const mode of [{},{ride:true},{first:true},{air:true},{aboard:true},{aboard:true,first:true}]){
  app.state={tilt:-.2,yaw:0,...mode}
  run('turnView(0,60)')
  assert.ok(app.state.tilt<-.2)
  const min=run('turnView(0,5000);state.tilt')
  assert.ok(run('turnView(0,-1);state.tilt')>min)
 }
})

for(const native of [true,false])test('menu releases mouse and stops camera motion, native lock '+native,()=>{
 const {app,run,events}=setup(native)
 run('grabLook()')
 assert.equal(run('locked()'),native)
 events.mousemove({movementX:31,movementY:22})
 const before=app.state.yaw
 assert.ok(before>0)
 run('setMenu(true)')
 assert.equal(run('looking()'),false)
 events.mousemove({movementX:31,movementY:22})
 assert.equal(app.state.yaw,before)
 run('setMenu(false)')
 assert.ok(run('looking()'))
 if(native){
  app.document.exitPointerLock()
  assert.ok(app.campusMenu)
 }
})

test('first visit, prologue replay and returning saves are independent',()=>{
 const {app,run}=setup()
 assert.ok(run('firstVisit()'))
 run('startStory(false);finishStory()')
 assert.equal(app.state.page,'home')
 assert.ok(run('firstVisit()'))
 app.recent={}
 assert.equal(run('firstVisit()'),false)
 app.recent=null
 run('startStory(true);finishStory()')
 assert.equal(app.state.page,'play')
 assert.equal(run('guide.step'),0)
 run('finishGuide()')
 assert.equal(run('guide'),null)
 assert.equal(run('firstVisit()'),false)
 assert.equal(app['liyuan-guide-11'],true)
})

test('guide requires moving, looking, mounting and opening the menu',()=>{
 const {app,run}=setup()
 run('beginGuide();turnView(100,0);state.dist=2;guideTick();guideTick()')
 assert.equal(run('guide.step'),1)
 run('turnView(0,56);guideTick();toggleCycle();guideTick()')
 assert.equal(run('guide.step'),3)
 run('setMenu(true)')
 assert.ok(app.campusMenu&&run('menuWelcome'))
 assert.equal(run('guide'),null)
 assert.ok(app['liyuan-guide-11'])
})

test('stalled opening audio cannot freeze the film, and hidden tabs do not advance it',()=>{
 const {run,app}=setup()
 run('startStory(true);openingMusic.currentTime=2;advanceStory(.02)')
 assert.equal(app.state.time,2)
 run('for(let i=0;i<120;i++)advanceStory(.025)')
 assert.ok(Math.abs(app.state.time-5)<1e-6)
 app.document.hidden=true
 run('advanceStory(.05)')
 assert.ok(Math.abs(app.state.time-5)<1e-6)
})
