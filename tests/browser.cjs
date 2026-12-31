const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const puppeteer=require('puppeteer-core')
const url=pathToFileURL(path.resolve(process.env.SITE_ROOT||'docs','index.html')).href
async function test(){
  const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',
    pipe:true,headless:true,args:process.env.CI?['--no-sandbox']:[]})
  try{
    const page=await browser.newPage()
    // Keep UI checks independent of upstream availability.
    const mark=require('fs').readFileSync('docs/mark.svg','utf8')
    // Exercise the 2.2:1 dashboard that used to lose its side controls in the grid.
    const dashboard=mark.replace('<svg ', '<svg width="220" height="100" ')
    let unavailable=false
    await page.setRequestInterception(true)
    page.on('request',r=>{
      if(r.url().startsWith('https://portwatch-vi.xyz/api/servers/icons/')){
        return r.respond({contentType:'image/svg+xml',body:mark})
      }
      if(r.url()==='https://portwatch-vi.xyz/api/servers/live')return r.respond({
        status:unavailable?503:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},
        body:JSON.stringify({updated:Date.now(),servers:[
          {p:'vimp',id:'one',name:'Beach <b>Club</b>',langs:['pt'],n:5,max:20,tags:['surf'],addr:'example.org:1234'},
          {p:'fastermp',id:'two',name:'City',icon:'/api/servers/icons/'+'a'.repeat(64)+'.png',spark:[10,14],access:'password',n:20,max:30}
        ]})
      })
      if(r.url().startsWith('https://raw.githubusercontent.com/')){
        const body=r.url().includes('VantaGTA6/Vanta/')?mark.replace('<svg ', '<svg width="90" height="200" '):r.url().includes('/glass-car-screen/')?dashboard:mark
        return r.respond({contentType:'image/svg+xml',body})
      }
      return r.continue()
    })
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
    page.setDefaultTimeout(8000)
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}])
    const count=()=>page.$$eval('.card',rows=>rows.length)
    // Traverse every page and validate complete, unique coverage without retaining detached nodes.
    let snapshot
    const check=async n=>{
      assert.equal(await page.$eval('#count',e=>Number(e.textContent)),n)
      snapshot=await page.evaluate(()=>{
        const b=document.querySelector('#moreProjects'),prev=document.querySelector('#previousPage')
        const result=[]
        let seen=0
        while(!prev.hidden)prev.click()
        for(;;){
          const rows=Array.from(document.querySelectorAll('.card'))
          if(rows.length>144)throw Error('Unbounded catalog')
          if(b.hidden||rows.length===144){
            result.push(...rows.map(c=>[c.querySelector('.open').dataset.project,c.querySelector('time')?.dateTime,!!c.querySelector('.illustrated')]))
          }
          if(b.hidden)break
          if(++seen>catalog.length)throw Error('Paging failed')
          b.click()
        }
        while(!prev.hidden)prev.click()
        return result
      })
      assert.equal(snapshot.length,n)
      assert.equal(new Set(snapshot.map(r=>r[0])).size,n)
    }
    const reach=async id=>page.evaluate(id=>{
      const prev=document.querySelector('#previousPage'),next=document.querySelector('#moreProjects')
      while(!prev.hidden)prev.click()
      while(!document.getElementById(id+'-row')&&!next.hidden)next.click()
    },id)
    const fits=async()=>{
      const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.layout,.toolbar,.card,.copy,dialog[open],dialog[open] article')]
        .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth]))
      assert.deepEqual(overflow,[])
    }
    const click=async s=>{
      // Bring controls out from under the sticky navigation before clicking.
      await page.$eval(s,e=>{
        if(!e.closest('header,dialog')&&e.getBoundingClientRect().top<document.querySelector('header').offsetHeight)
          e.scrollIntoView({block:'center'})
      })
      await page.click(s)
    }
    const close=()=>page.waitForFunction(()=>!document.querySelector('dialog[open]'))
    const title=name=>page.waitForFunction(n=>document.querySelector('#detail[open] #title')?.textContent===n,{},name)
    const option=(key,v)=>'input[name="'+key+'"][value="'+v+'"]'
    for(const width of [1440,1024,820,390,320]){
      console.log('Testing '+width+'px')
      await page.setViewport({width,height:width<500?720:900})
      await page.goto(url)
      const size=await page.evaluate(()=>window.catalog.length)
      assert.ok(await count()<size)
      await check(size)
      await page.evaluate(()=>window.scrollTo(0,0))
      assert.equal(snapshot.filter(r=>r[2]).length,await page.evaluate(()=>catalog.filter(m=>!previews[m.id]&&vantaCover.has(m.id)).length))
      if(width===1440){
        await page.evaluate(async()=>{
          const urls=catalog.filter(m=>!previews[m.id]&&vantaCover.has(m.id)).map(m=>vantaCover(m.id))
          for(let i=0;i<urls.length;i+=12){
            await Promise.all(urls.slice(i,i+12).map(async src=>{
              const img=new Image()
              img.src=src
              await img.decode()
              if(img.naturalWidth!==640||img.naturalHeight!==360)throw Error('Invalid illustration')
            }))
          }
        })
      }
      await reach('vanta-zombies')
      await page.$eval('#vanta-zombies-row',e=>e.scrollIntoView({block:'center'}))
      await page.waitForFunction(()=>document.querySelector('#vanta-zombies-row img').naturalWidth>0)
      await click('#vanta-zombies-row')
      await page.waitForSelector('#project .illustrated .artLabel')
      await click('#back')
      await close()
      await page.evaluate(()=>window.scrollTo(0,0))
      const pick=async id=>{
        await page.waitForFunction(id=>{
          const img=document.querySelector('.pickBackdrop:not([hidden]) img.ready')
          return img?.naturalWidth>0 && img.parentNode.dataset.id===id &&
            img.src===(previews[id]||vantaCover(id)) &&
            document.querySelector('.spotlight button:not(.arrow)').firstChild.textContent===catalog.find(m=>m.id===id).name
        },{},id)
      }
      await pick('vanta-explorer')
      await click('.spotlight .arrow:last-child')
      await pick('vanta-world-editor')
      await fits()
      // Cycle rapidly without waiting for intermediate images, including a full wrap.
      const cycleTo=id=>page.evaluate(id=>{
        const next=document.querySelector('.spotlight .arrow:last-child')
        const art=document.querySelector('.pickBackdrop')
        const start=art.dataset.id
        for(let i=0;i<catalog.length;i++){
          next.click()
          if(art.dataset.id===id)return
          if(art.dataset.id===start)break
        }
        throw Error('Missing pick: '+id)
      },id)
      await cycleTo('dead-city')
      await pick('dead-city')
      if(!await page.evaluate(()=>previews['dead-city']))await page.waitForSelector('.spotlight .artLabel')
      await fits()
      await cycleTo('vanta-explorer')
      await pick('vanta-explorer')
      await page.$eval('.pickBackdrop img',img=>img.dispatchEvent(new Event('error')))
      assert.equal(await page.$('.pickBackdrop img'),null)
      await click('.spotlight .arrow:last-child')
      await pick('vanta-world-editor')
      if(width===1440){
        await click('.spotlight button:not(.arrow)')
        await page.waitForSelector('.sheet .primary')
        await click('.dismiss')
        await page.keyboard.down('Control')
        await page.keyboard.press('k')
        await page.keyboard.up('Control')
        await page.waitForSelector('.sheet input')
        await click('.dismiss')
      }
      await click('#multiplayer')
      await page.reload()
      await page.waitForSelector('#directory:not([hidden])')
      await fits()
      assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
      await page.waitForSelector('.svRow')
      assert.equal(await page.$eval('.svInfo h3',n=>n.textContent),'City')
      await page.waitForSelector('.svRow .monogram img.loaded')
      assert.equal(await page.$eval('.svRow .monogram img',i=>i.src),'https://portwatch-vi.xyz/api/servers/icons/'+'a'.repeat(64)+'.png')
      assert.equal(await page.$('.svRow:nth-child(2) .monogram img'),null)
      await page.$eval('.svRow .monogram img',i=>i.dispatchEvent(new Event('error')))
      assert.equal(await page.$eval('.svRow .monogram',e=>e.textContent),'C')
      assert.equal(await page.$('.svRow .monogram img'),null)
      await click('.svRow .inspect')
      await page.waitForSelector('.profile .monogram img.loaded')
      await click('.dismiss')
      await click('.svRow .pick')
      await click('.svRow:nth-child(2) .pick')
      await click('.compare')
      assert.equal(await page.evaluate(()=>document.querySelectorAll('.profile').length),2)
      await fits()
      await click('.dismiss')
      await click('.clearSelection')
      await click('.finder')
      await page.type('.sheet input','Beach')
      await click('.matches button:last-of-type')
      await page.waitForSelector('.profile')
      await click('.dismiss')
      await page.select('#svSort','trending')
      assert.equal(await page.$eval('.growth',e=>e.textContent),'+4')
      await page.select('#svSort','recent')
      assert.ok(await page.$('.svRow'))
      await click('#svReset')
      await click('.svRow .star')
      await click('#starOnly')
      assert.equal(await page.$$eval('.svRow',a=>a.length),1)
      await click('.svRow .star')
      await click('#starOnly')
      await click('#svView')
      await fits()
      await click('#svView')
      await click('#networks button:last-child')
      assert.equal(await page.$$eval('.svRow',a=>a.length),1)
      await click('#svReset')
      await click('#svAccess')
      assert.equal(await page.$$eval('.svRow',a=>a.length),1)
      assert.equal(await page.$('.svRow b'),null)
      await page.type('#svSearch','surf')
      await page.select('#svPlatform','fastermp')
      assert.ok(await page.$('#svEmpty:not([hidden])'))
      await click('#svReset')
      assert.equal(await page.$$eval('.svRow',a=>a.length),2)
      assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
      unavailable=true
      await click('#svRefresh')
      await page.waitForSelector('#svTime.stale')
      assert.equal(await page.$$eval('.svRow',a=>a.length),2)
      unavailable=false
      await click('#mpProjects')
      await click('#mpTypes button:last-child')
      await page.select('#mpStatus','Unconfirmed')
      assert.equal(await page.$$eval('.mpCard',a=>a.length),0)
      await click('#mpClear')
      assert.equal(await page.$$eval('.mpCard',a=>a.length),await page.evaluate(()=>window.multiplayer.length))
      await click('#explore')
      await check(size)
      for(const id of ['vanta-explorer','vanta-world-editor','twinport','vi-stance','vi-markers','glass-car-screen']){
        await reach(id)
        const img='#'+id+'-row img'
        await page.$eval(img,node=>node.scrollIntoView({block:'center'}))
        await page.waitForFunction(s=>document.querySelector(s)?.naturalWidth>0,{},img)
        assert.equal(await page.$eval(img,node=>getComputedStyle(node).objectFit),'contain',id+' must show the full preview')
      }
      await reach('vanta-zombies')
      assert.ok(await page.$('.card .illustrated .artLabel'))
      await reach('vanta-explorer')
      await page.evaluate(()=>window.scrollTo(0,0))
      await fits()
      await page.waitForFunction(()=>document.querySelector('.card img').naturalWidth>0)
      await page.evaluate(()=>{
        const img=document.querySelector('.card img')
        const slot=img.parentElement
        img.dispatchEvent(new Event('error'))
        if(slot.querySelector('img')||!slot.querySelector('.icon'))throw Error('Missing fallback')
      })
      await click('#grid')
      if(width<=850)await click('#choose')
      await click('[data-category="Zombies & Survival"]')
      await check(await page.evaluate(()=>catalog.filter(m=>m.category==='Zombies & Survival').length))
      await click('#toggle')
      await click('[data-key="framework"] summary')
      await click(option('framework','ViceHook'))
      await click(option('framework','VISE'))
      const expected=await page.evaluate(()=>catalog.filter(m=>m.category==='Zombies & Survival'&&m.framework.some(f=>['VISE','ViceHook'].includes(f))).length)
      assert.equal(await page.$eval('#apply',e=>e.textContent),'Show '+expected+' projects')
      await click('#apply')
      await check(expected)
      await fits()
      await click('#toggle')
      await click('#reset')
      await page.keyboard.press('Escape')
      await close()
      await check(expected)
      await page.type('#q','swat')
      await check(1)
      await reach('dead-city')
      await click('#dead-city-row')
      await title('Dead City')
      await fits()
      await page.reload()
      await title('Dead City')
      await check(1)
      await click('#back')
      await close()
      await click('#active .chip')
      await check(1)
      await click('.clear')
      await check(size)
      await page.type('#q','empty-test-999999')
      await check(0)
      await click('.empty button')
      await check(size)
      await click('#compact')
      await fits()
      await reach('dead-city')
      await click('#dead-city-row')
      await title('Dead City')
      await click('#next')
      await title('Homestead')
      await page.keyboard.press('ArrowLeft')
      await title('Dead City')
      await page.keyboard.press('Escape')
      await close()
      assert.equal(await page.evaluate(()=>document.activeElement.id),'dead-city-row')
      await click('#list [data-pin="dead-city"]')
      await click('#multiplayer')
      await click('#saved')
      await check(1)
      await page.reload()
      await check(1)
      assert.ok(await page.$('#list.compact'))
      await click('#list [data-pin="dead-city"]')
      await check(0)
      await click('#explore')
      await check(size)
      await click('#grid')
      await page.select('#order','added')
      await check(size)
      const added=snapshot.map(r=>r[1])
      assert.equal(added.length,size)
      assert.deepEqual(added,[...added].sort().reverse())
      await page.select('#order','date')
      await check(size)
      const dates=await page.evaluate(rows=>rows.map(r=>window.catalog.find(m=>m.id===r[0]).history[0]?.date||''),snapshot)
      assert.deepEqual(dates,[...dates].sort().reverse())
      await page.goto(url+'#hl2-mashup')
      await page.waitForFunction(()=>document.querySelector('#detail[open] #title')?.textContent.includes('Half-Life'))
      await fits()
      await click('#back')
      await close()
      console.log(width+'px passed')
    }
    await page.goto(url)
    for(const key of ['kind','framework','mode','stage','source','compatible_builds','language','license','verification']){
      await click('#toggle')
      const sel='[data-key="'+key+'"]'
      if(!(await page.$eval(sel,d=>d.open)))await click(sel+' summary')
      const value=await page.$eval(sel+' input',e=>e.value)
      await click(sel+' input')
      await click('#apply')
      await check(await page.evaluate((k,v)=>catalog.filter(m=>[m[k]].flat().includes(v)).length,key,value))
      await click('.clear')
    }
    await page.goto(url+'?framework=ViceHook&license=MIT&category=Zombies+%26+Survival#dead-city')
    await title('Dead City')
    await click('a.related[href="#leonida-undead"]')
    await title('Leonida Undead')
    await click('#back')
    await close()
    await check(await page.evaluate(()=>catalog.filter(m=>m.category==='Zombies & Survival'&&m.framework.includes('ViceHook')&&m.license==='MIT').length))
    assert.deepEqual(errors,[])
    console.log('All filter groups and shared links passed')
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
