'use strict'
// Keep the feed read-only. Never use server-supplied HTML, commands, icons or links.
const serverFeed='https://portwatch-vi.xyz/api/servers/live'
function cleanFeed(data){
  if(!Array.isArray(data?.servers)||!Number.isSafeInteger(data.updated)||data.updated<=0||data.updated>Date.now()+300000)throw Error('Invalid server feed')
  const str=(s,max=120)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,max):''
  const list=x=>Array.isArray(x)?x.slice(0,15).map(s=>str(s,35)).filter(Boolean):[]
  const count=x=>Number.isSafeInteger(x)&&x>=0?x:null
  const seen=new Set(),servers=[]
  for(const m of data.servers.slice(0,5000)){
    const id=str(m?.id),p=str(m?.p,32),name=str(m?.name)
    if(!id||!name||!p||seen.has(p+'/'+id))continue
    seen.add(p+'/'+id)
    const addr=str(m.addr,260)
    servers.push({id,p,name,n:count(m.n),max:count(m.max),mode:str(m.mode,32),tags:list(m.tags),
      langs:list(m.langs),access:str(m.access,24),
      addr:/^[a-z0-9][a-z0-9.-]*:\d{1,5}$/i.test(addr)&&Number(addr.split(':')[1])<=65535?addr:''})
  }
  if(!servers.length&&data.servers.length)throw Error('No valid rows')
  const platforms=Array.isArray(data.platforms)?data.platforms.filter(p=>p?.id).map(p=>({id:str(p.id,32),ok:p.ok===true})):[]
  return {updated:data.updated,platforms,servers}
}
if(typeof module!=='undefined')module.exports={cleanFeed,serverFeed}

