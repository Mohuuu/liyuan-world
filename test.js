import assert from 'node:assert/strict'
import test from 'node:test'
import {evaluate} from './worker.js'
const win=[12,9,6,5,1,4,3,90,3200,1,1,30,1360,4]
test('three crowns and independent boards',()=>{
 assert.deepEqual(evaluate(win),{points:3000,waves:5,profit:3200,crowns:3})
 const higher=win.slice();higher[3]=8;higher[8]=5000
 assert.deepEqual(evaluate(higher),{points:3000,waves:8,profit:5000,crowns:3})
 win.forEach((_,i)=>{if(i<9){const s=win.slice();s[i]=[11,8,5,4,0,3,2,79,2999][i];assert.ok((evaluate(s)?.points||0)<3000)}})
})
test('empty and impossible statistics',()=>{
 assert.equal(evaluate(Array(14).fill(0)),null)
 for(const i of [0,1,2,4,5,6,13]){let s=win.slice();s[i]++;assert.equal(evaluate(s),null)}
 for(const i of [9,10,11,13]){let s=win.slice();s[i]=0;assert.equal(evaluate(s),null)}
 assert.equal(evaluate(['hi']),null)
})
