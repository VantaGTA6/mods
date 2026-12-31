// Local lab. Only the two first-party PNGs are replayed. Third-party art is deliberately offline.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),z=require('node:zlib'),pp=require('puppeteer-core')
const root=path.resolve(process.argv[2]||'docs'),label=process.argv[3]||'run',runs=+process.env.RUNS||5
fs.mkdirSync('reports',{recursive:true})
const cache=new Map()
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  const file=path.resolve(root,name)
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  if(!cache.has(name))cache.set(name,z.gzipSync(fs.readFileSync(file)))
  res.writeHead(200,{'Cache-Control':'max-age=600','Content-Encoding':'gzip','Content-Type':({js:'text/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',png:'image/png',html:'text/html'})[name.split('.').pop()]||'application/octet-stream'})
  res.end(cache.get(name))
})
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function run(){
 const b=await pp.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',pipe:true,args:process.env.CI?['--no-sandbox']:[]})
 try{
 const out=[]
 for(const width of [1440,390])for(let i=0;i<runs;i++){
  const ctx=await b.createBrowserContext(),p=await ctx.newPage()
  await p.setViewport({width,height:width===390?844:900})
  await p.setRequestInterception(true)
  p.on('request',r=>{
    if(!r.url().startsWith('https:'))return r.continue()
    const file='reports/'+r.url().split('/').pop()
    if(/\/(explorer-archive-browser|world-editor)\.png$/.test(r.url())&&fs.existsSync(file))return r.respond({contentType:'image/png',body:fs.readFileSync(file),headers:{'cache-control':'max-age=600'}})
    return r.respond({status:404})
  })
  p.on('pageerror',e=>console.error(e.message))
  await p.evaluateOnNewDocument(()=>{
   window.lab={cls:0,lcp:0,tbt:0,long:0}
   for(const type of ['largest-contentful-paint','layout-shift','longtask'])new PerformanceObserver(list=>{
    for(const e of list.getEntries()){
     if(type==='layout-shift'&&!e.hadRecentInput)lab.cls+=e.value
     if(type==='largest-contentful-paint')lab.lcp=e.startTime
     if(type==='longtask'){lab.long++;lab.tbt+=e.duration-50}
    }
   }).observe({type,buffered:true})
  })
  for(const warm of [false,true]){
   await p.goto('http://127.0.0.1:'+server.address().port+'/')
   await wait(650)
   const data=await p.evaluate(()=>{
    const nav=performance.getEntriesByType('navigation')[0],rs=[nav,...performance.getEntriesByType('resource').filter(e=>e.name.startsWith('http'))]
    const sum=(key,list=rs)=>list.reduce((s,r)=>s+r[key],0)
    return {...lab,dom:document.querySelectorAll('*').length,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,ttfb:nav.responseStart,dcl:nav.domContentLoadedEventEnd,requests:rs.length,transfer:sum('transferSize'),decoded:sum('decodedBodySize'),js:sum('decodedBodySize',rs.filter(e=>e.name.includes('.js?'))),css:sum('decodedBodySize',rs.filter(e=>e.name.includes('.css?'))),imgs:[...new Set(Array.from(document.images,i=>i.currentSrc).filter(s=>s.startsWith('https:')))]}
   })
   if(!i&&!warm)await p.screenshot({path:'reports/'+label+width+'.jpg'})
   const metrics=await p.metrics()
   const actions=await p.evaluate(()=>{
    const time=fn=>{const a=performance.now();fn();return performance.now()-a}
    const input=v=>{const q=document.querySelector('#q');q.value=v;q.dispatchEvent(new Event('input'))}
    const search=time(()=>input('vehicle')),filter=time(()=>document.querySelector('#toggle').click())
    document.querySelector('#filters').close();input('')
    const detail=time(()=>document.querySelector('.open').click())
    return {search,filter,detail}
   })
   out.push({width,warm,...data,heap:metrics.JSHeapUsedSize,script:metrics.ScriptDuration*1000,...actions})
  }
  await ctx.close()
 }
 fs.writeFileSync('reports/'+label+'.json',JSON.stringify(out,null,2))
 }finally{await b.close()}
}
server.listen(0,'127.0.0.1',()=>run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
