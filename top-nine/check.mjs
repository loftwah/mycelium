import assert from 'node:assert/strict'
import {themes,rank} from './src/backend/rank.mjs'
for(const {title,items} of Object.values(themes)){
 const {labels,alt}=rank(title,items)
 assert.deepEqual(labels,items)
 items.forEach((item,i)=>assert.ok(alt.includes('#'+(i+1)+' '+item)))
}
