// Read-only. Output is an artifact for human review, never catalog input.
const fs=require('node:fs')
const {loadCatalog,safeURL}=require('./build.cjs')
const api='https://api.github.com'
async function get(url,method='GET'){
  const headers={'User-Agent':'VantaMods-Catalog'}
  if(url.startsWith(api+'/') && process.env.GITHUB_TOKEN)
    headers.Authorization='Bearer '+process.env.GITHUB_TOKEN
  const r=await fetch(url,{method,headers,redirect:'manual',signal:AbortSignal.timeout(12000)})
  if(!r.ok){
    const status=r.status
    const retry=r.headers.get('retry-after')
    const limited=status===429||status===403&&(retry!==null||r.headers.get('x-ratelimit-remaining')==='0')
    const error=Object.assign(Error('HTTP '+status),{status,limited})
    // GitHub may redirect a renamed repository to its numeric API address.
    // Never forward authorization across origins or follow arbitrary redirects.
    if(url.startsWith(api+'/repos/') && [301,308].includes(status)){
      const destination=new URL(r.headers.get('location')||'',url)
      if(destination.origin===api && /^\/repositories\/\d+$/.test(destination.pathname))
        error.repository=api+destination.pathname
    }
    await r.body?.cancel()
    throw error
  }
  return method==='HEAD'?null:r.json()
}
function normalize(tag){return tag.toLowerCase().replace(/^v(?=\d)/,'')}
function classify(e){
  const status=e.status||Number(e.message?.match(/^HTTP (\d{3})$/)?.[1])
  if(e.name==='TimeoutError'||e.name==='AbortError'||status===408)return 'timeout'
  if(e.limited||status===429)return 'rate-limit'
  if(status===404)return 'missing-or-private'
  if(status===410)return 'gone'
  if(status===403||status===401)return 'access-denied'
  if(status>=300&&status<400)return 'redirect'
  if(status>=500)return 'temporary'
  return 'inconclusive'
}

function reviewMetadata(mods){
  const findings=[],names=new Map()
  const fold=text=>text.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'')
  for(const m of mods){
    const name=fold(m.name).replace(/^(?:gtavi|gta6)|(?:gtavi|gta6)$/g,'')
    if(name.length>=4){
      if(names.has(name))findings.push({id:m.id,kind:'similar-title',other:names.get(name)})
      else names.set(name,m.id)
    }
    for(const field of ['tags','framework','language','compatible_builds']){
      const items=m[field].map(v=>v.trim().toLowerCase())
      if(new Set(items).size!==items.length||items.length>1&&items.includes('unknown'))
        findings.push({id:m.id,kind:'conflicting-values',field})
    }
    if(m.source==='Release only' && m.verification==='Author documentation' && !m.history.length)
      findings.push({id:m.id,kind:'release-evidence-needed'})
  }
  return findings
}

async function report(mods,request=get,{repositories=false,deadline=Infinity}={}){
  const root=m=>m.url.split('/tree/')[0]
  const known=new Set(mods.map(m=>root(m).toLowerCase()))
  const cache=new Map(),metadata=new Map(),blocked=new Set()
  const result={checked:0,unresolved:[],review:[],discovery:[],findings:reviewMetadata(mods),repositoriesChecked:0,skipped:0}
  async function check(url,method){
    const host=new URL(url).host
    if(blocked.has(host)||Date.now()>=deadline){
      result.skipped++
      return null
    }
    try{
      try{return await request(url,method)}
      catch(e){
        if(!e.repository||!/^https:\/\/api\.github\.com\/repositories\/\d+$/.test(e.repository))throw e
        return await request(e.repository)
      }
    }catch(e){
      const kind=classify(e)
      if(kind==='rate-limit'||(host==='api.github.com'&&kind==='access-denied'))blocked.add(host)
      result.unresolved.push({url,kind,reason:e.status?'HTTP '+e.status:kind})
      return null
    }
  }
  const links=new Set(mods.flatMap(m=>[...m.sources,...m.authors.map(a=>a.url)]))
  for(const url of links){
    safeURL(url)
    const misses=result.unresolved.length+result.skipped
    await check(url,'HEAD')
    if(misses===result.unresolved.length+result.skipped)result.checked++
  }
  for(const m of mods){
    const u=safeURL(root(m))
    if(u.host!=='github.com')continue
    let repo=api+'/repos'+u.pathname
    if(repositories){
      if(!metadata.has(repo)){
        const data=await check(repo)
        metadata.set(repo,data)
        if(data?.full_name)result.repositoriesChecked++
      }
      const data=metadata.get(repo)
      if(!data)continue
      const issue=(kind,extra={})=>result.findings.push({id:m.id,kind,...extra})
      if(data.private){issue('private');continue}
      if(!/^[\w.-]+\/[\w.-]+$/.test(data.full_name)||data.full_name.includes('..')){
        issue('inconclusive-repository')
        continue
      }
      const current='https://github.com/'+data.full_name
      if(current.toLowerCase()!==u.href.toLowerCase()){
        issue('renamed-or-transferred',{current})
        known.add(current.toLowerCase())
        repo=api+'/repos/'+data.full_name
      }
      if(data.archived)issue('archived')
      const spdx=data.license?.spdx_id
      if(spdx && !['NOASSERTION','OTHER'].includes(spdx) && spdx!==m.license)
        issue('license-review',{catalog:m.license,repository:spdx})
    }
    const url=repo+'/releases?per_page=15'
    try{
      if(!cache.has(url)){
        const payload=await check(url)
        // Keep only fields needed by projects sharing a release feed.
        cache.set(url,payload?.map(({draft,published_at,tag_name,prerelease})=>({draft,published_at,tag_name,prerelease})))
      }
      if(!cache.get(url))continue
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
    }catch{result.unresolved.push({url,kind:'inconclusive',reason:'unexpected response'})}
  }
  for(const topic of ['gta6','gta-vi']){
    const url=api+'/search/repositories?q=topic:'+topic+'+fork:false&sort=updated&per_page=30'
    try{
      const data=await check(url)
      if(!data)continue
      for(const repo of data.items){
        if(repo.private||repo.fork||repo.archived||!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(repo.html_url))continue
        const key=repo.html_url.toLowerCase()
        if(!known.has(key)){
          known.add(key)
          result.discovery.push(repo.html_url)
        }
      }
    }catch{result.unresolved.push({url,kind:'inconclusive',reason:'unexpected response'})}
  }
  return result
}
if(require.main===module)report(loadCatalog(),get,{repositories:true,deadline:Date.now()+25*60_000}).then(data=>{
  fs.mkdirSync('reports',{recursive:true})
  fs.writeFileSync('reports/review.json',JSON.stringify(data,null,2)+'\n')
  console.log(data.checked,'reachable,',data.unresolved.length,'unresolved,',data.review.length,'release candidates,',data.discovery.length,'discovery leads')
  console.log(data.repositoriesChecked,'repository metadata checks,',data.findings.length,'manual findings,',data.skipped,'requests skipped after rate limit, denial or time budget')
})
module.exports={report,classify,reviewMetadata}
