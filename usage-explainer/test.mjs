import assert from 'node:assert/strict'
import {compare,demo,parse} from './src/backend/compare.mjs'
import {writeFileSync} from 'node:fs'
const first=compare(...demo)
assert.equal(first.first,4600)
assert.equal(first.last,7360)
assert.equal(first.delta,2760)
assert.deepEqual(first.changes.map(x=>x.delta),[3300,-1300,450,310])
assert.deepEqual(first.unknown.map(x=>x.id),['archive','search'])
assert.equal(compare(demo[0],demo[1].replace('5700','200')).delta,-2740)
for(const bad of ['','2026-02-29\nhelp 10','2026-12-09\nhelp 0\nhelp 1','2026-12-09\nhelp -1','2026-12-09\nhttps://example.org 12','2026-12-09\nhelp 1e10','0'.repeat(8193)])assert.throws(()=>parse(bad))
assert.equal(compare('2026-01-01\na 0','2026-01-02\na ?').delta,null)
assert.equal(compare('2026-01-01\na 0','2026-01-02\na 0').delta,0)
assert.throws(()=>compare(...demo.slice().reverse()))
demo.forEach((s,i)=>writeFileSync(i?'later.txt':'earlier.txt',s+'\n'))
console.log('Passed example, altered input, invalid input, unknown, explicit zero and reversed dates')
