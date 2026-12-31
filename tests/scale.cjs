// Inject fixtures into an isolated document at runtime. Never write them to disk.
const pp=require('puppeteer-core'),assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const {loadCatalog}=require('../tools/build.cjs')
const real=loadCatalog()
const url=pathToFileURL(path.resolve(process.env.SITE_ROOT||'_site','index.html')).href
async function test(){
 const b=await pp.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',pipe:true,args:process.env.CI?['--no-sandbox']:[]})
 try{
 for(const size of [real.length,1000,2000,5000,10000].filter(n=>n>=real.length)){
  const page=await b.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setViewport({width:1366,height:768})
  await page.setRequestInterception(true)
  const rows=Array.from({length:size},(_,i)=>i<real.length?real[i]:{...real[i%real.length],id:'fixture-'+i,name:real[i%real.length].name+' '+i})
  const body=require('../tools/package.cjs').compact(rows)
  page.on('request',r=>{
   if(r.url().startsWith('https:'))return r.respond({status:503})
   if(r.url().includes('/data.js?'))return r.respond({contentType:'application/javascript',body})
   return r.continue()
  })
  await page.evaluateOnNewDocument(()=>{
   window.tasks=[]
   new PerformanceObserver(list=>tasks.push(...list.getEntries().map(e=>Math.round(e.duration)))).observe({type:'longtask',buffered:true})
  })
  await page.goto(url)
  assert.equal(await page.$eval('#count',n=>Number(n.textContent)),size)
  const client=await page.createCDPSession()
  async function memory(){
   await client.send('HeapProfiler.collectGarbage')
   return Math.round((await page.metrics()).JSHeapUsedSize/1024)
  }
  const start=await memory()
  const sample=await page.evaluate(async()=>{
    const ms=fn=>{const t=performance.now();fn();return Math.round((performance.now()-t)*10)/10}
    const q=document.getElementById('q')
    const type=value=>{q.value=value;q.dispatchEvent(new Event('input'))}
    const costs=[],facets=[]
    for(let i=0;i<5;i++){
      for(const text of ['Vanta Explorer','van','Vanta Exploerr','not-a-real-result-0000000','']) {
        costs.push(ms(()=>type(text)))
        if(text.startsWith('Vanta')&&document.querySelector('.open')?.dataset.project!=='vanta-explorer')throw Error(text)
        if(text.startsWith('not-')&&document.querySelector('.open'))throw Error(text)
      }
      facets.push(ms(()=>{document.querySelector('#toggle').click();document.querySelector('#filters').close()}))
      await new Promise(requestAnimationFrame)
    }
    const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]
    return {dcl:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),query:median(costs),p95:costs.slice().sort((a,b)=>a-b)[23],filter:median(facets)}
  })
  const peaks=[]
  for(let round=0;round<2;round++){
   peaks.push(await page.evaluate(async()=>{
     const next=document.querySelector('#moreProjects'),prev=document.querySelector('#previousPage')
     let peak=0
     for(let i=0;i<24&&!next.hidden;i++){
       next.click()
       await new Promise(requestAnimationFrame)
       peak=Math.max(peak,document.querySelectorAll('.card').length)
       if(peak>144)throw Error('Card limit exceeded')
     }
     while(!prev.hidden)prev.click()
     document.querySelector('#compact').click()
     document.querySelector('#grid').click()
     return peak
   }))
   for(let i=0;i<3;i++){
    await page.$eval('.open',e=>e.click())
    await page.$eval('#back',e=>e.click())
    await page.waitForFunction(()=>!document.querySelector('dialog[open]'))
   }
   peaks.push(await memory())
  }
  const tasks=await page.evaluate(()=>window.tasks)
  console.log(JSON.stringify({size,bytes:Buffer.byteLength(body),start,...sample,peaks,long:tasks.length,maxTask:Math.max(...tasks,0)}))
  assert.deepEqual(errors,[])
  await page.close()
 }
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
