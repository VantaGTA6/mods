// Smoke the actual packaged output without external requests.
const pp=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const url=pathToFileURL(path.resolve(process.env.SITE_ROOT||'_site','index.html')).href
const widths=[320,360,375,390,412,768,1024,1280,1366,1440,1920,2560,3440]
async function run(){
 const b=await pp.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,pipe:true,args:process.env.CI?['--no-sandbox']:[]})
 try{
  const p=await b.newPage(),errors=[],issues=new Set()
  p.setDefaultTimeout(6500)
  const shot=process.env.CAPTURE
  if(shot)fs.mkdirSync('reports',{recursive:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.setRequestInterception(true)
  let polls=0,fail=false,block=false
  p.on('request',r=>{
   if(block&&r.url().includes('/servers.js?'))return r.abort()
   if(r.url().endsWith('servers/live')){
    polls++
    return r.respond({status:fail?503:200,headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/json',body:JSON.stringify({updated:Date.now(),servers:[{p:'test',id:'a',n:2,max:10,name:'A long synthetic multiplayer name for testing horizontal overflow'}]})})
   }
   if(r.url().startsWith('https://'))return r.respond({status:404})
   r.continue()
  })
  async function audit(state){
   if(!await p.evaluate(()=>!!window.axe))await p.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8'))
   const problems=await p.evaluate(async()=> (await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>[v.id,v.impact,v.nodes.slice(0,3).map(n=>n.target.join(' '))]))
   if(problems.length)console.log(state,JSON.stringify(problems))
   for(const result of problems)issues.add(JSON.stringify([state,...result]))
  }
  async function check(view,initial=false){
   for(const width of widths){
    await p.setViewport({width,height:width<600?760:width===768?390:900})
    const result=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('header,.bar,.toolbar,.card,.svRow,dialog[open],.spotlight,#hero')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className||e.tagName,e.scrollWidth-e.clientWidth]))
    if(result.length)errors.push([view,width,result.slice(0,2)])
    if(shot&&[1440,390].includes(width))await p.screenshot({path:'reports/'+shot+view+width+'.jpg'})
    if([1440,390].includes(width))await audit(view+width)
   }
  }
  await p.goto(url)
  await p.waitForSelector('.card')
  assert(await p.evaluate(()=>document.querySelectorAll('*').length<1600))
  await check('home')
  await p.click('#compact')
  await check('compact')
  assert.equal(polls,0)
  await p.click('#grid')
  await p.focus('.open');await p.keyboard.press('Enter');await p.waitForSelector('#detail[open]')
  await check('detail')
  await p.keyboard.press('Escape');await p.waitForSelector('#detail[open]',{hidden:true})
  await p.evaluate(()=>localStorage.setItem('vanta-locale','pt'))
  await p.reload()
  assert.equal(await p.evaluate(()=>document.documentElement.lang),'pt-BR')
  await check('pt')
  assert.equal(polls,0)
  block=true
  await p.click('#multiplayer')
  await p.waitForFunction(()=>document.querySelector('#svTime').textContent.includes('indisponível'))
  block=false
  await p.click('#svRefresh')
  await p.waitForSelector('.svRow')
  await check('multi')
  fail=true
  await p.click('#svRefresh');await p.waitForSelector('#svTime.stale')
  assert(await p.$('.svRow'))
  await p.click('#explore')
  await p.waitForSelector('#hero:not([hidden])')
  assert.equal(await p.evaluate(()=>document.querySelectorAll('.card').length<=144),true)
  console.log('Viewports',widths,'axe',Array.from(issues))
  assert.deepEqual(errors,[])
  assert.equal(issues.size,0)
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
