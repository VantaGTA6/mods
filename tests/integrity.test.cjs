const test=require('node:test')
const assert=require('node:assert/strict')
const {report,reviewMetadata,classify}=require('../tools/monitor.cjs')
const sample=require('../data/mods/vanta-explorer.json')
const mod={...sample,history:[]}

test('a failed HEAD is evidence of the response, not proof of deletion',()=>{
  for(const [status,label] of [[403,'access-denied'],[404,'missing-or-private'],[410,'gone'],
    [429,'rate-limit'],[301,'redirect'],[503,'temporary'],[405,'inconclusive']]){
    assert.equal(classify({status}),label)
  }
  assert.equal(classify({status:403,limited:true}),'rate-limit')
  assert.equal(classify({name:'TimeoutError'}),'timeout')
})

test('metadata flags are independent of the actual catalog',()=>{
  const shadow={...mod,id:'synthetic',name:'GTA VI '+mod.name,tags:['Items','items']}
  assert.deepEqual(reviewMetadata([mod,shadow]).map(x=>x.kind),['similar-title','conflicting-values'])
})

test('repository metadata follows a numeric GitHub alias and never exports private names',async()=>{
  const opts={repositories:true}
  const calls=[]
  const review=await report([mod],async(url,method)=>{
    if(method==='HEAD')return
    calls.push(url)
    if(url.endsWith('/repos/VantaGTA6/Vanta'))throw Object.assign(Error('HTTP 301'),{repository:'https://api.github.com/repositories/45'})
    if(url.endsWith('/repositories/45'))return {full_name:'example/new',archived:true,license:{spdx_id:'MIT'}}
    if(url.includes('search/repositories'))return {items:[{html_url:'https://github.com/example/new'}]}
    return []
  },opts)
  assert.equal(review.repositoriesChecked,1)
  assert.deepEqual(review.findings.map(x=>x.kind),['renamed-or-transferred','archived','license-review'])
  assert.ok(calls.includes('https://api.github.com/repos/example/new/releases?per_page=15'))
  assert.deepEqual(review.discovery,[])
  const withheld=await report([mod],async(url,method)=>{
    if(method==='HEAD')return
    if(url.includes('search/repositories'))return {items:[{private:true,html_url:'https://github.com/example/withheld'}]}
    return {private:true,full_name:'example/withheld'}
  },opts)
  assert.equal(withheld.findings[0].kind,'private')
  assert.ok(!JSON.stringify(withheld).includes('withheld'))
})

test('quota responses pause subsequent host requests and deadline produces partial report',async()=>{
  const calls=[]
  const fail=async url=>{calls.push(url);throw Error('HTTP 429')}
  const limited=await report([mod],fail,{repositories:true})
  assert.equal(calls.length,2)
  assert.equal(limited.checked,0)
  assert.ok(limited.skipped>0)
  assert.ok(limited.unresolved.every(x=>x.kind==='rate-limit'))
  const timed=await report([mod],fail,{repositories:true,deadline:0})
  assert.equal(calls.length,2)
  assert.ok(timed.skipped>0)
})
