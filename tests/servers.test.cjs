const {test}=require('node:test')
const assert=require('node:assert/strict')
const {cleanFeed}=require('../docs/servers.js')
test('public rows omit commands, third-party media, URLs and duplicate identities',()=>{
  const row={id:'a',p:'vimp',name:'Test',addr:'example.org:2201',join:'ignore',invite:'ignore',icon:'ignore',n:0,max:150}
  const data=cleanFeed({updated:Date.now(),servers:[row,row,null,{...row,id:'b',addr:'example.org:80 && bad',n:-1}]})
  assert.equal(data.servers.length,2)
  assert.equal(data.servers[0].addr,row.addr)
  assert.equal(data.servers[0].n,0)
  assert.equal(data.servers[1].addr,'')
  assert.equal(data.servers[1].n,null)
  assert.ok(!JSON.stringify(data).includes('ignore'))
  assert.deepEqual(cleanFeed(data),data)
})
test('distinguishes empty lists from malformed feeds',()=>{
  assert.throws(()=>cleanFeed({servers:[]}))
  assert.throws(()=>cleanFeed({updated:Date.now(),servers:[{}]}))
  assert.deepEqual(cleanFeed({updated:Date.now(),servers:[]}).servers,[])
})
