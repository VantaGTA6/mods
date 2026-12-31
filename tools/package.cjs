// Only allowlisted assets and routes regenerated from validated inputs enter Pages.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {gzipSync}=require('node:zlib')
const assert=require('node:assert/strict')
const {loadCatalog}=require('./build.cjs')
const {generate}=require('./static.cjs')
const {minify}=require('terser')
const CSS=require('clean-css')
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex').slice(0,12)
const root=path.resolve(__dirname,'..'),docs=path.join(root,'docs'),out=path.join(root,'_site')
const read=f=>fs.readFileSync(path.join(docs,f),'utf8')
function emit(name,bytes){
  const file=path.join(out,name)
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file,bytes)
}
// Keep complete records and decode synchronously. Strip repeated keys and URL copies only.
function compact(items){
  const keys=Object.keys(items[0])
  const rows=items.map(m=>keys.map(k=>k==='sources'?m.sources.map(s=>s===m.url?0:s):m[k]))
  const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
  // Stable shapes avoid dynamic property dictionaries on thousands of records.
  const shape=keys.map((key,i)=>json(key)+':r['+i+']').join(',')
  const body='window.catalog='+json(rows)+'.map(r=>{const m={'+shape+'};for(let i=0;i<m.sources.length;i++)if(m.sources[i]===0)m.sources[i]=m.url;return m});'
  const window={}
  require('node:vm').runInNewContext(body,{window})
  assert.deepEqual(JSON.parse(JSON.stringify(window.catalog)),items)
  return body
}
async function build(){
  const items=loadCatalog()
  const {files,urls}=generate(out,items)
  for(const f of ['mark.svg','skyline.svg','vanta.png','vanta-96.png','preview-credits.txt','project.css','media/brand-32.webp','media/brand-64.webp','media/brand-96.webp'])
    emit(f,fs.readFileSync(path.join(docs,f)))
  const html=read('index.html')
  let output=html,js=0,css=0,total=0
  for(const [,attr,file] of html.matchAll(/(src|href|data-module)="([\w.-]+\.(?:js|css))\?v=[a-f0-9]+"/g)){
    const source=read(file)
    let bytes
    if(file==='data.js')bytes=compact(items)
    else if(file.endsWith('.js'))bytes=(await minify(source,{compress:{passes:1},mangle:true,format:{comments:/^!/}})).code
    else{
      const result=new CSS({level:1,rebase:false}).minify(source)
      if(result.errors.length)throw Error(result.errors.join(', '))
      bytes=result.styles
    }
    if(!bytes)throw Error(file)
    emit(file,bytes)
    output=output.replace(new RegExp(file+'\\?v=[a-f0-9]+'),file+'?v='+digest(bytes))
    if(attr!=='data-module'){
      if(file.endsWith('.js'))js+=Buffer.byteLength(bytes)
      else css+=Buffer.byteLength(bytes)
      total+=gzipSync(bytes).length
    }
    if(file==='data.js')console.log('Data bytes / gzip',Buffer.byteLength(bytes),gzipSync(bytes).length)
  }
  assert(js>0&&css>0&&js<590000*items.length/900+65000&&css<41000&&total<160000+130*Math.max(0,items.length-900),'Initial asset budget exceeded')
  emit('index.html',output)
  console.log({initialJS:js,css,gzip:total,files,urls:urls.length,elapsedMs:Math.round(performance.now()),peakKiB:process.resourceUsage().maxRSS})
}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1})
module.exports={compact}
