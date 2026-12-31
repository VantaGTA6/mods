// Generate the crawlable layer from validated records, never from the live server feed.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const {createHash}=require('node:crypto')
const {loadCatalog}=require('./build.cjs')
const docs=path.join(__dirname,'../docs')
const base='https://vantagta6.github.io/mods/'
const hash=x=>createHash('sha256').update(x).digest('hex').slice(0,12)
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const slug=x=>x.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const link=(url,text,cls='')=>`<a href="${esc(url)}"${cls?' class="'+cls+'"':''}>${esc(text)}</a>`
function external(url,label,cls){
  const u=new URL(url)
  if(u.protocol!=='https:'||u.username||u.password)throw Error('Unsafe external link')
  return link(url,label,cls)
}
const project=m=>'project/'+m.id+'/'
const category=c=>'category/'+slug(c)+'/'
const author=url=>'author/'+slug(new URL(url).pathname).slice(0,45)+'-'+hash(url)+'/'
// The catalog also works from local files. Only this fixed helper may execute.
const enhance=`if(location.protocol==='file:')for(const a of document.links){
  const u=new URL(a.href)
  if(u.protocol==='file:'&&u.pathname.endsWith('/')){u.pathname+='index.html';a.href=u.href}
}
const preview=document.querySelector('figure img')
if(preview){
  function unavailable(){preview.hidden=true;preview.nextElementSibling.prepend('Image unavailable. ')}
  if(preview.complete&&!preview.naturalWidth)unavailable()
  else preview.addEventListener('error',unavailable,{once:true})
}`
const digest=createHash('sha256').update(enhance).digest('base64')
const marker='<!-- Built by Vanta static -->'
const reserved=/^(?:aux|nul|con|prn|lpt\d|com\d)$/i

