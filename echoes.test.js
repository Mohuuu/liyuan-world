import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {createContext,runInContext} from 'node:vm'
function game(){
 const noop=()=>{}
 const app=createContext({
  ...Object.fromEntries(['max','min','abs','floor','round','sin','cos','PI','atan2','hypot'].map(k=>[k,Math[k]])),
  document:{hidden:false},T:{Object3D:class{}},V:()=>({}),playerStore:{getItem:()=>null,setItem:noop},
  clamp:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp:(a,b,k)=>a+(b-a)*k,ease:x=>x*x*(3-2*x),
  nearLake:()=>true,state:{page:'play'},logbook:{},resetInput:noop,checkpoint:noop,saveLog:noop,fishTone:noop,freshShop:()=>({}),shop:()=>({}),
  riftSound:{unlock:noop,sound:noop}
 })
 const run=src=>runInContext(src,app)
 for(const name of ['gear','arenas','rift','tour','swans'])run(readFileSync(new URL('./src/'+name+'.js',import.meta.url),'utf8'))
 return run
}
test('mirror sites rotate after a ranked win, never on retry, practice or preview',()=>{
 const run=game()
 run("duel=scriptedDuel(12,'dream',1)")
 assert.equal(run('duel.fractures.length'),3)
 assert.equal(run('activeArena()'),0)
 run('duel.practice=true; saveHonor(duel)')
 assert.equal(run('honors.count'),0)
 run('duel.practice=false; saveHonor(duel);saveHonor(duel)')
 assert.equal(run('honors.count'),1)
 assert.equal(run('activeArena()'),2)
 run("realmAction('again')")
 assert.equal(run('duel.site'),2)
 assert.equal(run('duel.fractures.length'),0)
 run("duel.win=false;duel.phase='end';realmAction('again')")
 assert.equal(run('duel.site'),2)
 assert.equal(run('nextArena(3)'),0)
})
test('lake dodges shorten recovery, ground strikes leave land craters only',()=>{
 const run=game()
 run("const lake=scriptedDuel(2.02,'dream',2),land=scriptedDuel(2.02,'dream',0)")
 assert.ok(run('land.cool>lake.cool&&lake.dodges===1&&lake.redDodges===1'))
 assert.equal(run('level(lake,lake.pits[0].x,lake.pits[0].z)'),1.12)
 assert.ok(run('level(land,land.pits[0].x,land.pits[0].z)<.3'))
})
test('clock stun cannot interrupt a red attack, and each run has only three dials',()=>{
 const run=game()
 run("duel=encounter('fight',3,false,3);duel.beast.move={red:true};arenaBreak(duel)")
 assert.equal(run('duel.fractures.length'),0)
 run('duel.beast.move=null;for(let i=0;i<6;i++)arenaBreak(duel)')
 assert.equal(run('duel.fractures.length'),3)
 assert.ok(run('duel.beast.stun>0'))
})
test('five tosses count once each, and every swan gets a turn',()=>{
 const run=game()
 run("startFeeding()")
 for(let i=0;i<5;i++){
  run("feeding.target=.5;feeding.aim=PI*.5/(2.56+feeding.turn*.22);feedAction('toss');feedAction('toss');feedTick(.86);feedTick(.3);feedTick(.77)")
 }
 assert.ok(run("feeding.phase==='end'&&feeding.score===10&&feeding.best===5"))
 assert.ok(run('lakeFriends().rounds===1&&lakeFriends().best===10&&lakeFriends().love.every(n=>n>=2)'))
 assert.equal(run("nestTitle(lakeFriends())"),'湖畔熟客')
 run("feedAction('birdAgain');feedAction('toss');feedTick(2)")
 assert.equal(run('feeding.score'),0)
 assert.equal(run('lakeFriends().love.reduce((a,b)=>a+b,0)'),10)
 assert.equal(run("validFlock({rounds:0,best:11,love:[1,2,3]})"),false)
})
