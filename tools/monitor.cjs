// Read-only. Output is an artifact for human review, never catalog input.
const fs=require('node:fs')
const {loadCatalog,safeURL}=require('./build.cjs')
const api='https://api.github.com'
async function get(url,method='GET'){
  const headers={'User-Agent':'VantaMods-Catalog'}
  if(url.startsWith(api+'/') && process.env.GITHUB_TOKEN)
    headers.Authorization='Bearer '+process.env.GITHUB_TOKEN
  const r=await fetch(url,{method,headers,redirect:'manual',signal:AbortSignal.timeout(12000)})
  if(!r.ok)throw Error('HTTP '+r.status)
  return method==='HEAD'?null:r.json()
}
function normalize(tag){return tag.toLowerCase().replace(/^v(?=\d)/,'')}
async function report(mods,request=get){
  const root=m=>m.url.split('/tree/')[0]
  const known=new Set(mods.map(m=>root(m).toLowerCase()))
  const cache=new Map()
  const result={checked:0,unresolved:[],review:[],discovery:[]}
  const links=new Set(mods.flatMap(m=>[...m.sources,...m.authors.map(a=>a.url)]))
  for(const url of links){
    safeURL(url)
    try{await request(url,'HEAD');result.checked++}
    catch(e){result.unresolved.push({url,reason:e.message})}
  }
  for(const m of mods){
    const u=safeURL(root(m))
    if(u.host!=='github.com')continue
    const url=api+'/repos'+u.pathname+'/releases?per_page=15'
    try{
      if(!cache.has(url))cache.set(url,await request(url))
      const releases=cache.get(url)
      const seen=new Set(m.history.map(v=>normalize(v.version)))
      const latest=m.history.find(v=>v.date)?.date
      for(const r of releases){
        if(r.draft||!r.published_at||!r.tag_name)continue
        const tag=normalize(r.tag_name)
        if(seen.has(tag)||latest&&r.published_at.slice(0,10)<latest)continue
        seen.add(tag)
        result.review.push({id:m.id,tag:r.tag_name,preview:r.prerelease,date:r.published_at,source:root(m)+'/releases'})
      }
    }catch(e){result.unresolved.push({url,reason:e.message})}
  }
  for(const topic of ['gta6','gta-vi']){
    const url=api+'/search/repositories?q=topic:'+topic+'+fork:false&sort=updated&per_page=30'
    try{
      const data=await request(url)
      for(const repo of data.items){
        if(repo.fork||repo.archived||!repo.html_url.startsWith('https://github.com/'))continue
        const key=repo.html_url.toLowerCase()
        if(!known.has(key)){
          known.add(key)
          result.discovery.push(repo.html_url)
        }
      }
    }catch(e){result.unresolved.push({url,reason:e.message})}
  }
  return result
}
if(require.main===module)report(loadCatalog()).then(data=>{
  fs.mkdirSync('reports',{recursive:true})
  fs.writeFileSync('reports/review.json',JSON.stringify(data,null,2)+'\n')
  console.log(data.checked,'reachable,',data.unresolved.length,'unresolved,',data.review.length,'release candidates,',data.discovery.length,'discovery leads')
  if(!data.checked)process.exitCode=1
})
module.exports={report}