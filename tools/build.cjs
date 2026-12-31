const fs = require('node:fs')
const path = require('node:path')
const Ajv = require('ajv')
const ajv = new Ajv({allErrors:true})
require('ajv-formats')(ajv)
const validate = ajv.compile(require('../schema/mod.json'))
const validateVersions = ajv.compile(require('../schema/versions.json'))
const root = path.join(__dirname, '..')
const read = file => JSON.parse(fs.readFileSync(path.join(root, 'data', file), 'utf8'))
const hosts = new Set(['github.com','git.gtahub.st','gitlab.com','aviary.at','qb9c.github.io'])
// Only reviewed creator recordings. No arbitrary video URLs, embeds or redirects.
const demos = new Map([
  ['godzilla-by-jrm', {
    author:'https://www.youtube.com/@jrm311',
    clips:['T2jcZs6V8v8','7Ki3cJkovqU','tp7cDhjsHKE','ar9O0LM_6II']
      .map(id=>'https://www.youtube.com/watch?v='+id)
  }]
])
const reviewedLinks=new Set([...demos.values()].flatMap(d=>[d.author,...d.clips]))
function safeURL(value) {
  if(reviewedLinks.has(value))return new URL(value)
  const u = new URL(value)
  if (u.protocol !== 'https:' || !hosts.has(u.host) || u.username || u.password ||
      u.search || u.hash || /[\s\\%]|\/(?:releases\/download|raw|archive)\/|\.(zip|dll|exe|asi|7z|rar)$/i.test(value))
    throw Error('Disallowed URL '+value)
  return u
}
function unique(set, key) {
  if (set.has(key)) throw Error('Duplicate '+key)
  set.add(key)
}
// Independently packaged applications in a shared repository.
const applications = new Map([
  ['vanta-explorer','https://github.com/VantaGTA6/Vanta/tree/main/src/Vanta.Explorer'],
  ['vanta-world-editor','https://github.com/VantaGTA6/Vanta/tree/main/src/Vanta']
])
const added=read('added.json')
const validDate=ajv.compile({type:'string',format:'date'})
function catalog(mods, versions, categories) {
  const ids = new Set(), repos = new Set(), titles = new Set(), seenVersions = new Set()
  if (!Array.isArray(categories) || new Set(categories).size !== categories.length ||
      !categories.every(c=>typeof c==='string' && c.trim())) throw Error('Invalid categories')
  if (!validateVersions(versions)) throw Error(ajv.errorsText(validateVersions.errors))
  for (const m of mods) {
    if (!validate(m)) throw Error(m.id+' '+ajv.errorsText(validate.errors))
    unique(ids,m.id)
    const u = safeURL(m.url)
    const demo=demos.get(m.id)
    if(demo){
      if(m.url!==demo.clips[0] || m.authors.length!==1 || m.authors[0].url!==demo.author ||
         m.stage!=='Prototype' || m.verification!=='Demo' ||
         JSON.stringify(m.sources)!==JSON.stringify(demo.clips) || versions.some(v=>v.id===m.id))
        throw Error('Review demo evidence '+m.id)
    } else if([m.url,...m.sources,...m.authors.map(a=>a.url)].some(s=>reviewedLinks.has(s))){
      throw Error('Unrelated demo link '+m.id)
    } else if (applications.has(m.id)) {
      if (m.url!==applications.get(m.id) || m.kind!=='Tool') throw Error('Invalid application '+m.id)
    } else if (!['github.com','git.gtahub.st','gitlab.com'].includes(u.host) ||
        !/^\/[\w.-]+\/[\w.-]+$/.test(u.pathname) || /\.git$/i.test(u.pathname))
      throw Error('Expected project root '+m.id)
    unique(repos,u.href.toLowerCase())
    unique(titles,m.authors.map(a=>a.url.toLowerCase()).sort().join(',')+'/'+m.name.toLowerCase().replace(/\W/g,''))
    for (const a of m.authors) safeURL(a.url)
    m.sources.forEach(safeURL)
    if (!m.sources.includes(m.url) || !categories.includes(m.category)) throw Error('Check metadata '+m.id)
    if (m.verification==='Vanta-tested') throw Error('Add an independently reviewed test record schema before enabling this label')
    if (m.verified_at > new Date().toISOString().slice(0,10)) throw Error('Future review '+m.id)
    if (JSON.stringify(m).match(/chatgpt\.com|discord\.com\/channels|[a-z]:\\\\|gh[pousr]_/i)) throw Error('Private data '+m.id)
  }
  const index = new Map(mods.map(m=>[m.id,m]))
  for (const v of versions) {
    const m=index.get(v.id)
    if (!m?.sources.includes(v.evidence) || (v.date && v.date>m.verified_at)) throw Error('Invalid version evidence '+v.id)
    unique(seenVersions,v.id+'@'+v.version)
  }
  for(const id of Object.keys(added))if(!ids.has(id))throw Error('Unknown catalog date ID '+id)
  const histories=new Map()
  for(const v of versions){
    if(!histories.has(v.id))histories.set(v.id,[])
    histories.get(v.id).push(v)
  }
  return mods.map(m=>{
    if(!validDate(added[m.id])||added[m.id]>new Date().toISOString().slice(0,10))throw Error('Invalid catalog date '+m.id)
    if(m.related_mods.some(id=>!ids.has(id)||id===m.id)) throw Error('Invalid relation '+m.id)
    const history=histories.get(m.id)||[]
    if(m.verification==='Release notes' && !history[0]?.date) throw Error('Missing release date '+m.id)
    return {...m,history,added:added[m.id]}
  }).sort((a,b)=>a.id<b.id?-1:1)
}
function loadCatalog() {
  const mods=fs.readdirSync(path.join(root,'data/mods')).sort().map(file=>{
    const m=read('mods/'+file)
    if (file!==m.id+'.json') throw Error('Unexpected filename '+file)
    return m
  })
  return catalog(mods,read('versions.json'),read('categories.json'))
}
function output(items) {
  return '// Generated by tools/build.cjs\nwindow.catalog = '+JSON.stringify(items).replaceAll('<','\\u003c')+';\n'
}
if (require.main===module) {
  const items=loadCatalog(), data=output(items), target=path.join(root,'docs/data.js')
  const index=path.join(root,'docs/index.html')
  const html=fs.readFileSync(index,'utf8')
  const versioned=html.replace(/(src|href|data-module)="(search\.js|data\.js|previews\.js|covers\.js|multiplayer\.js|servers\.js|app\.js|site\.css)(?:\?v=[\w.-]+)?"/g,(_,attr,file)=>{
    const bytes=file==='data.js'?data:fs.readFileSync(path.join(root,'docs',file))
    const version=require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0,12)
    return attr+'="'+file+'?v='+version+'"'
  })
  if(process.argv.includes('--check')){
    if(html!==versioned) throw Error('Stale asset versions. Run npm run build')
    if(fs.readFileSync(target,'utf8')!==data) throw Error('Stale data. Run npm run build')
  } else {
    fs.writeFileSync(target,data)
    if(html!==versioned)fs.writeFileSync(index,versioned)
  }
  for(const key of ['kind','category','verification','license']) console.log(key, Object.fromEntries(
    Object.entries(Object.groupBy(items,m=>m[key])).map(([k,v])=>[k,v.length])))
}
module.exports={loadCatalog,output,catalog,safeURL}
