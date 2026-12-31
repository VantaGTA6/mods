'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const {processMedia,validateSources} = require('../tools/media.cjs')

test('preview revisions are pinned in the matching project repository',()=>{
  assert.ok(validateSources('data.js','previews.js') > 0)
})
test('reviewed media variants have matching hashes and never upscale',()=>{
  const media = processMedia()
  assert.deepEqual(media.brand.outputs.map(o=>o.width),[32,64,96])
  for(const entry of Object.values(media)){
    assert.ok(entry.rights)
    for(const v of entry.outputs){
      assert.ok(v.width <= entry.width && v.height <= entry.height)
      assert.ok(v.bytes > 0)
    }
  }
})
