const test=require('node:test')
const assert=require('node:assert/strict')
const {catalog,loadCatalog,output,safeURL}=require('../tools/build.cjs')
const {report}=require('../tools/monitor.cjs')
const input=loadCatalog().map(({history,added,...m})=>m)
const versions=require('../data/versions.json')
const categories=require('../data/categories.json')
function altered(change){
  const mods=structuredClone(input)
  change(mods)
  return catalog(mods,versions,categories)
}
test('reversed input produces identical output',()=>{
  assert.equal(output(loadCatalog()),output(altered(ms=>ms.reverse())))
})
test('edits appear in the build and text remains inert',()=>{
  const changed=altered(ms=>{ms[0].description+=' </script> more information'})
  assert.ok(output(changed).includes('more information'))
  assert.ok(!output(changed).includes('</script>'))
})
test('rejects duplicate identity, alias, or slug',()=>{
  assert.throws(()=>altered(ms=>ms.push(ms[0])),/Duplicate/)
  assert.throws(()=>altered(ms=>ms.push({...ms[0],id:'copy',name:'Clone'})),/Duplicate/)
  assert.throws(()=>altered(ms=>ms.push({...ms[0],id:'copy',url:ms[0].url.toLowerCase()})),/Duplicate/)
})
test('validates dates, category, evidence and relations',()=>{
  for(const patch of [{verified_at:'2026-02-30'},{category:'typo'},{related_mods:['not-a-real-id']},{sources:[]},{verification:'Vanta-tested'},{unknown:true}]){
    assert.throws(()=>altered(ms=>Object.assign(ms[0],patch)))
  }
  assert.throws(()=>catalog(input,[...versions,versions[0]],categories))
  assert.throws(()=>catalog(input,[{...versions[0],evidence:'https://github.com/x/y'}],categories))
})
test('rejects unsafe provenance',()=>{
  for(const url of ['http://github.com/x','https://github.com@evil.invalid/x','https://x@github.com/y','https://github.com/x/y.zip','https://github.com/a/b/releases/download/file','file:///local','javascript:alert(1)']){
    assert.throws(()=>safeURL(url))
  }
})
test('monitor separates link errors, drafts, previews, aliases and new projects',async()=>{
  const m=loadCatalog().find(m=>m.id==='lpdfr')
  const before=JSON.stringify(m)
  const data=await report([m],async(url,method)=>{
    if(method==='HEAD'){if(url===m.url)throw Error('HTTP 404');return}
    if(url.includes('search/repositories'))return {items:[m.url,'https://github.com/example/new'].map(html_url=>({html_url}))}
    return ['v'+m.history[0].version,'v99.0','99.0','test'].map(tag_name=>({
      tag_name,published_at:'2099-01-01',draft:tag_name==='test',prerelease:true}))
  })
  assert.equal(data.unresolved.length,1)
  assert.equal(data.review.length,1)
  assert.equal(data.review[0].preview,true)
  assert.equal(data.discovery.length,1)
  assert.equal(JSON.stringify(m),before)
})
test('Vanta applications have distinct paths and share one release feed',async()=>{
  const apps=input.filter(m=>['vanta-explorer','vanta-world-editor'].includes(m.id))
  assert.equal(apps.length,2)
  assert.throws(()=>altered(ms=>ms.find(m=>m.id===apps[0].id).url=apps[1].url),/Invalid application/)
  const feeds=[]
  const result=await report(apps.map(m=>({...m,history:[]})),async(url,method)=>{
    if(method==='HEAD')return
    if(url.includes('search/repositories'))return {items:[{html_url:'https://github.com/VantaGTA6/Vanta'}]}
    feeds.push(url)
    return []
  })
  assert.deepEqual(feeds,['https://api.github.com/repos/VantaGTA6/Vanta/releases?per_page=15'])
  assert.deepEqual(result.discovery,[])
})
test('first publication on Vanta stays independent of upstream and review dates',()=>{
  const mods=loadCatalog()
  assert.equal(mods.find(m=>m.id==='dead-city').added,'2026-12-27')
  assert.equal(mods.find(m=>m.id==='epilogue-vi').added,'2026-12-29')
  assert.ok(mods.every(m=>/^\d{4}-\d{2}-\d{2}$/.test(m.added)))
})

test('creator demos require reviewed evidence and cannot imply releases',()=>{
  const select=ms=>ms.find(m=>m.id==='godzilla-by-jrm')
  const demo=select(input)
  assert.equal(demo.sources.length,4)
  assert.throws(()=>safeURL(demo.url+'&list=other'))
  assert.throws(()=>safeURL('https://www.youtube.com/watch?v=abcdefghijk'))
  assert.throws(()=>altered(ms=>select(ms).stage='Released'),/demo evidence/)
  assert.throws(()=>altered(ms=>select(ms).authors[0].url=ms[0].authors[0].url),/demo evidence/)
  assert.throws(()=>altered(ms=>ms[0].sources.push(demo.url)),/Unrelated demo/)
})
