const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const vm=require('node:vm')
const window={}
for(const name of ['data','previews','covers','multiplayer']){
  vm.runInNewContext(readFileSync('docs/'+name+'.js','utf8'),{window})
}
test('assigned illustrations stay separate from upstream media',()=>{
  const cards=window.catalog.filter(m=>!window.previews[m.id]&&window.vantaCover.has(m.id))
  assert.ok(cards.length>=300)
  assert.equal(new Set(cards.map(m=>window.vantaCover(m.id))).size,cards.length)
  assert.equal(window.vantaCover('unassigned'),null)
  for(const m of cards){
    assert.ok(!window.previews[m.id])
    assert.match(window.vantaCover(m.id),/^data:image\/svg/)
  }
})
test('directory has distinct projects with checked, linked evidence',()=>{
  const urls=new Set()
  for(const p of window.multiplayer){
    assert.ok(!urls.has(p.url))
    urls.add(p.url)
    assert.ok(['Active','Experimental','Announced','Unconfirmed'].includes(p.status))
    assert.ok(['Roleplay','Multiplayer'].includes(p.type))
    assert.ok(p.name&&p.summary&&p.evidence&&p.format)
    assert.match(p.checked,/^\d{4}-\d\d-\d\d$/)
    for(const u of [p.url,p.source].filter(Boolean))assert.equal(new URL(u).protocol,'https:')
  }
})
