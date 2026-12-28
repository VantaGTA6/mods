const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const puppeteer=require('puppeteer-core')
const url=pathToFileURL(path.resolve(__dirname,'../docs/index.html')).href
async function test(){
  const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',
    pipe:true,headless:true,args:process.env.CI?['--no-sandbox']:[]})
  try{
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('requestfailed',r=>errors.push(r.url()))
    const count=()=>page.$$eval('.row',rows=>rows.length)
    const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      [...document.querySelectorAll('.panel, .row, .banner, .content')].every(e=>e.scrollWidth<=e.clientWidth+1)))
    const screenshot=async name=>{
      if(process.env.PREVIEWS)await page.screenshot({path:path.join(process.env.PREVIEWS,name+'.png')})
    }
    for(const width of [1440,1024,390,320]){
      await page.setViewport({width,height:900})
      await page.goto(url)
      const size=await page.evaluate(()=>window.catalog.length)
      assert.equal(await count(),size)
      await fits()
      await page.click('#toggle')
      for(const id of ['category','framework','language','license','kind','compatible_builds','stage','verification','source','mode']){
        const val=await page.$eval('#'+id,e=>e.options[1].value)
        await page.select('#'+id,val)
        const expected=await page.evaluate((key,value)=>window.catalog.filter(m=>[m[key]].flat().includes(value)).length,id,val)
        assert.equal(await count(),expected,id)
        await page.select('#'+id,'')
      }
      await page.select('#category','Zombies & Survival')
      await page.select('#license','MIT')
      await page.select('#framework','ViceHook')
      await page.click('#toggle')
      await page.type('#q','swat')
      assert.equal(await count(),1)
      await page.click('#dead-city-row')
      await page.waitForFunction(()=>location.hash==='#dead-city' && document.querySelector('h1').textContent==='Dead City')
      await fits()
      await page.reload()
      assert.equal(await count(),1)
      if(width<=820){
        await page.waitForSelector('.reading .back',{visible:true,timeout:2000})
        if(width===390)await screenshot('mobile')
        await page.click('.back')
      }
      await page.click('.plain')
      assert.equal(await count(),size)
      await page.type('#q','empty-test-999999')
      assert.equal(await count(),0)
      await page.click('.plain')
      await page.select('#order','date')
      await page.click('#homestead-row')
      await page.waitForFunction(()=>document.querySelector('h1').textContent==='Homestead')
      await fits()
      if(width===1440)await screenshot('desktop')
      await page.goto(url+'#hl2-mashup')
      await page.waitForFunction(()=>document.querySelector('h1').textContent.includes('Half-Life'))
      await fits()
      console.log(width+'px · search, filters, links, reset, sort and layout passed')
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})