const {test}=require('node:test')
const assert=require('node:assert/strict')
const {mkdtempSync,readFileSync,existsSync,rmSync}=require('node:fs')
const {join}=require('node:path')
const {tmpdir}=require('node:os')
const {loadCatalog}=require('../tools/build.cjs')
const {generate}=require('../tools/static.cjs')

const base='https://vantagta6.github.io/mods/'
function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'vanta-static-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return dir
}

test('all static routes are unique, reachable, canonical, typed and reproducible',t=>{
  const dir=fixture(t),items=loadCatalog()
  const {urls}=generate(dir,items)
  const read=name=>readFileSync(join(dir,name),'utf8')
  const sitemap=Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1])
  assert.deepEqual(sitemap,urls)
  assert.equal(new Set(urls).size,urls.length)
  const routes=new Set(urls)
  const queue=[base+'category/',base+'multiplayer/'],seen=new Set(),titles=new Set(),descriptions=new Set()
  const known=new Set(['vanta-96.png','project.css','preview-credits.txt'])
  while(queue.length){
    const url=queue.pop()
    if(seen.has(url))continue
    seen.add(url)
    const route=url.slice(base.length)
    const html=read(route+'index.html')
    assert.ok(html.includes('<link rel="canonical" href="'+url+'">'))
    assert.match(html,/<html lang="en">/)
    assert.equal(html.match(/<h1>/g)?.length,1)
    titles.add(html.match(/<title>(.*?)<\/title>/)[1])
    descriptions.add(html.match(/<meta name="description" content="([^"]+)"/)[1])
    for(const key of ['og:image','og:description','og:url','og:title','twitter:card','twitter:image','twitter:description','twitter:title'])
      assert.ok(html.includes('"'+key+'" content="'))
    const graph=JSON.parse(html.match(/type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph']
    assert.equal(graph[0].url,url)
    assert.equal(graph[1]['@type'],'BreadcrumbList')
    for(const step of graph[1].itemListElement)assert.ok(routes.has(step.item))
    for(const [,path] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
      const target=new URL(path,url)
      assert.equal(target.protocol,'https:')
      if(target.origin!==new URL(base).origin)continue
      assert.ok(target.href.startsWith(base))
      const relative=target.pathname.slice('/mods/'.length)
      if(!relative)continue
      if(relative.endsWith('/')){
        assert.ok(routes.has(base+relative),relative)
        queue.push(base+relative)
      }else assert.ok(known.has(relative)?existsSync(join('docs',relative)):existsSync(join(dir,relative)),relative)
    }
  }
  assert.equal(seen.size,urls.length-1)
  assert.equal(titles.size,seen.size)
  assert.equal(descriptions.size,seen.size)
  for(const item of items)assert.ok(seen.has(base+'project/'+item.id+'/'))
  assert.match(read('404.html'),/content="noindex"/)
  assert.equal(generate(dir,items).written,0)
})

test('HTML, structured data and filesystem destinations stay isolated',t=>{
  const dir=fixture(t)
  const m={...loadCatalog()[0],description:'</script><b title="quoted">&</b>',related_mods:[]}
  generate(dir,[m])
  const html=readFileSync(join(dir,'project',m.id,'index.html'),'utf8')
  assert.ok(!html.includes('</script><b'))
  assert.ok(html.includes('&lt;/script&gt;'))
  assert.equal(JSON.parse(html.match(/type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'][0].mainEntity.description,m.description)
  assert.throws(()=>generate(dir,[{...m,id:'../bad'}]),/Invalid project/)
  assert.throws(()=>generate(dir,[{...m,url:'javascript:bad()'}]),/Unsafe/)
  assert.throws(()=>generate(dir,[m,{...m,id:'another',category:m.category+'!'}]),/Duplicate output/)
})
