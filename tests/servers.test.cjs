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

test('restrict join destinations and keep genuine samples only',()=>{
  const row={id:'x',p:'americasm',name:'Bay',spark:[null,3,-2,'4',0]}
  const parse=join=>cleanFeed({updated:Date.now(),servers:[{...row,join}]}).servers[0]
  const url='https://americasm.tech/join/test'
  assert.equal(parse(url).join,url)
  assert.equal(parse(url+'?redirect=other').join,'')
  assert.equal(parse('https://americasm.tech.example/join/test').join,'')
  assert.deepEqual(parse('').spark,[null,3,null,null,0])
})

test('server logos stay tied to their feed record and survive snapshot parsing',()=>{
  const icons=['/api/servers/icons/'+'a'.repeat(64)+'.png','https://raw.githubusercontent.com/org/repo/main/icons/logo.png','https://i.imgur.com/abc1234.jpeg']
  const bad=[undefined,42,'//example.com/m.png','https://i.imgur.com.evil.test/logo.png',icons[0]+'?redir=x',icons[1].replace('icons','..'),icons[2]+'.svg','data:image/png;base64,123','/api/servers/icons/test.png']
  const feed=cleanFeed({updated:Date.now(),servers:[...icons,...bad].map((icon,i)=>({id:String(i),p:'vimp',name:'Same',icon}))})
  assert.deepEqual(feed.servers.map(s=>s.icon),[...icons,...bad.map(()=>'')])
  assert.deepEqual(cleanFeed(feed),feed)
})