function setupServers(){
  const names=new Map([['fastermp','FasterMP'],['vimp','VI:MP'],['americasm','AmericasM'],['leonidamp','LeonidaMP']])
  const platform=id=>names.get(id)||id
  const controls=['svSearch','svPlatform','svLanguage','svMode','svAccess','svSort'].map($)
  const [q,network,language,mode,access,sort]=controls
  const labels={roleplay:'Roleplay',freeroam:'Free roam',coop:'Co-op',pvp:'PvP',racing:'Racing'}
  const label=m=>Object.hasOwn(labels,m)?labels[m]:m
  const languages=new Intl.DisplayNames(['en'],{type:'language'})
  const lang=s=>/^[a-z]{2,3}$/i.test(s)?languages.of(s):s
  let feed,failed=false,busy=false,last=0,limit=40,visible=false
  function optionsFor(select,values,format){
    const old=select.value
    select.length=1
    for(const v of [...new Set(values.filter(Boolean))].sort())select.add(new Option(format(v),v))
    if(old)select.value=old
  }
  function renderServers(){
    if(!feed)return
    const terms=normalize(q.value).trim().split(/\s+/)
    const rows=feed.servers.filter(s=>
      (!network.value||s.p===network.value)&&(!mode.value||s.mode===mode.value)&&
      (!language.value||s.langs.includes(language.value))&&
      (!access.checked||s.access==='open'||!s.access)&&
      terms.every(t=>normalize([s.name,platform(s.p),s.mode,...s.tags,...s.langs,...s.langs.map(lang)].join(' ')).includes(t)))
    const slots=s=>s.max&&s.n!==null?s.max-s.n:-1
    rows.sort((a,b)=>(sort.value==='slots'?slots(b)-slots(a):sort.value==='players'?(b.n??-1)-(a.n??-1):0)||a.name.localeCompare(b.name))
    $('svTotal').textContent=rows.length+' servers'
    $('svPlayers').textContent=rows.reduce((n,s)=>n+(s.n||0),0).toLocaleString('en')+' players'
    const missing=feed.platforms.filter(p=>!p.ok).map(p=>platform(p.id))
    const old=failed||Date.now()-feed.updated>300000
    $('svTime').textContent=(old?'Snapshot from ':'Updated ')+new Date(feed.updated).toLocaleString()+
      (failed?' · Live data unavailable':'')+(missing.length?' · Missing feeds: '+missing.join(', '):'')
    $('svTime').classList.toggle('stale',old)
    $('svRows').replaceChildren(...rows.slice(0,limit).map(s=>{
      const row=el('article','svRow')
      const info=el('div','svInfo')
      const title=el('h3','',s.name)
      title.dir='auto'
      const details=[label(s.mode),s.langs.join(' / ').toUpperCase(),s.access,...s.tags.filter(t=>t!==s.mode).slice(0,3)]
      info.append(title,el('p','',details.filter(Boolean).join(' · ')))
      const players=el('strong','svCount',(s.n??'?')+' / '+(s.max||'?'))
      players.setAttribute('aria-label',players.textContent+' players')
      const meter=el('span')
      meter.style.width=(s.max?Math.min(100,100*s.n/s.max):0)+'%'
      players.append(meter)
      const action=el('div','svAddress')
      if(s.addr){
        const copy=button('Copy address','control',async()=>{
          try{await navigator.clipboard.writeText(s.addr);copy.textContent='Copied'}
          catch{const field=el('input');field.readOnly=true;field.value=s.addr;field.setAttribute('aria-label','Server address');action.replaceChildren(field);field.select()}
        })
        copy.title=s.addr
        action.append(copy)
      }else action.append(el('small','','No public address'))
      row.append(el('span','svNetwork',platform(s.p)),info,players,action)
      return row
    }))
    $('svEmpty').hidden=rows.length>0
    $('svMore').hidden=limit>=rows.length
    $('svMore').textContent='Show more ('+Math.max(0,rows.length-limit)+' remaining)'
  }
  async function refresh(){
    if(busy||!visible)return
    busy=true
    $('svRefresh').disabled=true
    $('svRefresh').textContent='Refreshing…'
    try{
      const request=async url=>{
        const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(10000)})
        if(!res.ok)throw Error()
        return cleanFeed(await res.json())
      }
      try{feed=await request(serverFeed);failed=false}
      catch{
        failed=true
        if(!feed&&location.protocol!=='file:')feed=await request('./servers.json')
      }
      if(!feed)throw Error()
      const rows=feed.servers
      optionsFor(network,[...feed.platforms.map(p=>p.id),...rows.map(s=>s.p)],platform)
      optionsFor(language,rows.flatMap(s=>s.langs),lang)
      optionsFor(mode,rows.map(s=>s.mode),label)
      renderServers()
    }catch{
      $('svTime').textContent='Server list unavailable. Retry or open PortWatch below.'
      $('svTime').classList.add('stale')
    }finally{
      last=Date.now()
      busy=false
      $('svRefresh').disabled=false
      $('svRefresh').textContent='Refresh'
    }
  }
  for(const c of controls)c.oninput=()=>{limit=40;renderServers()}
  $('svRefresh').onclick=refresh
  $('svMore').onclick=()=>{limit+=40;renderServers()}
  $('svReset').onclick=()=>{
    for(const c of controls)if(c.tagName==='SELECT')c.selectedIndex=0
    q.value=''
    access.checked=false
    limit=40
    renderServers()
  }
  function tick(){
    if(visible&&!document.hidden&&Date.now()-last>=60000){
      if($('svRows').contains(document.activeElement))return
      refresh()
    }
  }
  setInterval(tick,15000)
  document.addEventListener('visibilitychange',tick)
  function show(servers){
    $('serverPanel').hidden=!servers
    $('projectPanel').hidden=servers
    $('mpServers').setAttribute('aria-pressed',servers)
    $('mpProjects').setAttribute('aria-pressed',!servers)
    visible=servers&&!$('directory').hidden
    tick()
  }
  $('mpServers').onclick=()=>show(true)
  $('mpProjects').onclick=()=>show(false)
  return active=>show(active?true:!$('serverPanel').hidden)
}
