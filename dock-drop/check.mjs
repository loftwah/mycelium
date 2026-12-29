import assert from 'node:assert/strict'
import { fresh, coach, place } from './engine.js'
for(const w of [168,60,12,2]){
 const state={...fresh(),w,x:10}
 for(let x=-100;x<=100;x++) {
  const landed=place(state,x,'off')
  assert.equal(coach(state,x)==='Drop now', landed.combo===1)
 }
}