function generate(out=docs,items=loadCatalog()){
  const window={}
  for(const file of ['previews','covers','multiplayer']){
    vm.runInNewContext(fs.readFileSync(path.join(docs,file+'.js'),'utf8'),{window})
  }
  const css='project.css?v='+hash(fs.readFileSync(path.join(docs,'project.css')))
  const ids=new Map(items.map(m=>[m.id,m]))
  const cats=Object.groupBy(items,m=>m.category)
  const authors=new Map()
  for(const m of items){
    if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.id)||reserved.test(m.id))throw Error('Invalid project slug')
    for(const a of m.authors){
      const key=a.url.toLowerCase()
      if(!authors.has(key))authors.set(key,{name:a.name,profileUrl:a.url,items:[]})
      authors.get(key).items.push(m)
    }
  }
  const urls=[base],files=new Set(),titles=new Set(),descriptions=new Set()
  let bytes=0,written=0
  function emit(file,content){
    if(files.has(file))throw Error('Duplicate output '+file)
    files.add(file)
    bytes+=Buffer.byteLength(content)
    const target=path.join(out,file)
    if(fs.existsSync(target)){
      const before=fs.readFileSync(target,'utf8')
      if(before===content)return
      if(!before.includes(marker))throw Error('Unrecognized output '+file)
    }
    fs.mkdirSync(path.dirname(target),{recursive:true})
    fs.writeFileSync(target,content)
    written++
  }
  function page(route,title,summary,trail,body,entity,image=base+'vanta.png',imageAlt='Vanta Mods'){
    if(titles.has(title)||descriptions.has(summary))throw Error('Duplicate metadata '+title)
    titles.add(title)
    descriptions.add(summary)
    const lost=route==='404.html',url=base+route
    const prefix=lost?'/mods/':'../'.repeat(route.split('/').length-1)
    if(!lost)urls.push(url)
    const crumbs=[['','Vanta Mods'],...trail,[route,title]]
    const structured={'@context':'https://schema.org','@graph':[{
      '@type':entity['@type']==='ItemList'?'CollectionPage':'WebPage',url,name:title,description:summary,
      inLanguage:'en',mainEntity:entity
    },{'@type':'BreadcrumbList',itemListElement:crumbs.map(([r,name],i)=>({
      '@type':'ListItem',position:i+1,name,item:base+r
    }))}]}
    const canonical=lost?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Vanta Mods">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(summary)}">
<meta name="twitter:image" content="${esc(image)}">
<meta name="twitter:image:alt" content="${esc(imageAlt)}">
<script type="application/ld+json">${json(structured)}</script>`
    emit(lost?route:route+'index.html',`<!doctype html>
${marker}
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; script-src 'sha256-${digest}'; img-src 'self' https://raw.githubusercontent.com; base-uri 'none'; form-action 'none'">
<title>${esc(title)} · Vanta Mods</title>
<meta name="description" content="${esc(summary)}">
${canonical}
<link rel="icon" type="image/png" href="${prefix}vanta-96.png">
<link rel="stylesheet" href="${prefix}${css}">
</head><body>
<header><a class="brand" href="${prefix}"><img width="32" height="32" alt="" src="${prefix}vanta-96.png">Vanta Mods</a>
<div class="links">${link(prefix+'category/','Directory')} ${link(prefix+'multiplayer/','Multiplayer')}</div></header>
<nav aria-label="Breadcrumb">${crumbs.slice(0,-1).map(([r,n])=>link(prefix+r,n)).join(' / ')} / <span aria-current="page">${esc(title)}</span></nav>
<main>${body}</main>
<footer>Independent GTA VI community catalog. ${link(prefix+'preview-credits.txt','Preview credits')} ${link('https://github.com/VantaGTA6/mods','GitHub')} ${link('https://discord.gg/kn4qXazS9N','Discord')}</footer>
<script>${enhance}</script></body></html>\n`)
  }
  const list=entries=>({'@type':'ItemList',itemListElement:entries.map(([url,name],i)=>({'@type':'ListItem',position:i+1,name,url}))})
  const cards=(rows,prefix="../../")=>'<ul>'+rows.map(m=>`<li>${link(prefix+project(m),m.name)}<p>${esc(m.description)}</p><small>${esc(m.authors.map(a=>a.name).join(', '))}</small></li>`).join('')+'</ul>'
  const projects=rows=>list(rows.map(m=>[base+project(m),m.name]))
  const categories=Object.keys(cats).sort()
  page('category/','GTA VI project directory',`Explore ${items.length} projects in ${categories.length} categories with author credits, upstream sources and related mods.`,[],
    '<h1>Project directory</h1><ul>'+categories.map(c=>`<li>${link('../'+category(c),c)} · ${cats[c].length}</li>`).join('')+'</ul>',
    list(categories.map(c=>[base+category(c),c])))
  // Numbered, crawlable pages avoid loading entire categories on large catalogs.
  function hub(route,title,summary,name,rows,action){
    const count=Math.ceil(rows.length/60)
    const url=n=>route+(n>1?'page/'+n+'/':'')
    for(let n=1;n<=count;n++){
      const prefix=n===1?'../../':'../../../../'
      const part=rows.slice((n-1)*60,n*60)
      const suffix=n>1?' · Page '+n:''
      const parents=[['category/','Directory']]
      if(n>1)parents.push([route,name])
      const pager=count===1?'':`<nav aria-label="Pages">
        ${n>1?link(prefix+url(n-1),'Previous'):''}
        <span>Page ${n} of ${count}</span>
        ${n<count?link(prefix+url(n+1),'Next'):''}</nav>`
      page(url(n),title+suffix,summary+suffix,parents,
        `<h1>${esc(name+suffix)}</h1>${action(prefix)}${cards(part,prefix)}${pager}`,projects(part))
    }
  }
  for(const c of categories){
    if(!slug(c)||reserved.test(slug(c)))throw Error('Invalid category slug')
    const rows=cats[c]
    hub(category(c),c+' for GTA VI',`Browse ${rows.length} GTA VI projects in ${c}. Compare descriptions, authors and upstream links.`,
      c,rows,prefix=>link(prefix+'?category='+encodeURIComponent(c),'Filter these projects','primary'))
  }
  for(const [key,{name,profileUrl,items:rows}] of authors){
    if(rows.length<2)continue
    const profile=new URL(profileUrl)
    hub(author(key),`GTA VI projects by ${name} (${profile.host}${profile.pathname})`,
      `Explore ${rows.length} projects credited to ${name} at ${profile.host}${profile.pathname}, including ${rows[0].name}.`,
      name,rows,()=>external(profileUrl,'Author profile'))
  }
  for(const m of items){
    const {name,id}=m
    const pic=window.previews[id]
    if(pic&&!/^https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/(?:[a-f0-9]{40}|[a-f0-9]{64})\//i.test(pic))throw Error('Invalid image '+id)
    const caption=pic?'Project preview':'Illustration by Vanta'
    let src=pic
    if(!src){
      const svg=window.vantaCover(id)
      if(svg){
        const content=decodeURIComponent(svg.slice(svg.indexOf(',')+1))
        src='cover.svg?v='+hash(content)
        emit(project(m)+'cover.svg',marker+'\n'+content)
      }
    }
    const v=m.history[0]
    const facts={'Project type':m.kind,Category:m.category,Stage:m.stage,'Added to Vanta':m.added,
      Version:v?.version,'Version released':v?.date,'Target build':m.compatible_builds,Mode:m.mode,
      Language:m.language,Framework:m.framework,License:m.license,'Source code':m.source,
      Dependencies:m.dependencies,Tags:m.tags,Evidence:m.verification}
    const byline=m.authors.map(a=>{
      const key=a.url.toLowerCase()
      return external(a.url,a.name)+(authors.get(key).items.length>1?' · '+link('../../'+author(key),'More by '+a.name):'')
    }).join(', ')
    const related=m.related_mods.map(key=>ids.get(key))
    const entity={'@type':'CreativeWork',name,description:m.description,url:base+project(m),sameAs:m.url,
      keywords:m.tags,creditText:m.authors.map(a=>a.name).join(', '),image:pic}
    const body=`<div class="hero"><div><h1>${esc(name)}</h1>
<p>By ${byline}</p><p>${esc(m.description)}</p>
<div class="links">${external(m.url,m.url.startsWith('https://www.youtube.com/watch?v=')?'Watch demo ↗':'View project ↗','primary')} ${link('../../#'+id,'Open in catalog')}</div></div>
${src?`<figure><img src="${esc(src)}" width="640" height="360" alt="${esc(caption+' for '+name)}" decoding="async"><figcaption>${caption}${pic?' · '+external(pic,'Original preview'):''}</figcaption></figure>`:''}</div>
<h2>Project details</h2><dl>${Object.entries(facts).map(([label,val])=>{
      const value=[val].flat().filter(x=>x&&x!=='unknown').join(', ')
      return value?`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`:''
    }).join('')}</dl>
<h2>Sources</h2><p>Checked ${esc(m.verified_at)}. Compatibility reflects author reports. Vanta has not tested this project in game.</p>
<div class="links">${m.sources.map((s,i)=>external(s,new URL(s).hostname+' · Source '+(i+1))).join(' ')}</div>
${related.length?'<h2>Related projects</h2>'+cards(related):''}
<p>${link('../../'+category(m.category),'Browse '+m.category)}</p>`
    page(project(m),name+' · GTA VI '+m.kind,name+' — '+m.description,[['category/','Directory'],[category(m.category),m.category]],body,entity,pic,pic?caption+' for '+name:undefined)
  }
  const mp=window.multiplayer
  page('multiplayer/','GTA VI multiplayer and roleplay','Explore community multiplayer projects and roleplay platforms with dated evidence, author links and a public server browser.',[],
    `<h1>Multiplayer and roleplay</h1><p>${link('../?tab=multiplayer','Browse public servers','primary')}</p>
<p>Live counts come from PortWatch and are self-reported. Project status reflects the dated review, not server availability.</p>
${mp.map(x=>`<section class="entry"><h2>${external(x.url,x.name)}</h2><small>${esc([x.type,x.format,x.status].join(' · '))}</small>
<p>${esc(x.summary)}</p><p>${esc(x.evidence)}</p>${external(x.source||x.url,'Source checked '+x.checked)}</section>`).join('')}`,
    list(mp.map(x=>[x.url,x.name])))
  page('404.html','Page not found','Return to the Vanta Mods catalog.',[],
    '<h1>Page not found</h1><p>Check the address or '+link('/mods/','search the catalog')+'.</p>',{})
  if(urls.length>50000)throw Error('Split sitemap before deploying')
  emit('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
${marker}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('\n')}
</urlset>\n`)
  emit('.nojekyll','')
  // A clean CI checkout has no old pages. Flag obsolete generated routes locally.
  for(const folder of ['category','author','project','multiplayer']){
    if(!fs.existsSync(path.join(out,folder)))continue
    for(const file of fs.readdirSync(path.join(out,folder),{recursive:true,withFileTypes:true})){
      if(!file.isFile())continue
      const name=path.relative(out,path.join(file.parentPath,file.name)).split(path.sep).join('/')
      if(!files.has(name))throw Error('Review stale output before publishing: '+name)
    }
  }
  return {files:files.size,written,bytes,urls}
}
module.exports={generate}
if(require.main===module){
  const {files,written,bytes,urls}=generate()
  console.log({files,written,bytes,urls:urls.length,elapsedMs:Math.round(performance.now()),peakKiB:process.resourceUsage().maxRSS})
}
