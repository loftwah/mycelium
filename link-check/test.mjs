import {inspect} from './src/backend/check.mjs'
import assert from 'node:assert/strict'
import sample from './example.json' with {type:'json'}
assert.equal(inspect(sample.before).problems.length,2)
assert.deepEqual(inspect(sample.after).problems,[])
for(const s of ['', 'https://pool.example', 'a'.repeat(32001),'<script><title>Ignored</title></script>','<body><title>Ignored</title>','<template><title>Ignored</title></template>'])assert.throws(()=>inspect(s))
for(const s of ['http://bad.example','https://u:p@bad.example','/photo','javascript:void(0)'])assert.ok(inspect(sample.after.replace('https://pool.example/swim.jpg',s)).problems.some(x=>x.includes('Replace og:image')))
assert.equal(inspect('<title>A &amp; B</title>').page,'A & B')
assert.equal(inspect('<title>Good</title><!-- <title>Bad</title> --><body><title>Bad</title>').page,'Good')
console.log('14 checks passed')
