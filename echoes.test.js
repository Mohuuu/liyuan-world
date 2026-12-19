import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {createContext,runInContext} from 'node:vm'
function game(){
 const noop=()=>{}
 const app=createContext({
  ...Object.fromEntries(['max','min','abs','floor','round','sin','cos','PI','atan2','hypot'].map(k=>[k,Math[k]])),
  document:{hidden:false},T:{Object3D:class{}},V:()=>({}),playerStore:{getItem:()=>null,setItem:noop},
  clamp:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp:(a,b,k)=>a+(b-a)*k,ease:x=>x<=0?0:x>=1?1:x*x*(3-2*x),
  nearLake:()=>true,state:{page:'play'},logbook:{},resetInput:noop,checkpoint:noop,saveLog:noop,fishTone:noop,freshShop:()=>({}),shop:()=>({}),
  riftSound:{unlock:noop,sound:noop}
 })
 const run=src=>runInContext(src,app)
 for(const name of ['gear','impact','arenas','rift','tour','swans','cityfilm'])run(readFileSync(new URL('./src/'+name+'.js',import.meta.url),'utf8'))
 return run
}
test('mirror sites rotate after a ranked win, never on retry, practice or preview',()=>{
 const run=game()
 run("duel=cityFilm.sample('schoolWave',2.4);duel.win=true;duel.phase='end'")
 assert.equal(run('duel.fractures.map(f=>f.id).join()'),'0')
 assert.equal(run('activeArena()'),4)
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
 assert.equal(run('nextArena(3)'),4)
 assert.equal(run('nextArena(4)'),0)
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

function combat(site=4){
 const run=game()
 run(`const q=encounter('fight',3,true,${site}),h=q.hero,b=q.beast
  h.x=-2;h.z=b.z=0;b.x=2;q.wait=80
  function advance(n,fire=false){for(let j=0;j<n&&q.phase==='fight';j++)duelTick(q,1/120,0,0,fire)}`)
 return run
}
test('no timed collapse or automatic third-punch damage to scenery',()=>{
 for(const site of [0,1,4]){
  const run=combat(site)
  run('advance(1200); advance(200,true)')
  assert.ok(run('q.blows>=3&&q.fractures.length===0'))
 }
})
test('directional melee and monster impacts respect wall contact',()=>{
 const run=combat()
 run('h.x=8;b.x=4;duelTick(q,1/120,1,0,true);advance(34)')
 assert.ok(run("q.fractures.length===1&&q.fractures[0].id===10&&q.fractures[0].why==='fist'&&b.hp===b.cap"))
 assert.equal(run("smash(q,{x:10,z:0,id:10},'throw')"),false)
 run('slamWalls(q,0,0,4);slamWalls(q,-9.3,0,3.54)')
 assert.equal(run('q.fractures.map(f=>f.id).join()'),'10,2')
})
test('waves travel along the cast direction and stop at the first intact facade',()=>{
 const run=combat(1)
 run('castPulse(q,false,1,0);h.yaw=Math.PI;advance(124)')
 assert.ok(run('q.cast.done&&q.cast.hit&&b.hp===b.cap-53&&q.fractures.length===0'))
 run('q.powerCD=0;castPulse(q,false,0,-1);advance(120)')
 assert.ok(run('q.cast.done&&!q.cast.hit&&q.fractures.length===1&&q.fractures[0].id===0'))
 const city=combat()
 city('h.z=b.z=3.3;castPulse(q,false,1,0);advance(120)')
 assert.ok(city('q.cast.hit&&q.fractures.length===0'))
 city('h.z=0;q.powerCD=0;castPulse(q,false,1,0);advance(120)')
 assert.ok(city("q.fractures.length===1&&q.fractures[0].id===10&&q.fractures[0].why==='wave'&&q.cast.d<13"))
})
test('both fighters can throw, impact once, and choose different facades',()=>{
 const run=game()
 run("const attack=cityFilm.sample('throw',2.8),caught=cityFilm.sample('counter',3.5),school=cityFilm.sample('schoolToss',2.45)")
 assert.ok(run("attack.throws===1&&attack.pits.length===1&&attack.fractures.length===1&&attack.fractures[0].id===10&&attack.beast.hp===attack.beast.cap-31"))
 assert.ok(run("caught.caught===1&&caught.pits.length===1&&caught.fractures.length===1&&caught.fractures[0].id===2&&caught.hero.hp===151"))
 assert.equal(run('school.fractures.map(f=>f.id).join()'),'1')
})
test('point-blank throw sweeps from the attacker, respects cooldown and threats',()=>{
 const run=combat()
 assert.equal(run('b.x=9;beginToss(q,false)'),false)
 assert.equal(run('b.x=5;h.x=9.5;b.move={snatch:true};beginToss(q,false)'),false)
 assert.equal(run('b.move={red:true};beginToss(q,false)'),false)
 assert.ok(run('b.move=null;q.charms=4;beginToss(q,false,1,0)'))
 run('advance(180)')
 assert.ok(run('b.hp===b.cap-39&&b.x<=10.24&&q.fractures.length===1&&q.pits.length===1&&!q.toss'))
 assert.equal(run('beginToss(q,false)'),false)
 const open=combat(2)
 open('beginToss(q,false);advance(240)')
 assert.ok(open('q.pits.length===1&&q.fractures.length===0&&b.hp===b.cap-19'))
})
test('half life unlocks a manual transformation that survives healing for this round',()=>{
 const run=combat()
 run('h.hp=93;ignite(q)')
 assert.ok(run('!h.power&&!q.ready'))
 run('h.hp=92;lowHealth(q);replenish(q,1)')
 assert.ok(run('q.ready&&!h.power&&h.hp>h.cap/2'))
 run('ignite(q);castPulse(q,false);advance(120)')
 assert.ok(run('h.power&&boosted(q,12)===18&&b.hp===b.cap-80'))
 assert.ok(run("!encounter('fight',3,true,4).hero.power"))
})
test('two accessory slots, no free healing by button presses and no overheal',()=>{
 const run=combat()
 run("q.phase='gate';equip(q,4)")
 assert.equal(run('q.charms'),3)
 run('equip(q,2);equip(q,4)')
 assert.equal(run('honors.trinkets'),5)
 run("q.phase='fight';equip(q,1);h.hp=120;guardDown(q);guardUp(q);dashHero(q,1);advance(124);replenish(q,2)")
 assert.ok(run('h.hp===120&&q.heals===0&&q.charms===5'))
 run('h.hp=181;q.inv=.9;didDodge(q,true)')
 assert.ok(run('h.hp===185&&q.heals===4'))
 assert.equal(run("cityFilm.sample('dodge',1.8).heals"),15)
 assert.equal(run("cityFilm.sample('block',1.6).heals"),18)
 run('q.charms=2;h.hp=100;q.inv=0;b.move={red:false};h.guarding=true;q.target={x:h.x,z:h.z};resolveStrike(q,false)')
 assert.equal(run('h.hp'),111)
})
test('a lethal wave continues its path during the victory pose without another hit',()=>{
 const run=combat()
 run("b.hp=20;castPulse(q,false);advance(110)")
 assert.ok(run("q.win&&q.phase==='finish'&&q.blows===1&&!q.cast.done"))
 run("for(let i=0;i<72;i++)finishTick(q,1/120)")
 assert.ok(run("q.blows===1&&q.fractures.length===1&&q.fractures[0].id===10&&q.cast.done"))
})
