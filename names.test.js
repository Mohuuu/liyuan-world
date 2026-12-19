import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {createContext,runInContext} from 'node:vm'
import worker from './worker.js'

test('all 65,536 rolls have readable, distinct campus names',()=>{
 const run=createContext({})
 runInContext(readFileSync('src/byname.js','utf8'),run)
 const names=Array.from({length:65536},(_,i)=>run.schoolName(i))
 assert.equal(new Set(names).size,names.length)
 assert.ok(names.every(s=>/^[\u4e00-\u9fff]{3,4}·[\u4e00-\u9fff]{3}$/.test(s)))
})
test('a legacy player sees the same local and public name without disclosing the player key',async()=>{
 const token='c'.repeat(64)
 const local=createContext({crypto,TextEncoder,manual:false,boardKey:'board',localRead:k=>k==='board'?token:null,putLocal:()=>true})
 runInContext(readFileSync('src/byname.js','utf8'),local)
 await local.initCard()
 let player
 const DB={
  prepare:()=>({bind(p){player=p;return this}}),
  async batch(){
   const results=[{player,score:140,code:'LYTEST',crowns:0}]
   return [{results},{results}]
  }
 }
 const body=JSON.stringify({op:'read',token})
 const response=await worker.fetch(new Request('https://game.local/api/board',{method:'POST',body,headers:{'content-length':String(body.length),'content-type':'application/json'}}),{DB})
 const {mine,rows}=await response.json()
 for(const row of [mine,...rows]){
  assert.ok(!('player' in row)&&!('token' in row))
  assert.equal(local.schoolName(row.byname),runInContext('heroName',local))
 }
})
