'use strict'
// Keep the feed read-only. Never use server-supplied HTML, commands or arbitrary links.
const serverFeed='https://portwatch-vi.xyz/api/servers/live'
// Preserve validated paths so the deployment snapshot can be cleaned again.
function serverIcon(path){
  if(typeof path!=='string'||path.length>420)return ''
  if(/^\/api\/servers\/icons\/[a-f0-9]{64}\.png$/.test(path))return path
  if(/^https:\/\/i\.imgur\.com\/[a-zA-Z0-9]{5,12}\.(?:png|jpe?g|webp)$/i.test(path))return path
  if(/^https:\/\/raw\.githubusercontent\.com\/[\w-]+\/[\w.-]+\/[\w.-]+\/(?:[\w.-]+\/)*[\w.-]+\.(?:png|jpe?g|webp)$/i.test(path)&&!path.includes('/../')&&!path.includes('/./'))return path
  return ''
}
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
    servers.push({id,p,name,icon:serverIcon(m.icon),n:count(m.n),max:count(m.max),mode:str(m.mode,32),tags:list(m.tags),
      langs:list(m.langs),access:str(m.access,24),
      desc:str(m.desc,320),
      spark:Array.isArray(m.spark)?m.spark.slice(-48).map(n=>Number.isFinite(n)&&n>=0?n:null):[],
      join:m.p==='americasm'&&/^https:\/\/americasm\.tech\/join\/[a-z0-9_-]+$/i.test(str(m.join))?str(m.join):'',
      addr:/^[a-z0-9][a-z0-9.-]*:\d{1,5}$/i.test(addr)&&Number(addr.split(':')[1])<=65535?addr:''})
  }
  if(!servers.length&&data.servers.length)throw Error('No valid rows')
  const platforms=Array.isArray(data.platforms)?data.platforms.filter(p=>p?.id).map(p=>({id:str(p.id,32),ok:p.ok===true})):[]
  return {updated:data.updated,platforms,servers}
}
if(typeof module!=='undefined')module.exports={cleanFeed,serverFeed}

function setupServers(){
  $('svMore').after(document.querySelector('.svSource'))
  const store='vanta-server-stars'
  const key=s=>JSON.stringify([s.p,s.id])
  let stars=new Set(),only=false
  try{stars=new Set(JSON.parse(localStorage.getItem(store)||'[]'))}catch{}
  $('surprise').title=tr('Pick a matching server','Sortear um servidor entre os resultados')
  $('surprise').setAttribute('aria-label',$('surprise').textContent+' · '+$('surprise').title)
  const grid=$('svRows')
  document.querySelector('.find').insertBefore($('svSearch'),$('surprise'))
  const colors={fastermp:'#b899ff',vimp:'#ff81ac',americasm:'#72cfff',leonidamp:'#ffbc70'}
  function chips(id,select,format){
    $(id).replaceChildren(...Array.from(select.options,o=>{
      const b=button(o.value?format(o.value):tr('All','Todos'),'',()=>{select.value=o.value;select.oninput();$(id).querySelector('[aria-pressed=true]')?.focus({preventScroll:true})})
      b.setAttribute('aria-pressed',o.selected)
      const matches=feed.servers.filter(s=>!o.value||(select===network?s.p:s.mode)===o.value)
      b.append(el('small','',matches.length))
      if(o.value&&select===network)b.style.setProperty('--dot',colors[o.value]||'#ccc')
      return b
    }))
  }
  function trend(values){
    // Remove padding only. A gap inside the series must stay a gap.
    values=values.slice(values.findIndex(n=>n!==null),values.findLastIndex(n=>n!==null)+1)
    const points=values.filter(n=>n!==null)
    if(points.length<2||!values.some((v,i)=>i&&v!==null&&values[i-1]!==null))return
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 86 28')
    svg.setAttribute('aria-label',tr('Player history','Histórico de jogadores'))
    const line=document.createElementNS(svg.namespaceURI,'path')
    let d='',move=true
    const low=Math.min(...points),range=Math.max(1,Math.max(...points)-low)
    values.forEach((n,i)=>{
      if(n===null){move=true;return}
      d+=(move?'M':'L')+(2+82*i/(values.length-1))+' '+(24-20*(n-low)/range)
      move=false
    })
    line.setAttribute('d',d)
    svg.append(line)
    return svg
  }
  $('svView').onclick=()=>{
    const tiles=grid.classList.toggle('tiles')
    $('svView').replaceChildren(icon(tiles?'list':'grid'))
    $('svView').setAttribute('aria-label',tiles?tr('List view','Lista'):tr('Grid view','Grade'))
  }
  $('starOnly').onclick=()=>{only=!only;limit=40;renderServers()}
  document.addEventListener('keydown',e=>{
    if(visible&&!document.querySelector('dialog[open]')&&e.key==='/'&&!e.ctrlKey&&!e.metaKey&&e.target!==q){e.preventDefault();q.focus()}
  })
  const names=new Map([['fastermp','FasterMP'],['vimp','VI:MP'],['americasm','AmericasM'],['leonidamp','LeonidaMP']])
  const platform=id=>names.get(id)||id
  const controls=['svSearch','svPlatform','svLanguage','svMode','svAccess','svSort'].map($)
  const [q,network,language,mode,access,sort]=controls
  const labels={roleplay:'Roleplay',freeroam:translate('Free roam'),coop:'Co-op',pvp:'PvP',racing:'Racing'}
  const label=m=>Object.hasOwn(labels,m)?labels[m]:m
  const languages=new Intl.DisplayNames([tr('en','pt-BR')],{type:'language'})
  const lang=s=>/^[a-z]{2,3}$/i.test(s)?languages.of(s):s
  let failures=0,nextPoll=0,pending=false
  let feed,failed=false,busy=false,limit=40,visible=false
  // Only store public server keys and filter choices, never addresses or search text.
  const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
  const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{notify(tr('Session only','Somente nesta sessão'))}}
  const recentKey='vanta-recent',prefsKey='vanta-server-filters'
  let recent=read(recentKey,[]),prefs=read(prefsKey,{}),restored=false
  if(!Array.isArray(recent))recent=[]
  const selected=new Set()
  const delta=s=>{
    const [a,b]=s.spark.slice(-2)
    return Number.isFinite(a)&&Number.isFinite(b)?Math.round((b-a)*10)/10:null
  }
  sort.add(new Option(tr('Trending','Em alta'),'trending'))
  sort.add(new Option(tr('For you','Para você'),'picks'))
  sort.add(new Option(tr('Recently viewed','Vistos recentemente'),'recent'))
  const tools=el('div','serverTools')
  const compare=button('','compare',()=>showDetails(feed.servers.filter(s=>selected.has(key(s)))))
  const clear=button(tr('Clear selection','Limpar seleção'),'minor',()=>{selected.clear();renderServers()})
  const forget=button(tr('Clear history','Limpar histórico'),'minor',()=>{recent=[];save(recentKey,[]);renderServers()})
  const explain=el('span','hint')
  clear.classList.add('clearSelection')
  tools.append(explain,forget,clear,compare)
  grid.before(tools)
  function syncSelection(){
    clear.hidden=compare.hidden=!selected.size
    compare.disabled=selected.size<2
    compare.textContent=tr('Compare ','Comparar ')+selected.size+'/3'
    for(const b of grid.querySelectorAll('.pick')){
      const on=selected.has(b.dataset.key)
      b.setAttribute('aria-pressed',on)
      b.disabled=!on&&selected.size>=3
      b.textContent=on?'✓':'+'
    }
  }
  function showDetails(list){
    if(!list.length)return
    const single=list.length===1
    if(single){
      const id=key(list[0])
      recent=[id,...recent.filter(k=>k!==id)].slice(0,30)
      save(recentKey,recent)
    }
    const body=panel(single?tr('Server details','Detalhes do servidor'):tr('Compare servers','Comparar servidores'))
    const cards=el('div','profiles')
    for(const s of list){
      const box=el('article','profile')
      const banner=illustration(s)
      const name=el('h3','',s.name)
      name.dir='auto'
      box.append(banner,name)
      const stats=el('dl')
      for(const [title,value] of [
        [tr('Platform','Plataforma'),platform(s.p)],
        [tr('Players','Jogadores'),(s.n??'—')+' / '+(s.max||'—')],
        [tr('Mode','Modo'),label(s.mode)],
        [tr('Languages','Idiomas'),s.langs.map(lang).join(', ')],
        [tr('Access','Acesso'),s.access||tr('Unlisted','Não informado')],
        [tr('Change','Variação'),delta(s)===null?'—':(delta(s)>0?'+':'')+delta(s)]
      ])stats.append(el('dt','',title),el('dd','',value||'—'))
      box.append(stats)
      const graph=trend(s.spark)
      if(graph)box.append(el('small','',tr('Player history','Histórico de jogadores')),graph)
      if(s.desc)box.append(el('p','',s.desc))
      if(s.tags.length)box.append(el('p','hint',s.tags.join(' · ')))
      if(s.addr){
        const address=el('input')
        address.readOnly=true;address.value=s.addr;address.setAttribute('aria-label',translate('Server address'))
        address.onclick=()=>address.select()
        box.append(address)
      }
      if(s.join)box.append(link(tr('Join','Entrar'),s.join,'primary'))
      cards.append(box)
    }
    body.append(cards,el('small','hint',$('svTime').textContent+' · PortWatch'))
    if(single&&['recent','picks'].includes(sort.value))renderServers()
  }
  function illustration(s){
    const hash=Array.from(key(s)).reduce((a,c)=>(31*a+c.codePointAt(0))>>>0,0)
    const art=el('div','coast')
    art.dataset.scene=hash%6
    if((hash>>>10)%3===0)art.classList.add('lagoon')
    art.style.setProperty('--tint',(Math.floor(hash/6)%90-45)+'deg')
    art.style.setProperty('--sun',32+(hash%38)+'%')
    art.style.setProperty('--shift',62+hash%39+'%')
    const mark=el('span','monogram',(s.name.replace(/^\[[^\]]+\]/,'').match(/[\p{L}\p{N}]+/gu)||[]).slice(0,2).map(w=>Array.from(w)[0]).join('').toUpperCase()||'VI')
    mark.setAttribute('aria-hidden','true')
    mark.style.setProperty('--tone',hash%360)
    if(s.icon){
      const img=new Image()
      img.alt=''
      img.width=img.height=48
      img.loading='lazy'
      img.decoding='async'
      img.referrerPolicy='no-referrer'
      img.onload=()=>img.classList.add('loaded')
      img.onerror=()=>img.remove()
      mark.append(img)
      img.src=new URL(s.icon,serverFeed).href
    }
    // Keep the logo outside the mirrored, hue-shifted landscape.
    const banner=el('div','svArt')
    banner.append(art,mark)
    return banner
  }
  function openFromSearch(s){
    switchTab('multiplayer')
    showDetails([s])
  }
  searchServers=()=>feed?.servers||[]
  inspectServer=openFromSearch
  loadServers=()=>feed?Promise.resolve():refresh(true)
  function optionsFor(select,values,format){
    const old=select.value
    select.length=1
    for(const v of [...new Set(values.filter(Boolean))].sort())select.add(new Option(format(v),v))
    if(old&&values.includes(old))select.value=old
  }
  function renderServers(){
    $('starOnly').setAttribute('aria-pressed',only)
    if(!feed)return
    const known=new Set(feed.servers.map(key))
    for(const id of selected)if(!known.has(id))selected.delete(id)
    const favorites=feed.servers.filter(s=>stars.has(key(s))||recent.includes(key(s)))
    const score=s=>favorites.reduce((n,f)=>n+(s.mode&&f.mode===s.mode?2:0)+(f.p===s.p?1:0)+(f.langs.some(l=>s.langs.includes(l))?2:0),0)
    const scores=new Map(sort.value==='picks'?feed.servers.map(s=>[s,score(s)]):[])
    forget.hidden=sort.value!=='recent'||!recent.length
    explain.textContent=sort.value==='trending'?tr('Growth between the last two samples','Crescimento entre as duas últimas medições'):
      sort.value==='picks'?(favorites.length?tr('Based on favorites and recently viewed servers','Com base em favoritos e servidores vistos'):tr('Popular until you view or save servers','Populares até você ver ou salvar servidores')):
      sort.value==='recent'?tr('Viewed on this browser','Vistos neste navegador'):tr('Select + to compare up to 3 servers','Use + para comparar até 3 servidores')
    chips('networks',network,platform)
    chips('modes',mode,label)
    const terms=normalize(q.value).trim().split(/\s+/)
    const rows=feed.servers.filter(s=>
      (sort.value!=='recent'||recent.includes(key(s)))&&(sort.value!=='trending'||delta(s)>0)&&
      (!only||stars.has(key(s)))&&(!network.value||s.p===network.value)&&(!mode.value||s.mode===mode.value)&&
      (!language.value||s.langs.includes(language.value))&&
      (!access.checked||s.access==='open'||!s.access)&&
      terms.every(t=>normalize([s.name,platform(s.p),s.mode,...s.tags,...s.langs,...s.langs.map(lang)].join(' ')).includes(t)))
    const slots=s=>s.max&&s.n!==null?s.max-s.n:-1
    rows.sort((a,b)=>(sort.value==='recent'?recent.indexOf(key(a))-recent.indexOf(key(b)):sort.value==='trending'?delta(b)-delta(a):sort.value==='picks'?scores.get(b)-scores.get(a)||b.n-a.n:sort.value==='slots'?slots(b)-slots(a):sort.value==='players'?(b.n??-1)-(a.n??-1):0)||a.name.localeCompare(b.name))
    $('svTotal').textContent=rows.length+tr(' servers',' servidores')
    $('svPlayers').textContent=rows.reduce((n,s)=>n+(s.n||0),0).toLocaleString(tr('en','pt-BR'))
    $('playing').textContent=tr('players across ','jogadores em ')+rows.filter(s=>s.n>0).length+tr(' active servers',' servidores ativos')
    $('surprise').disabled=!rows.length
    $('surprise').onclick=()=>{
      const pool=rows.filter(s=>s.n>0&&(!s.max||s.n<s.max)&&(!s.access||s.access==='open'))
      const choices=pool.length?pool:rows
      const i=rows.indexOf(choices[Math.floor(Math.random()*choices.length)])
      if(i>=limit){limit=i+1;renderServers()}
      const card=grid.children[i]
      card.tabIndex=-1;card.focus();card.scrollIntoView({block:'center'})
    }
    const missing=feed.platforms.filter(p=>!p.ok).map(p=>platform(p.id))
    const old=failed||Date.now()-feed.updated>300000
    $('svTime').textContent=(old?tr('Snapshot from ','Dados de '):tr('Updated ','Atualizado em '))+new Date(feed.updated).toLocaleString()+
      (failed?tr(' · Live data unavailable',' · Dados ao vivo indisponíveis'):'')+(missing.length?tr(' · Missing feeds: ',' · Fontes indisponíveis: ')+missing.join(', '):'')
    $('svTime').classList.toggle('stale',old)
    $('svRows').replaceChildren(...rows.slice(0,limit).map(s=>{
      const row=el('article','svRow')
      const info=el('div','svInfo')
      const title=el('h3','',s.name)
      title.dir='auto'
      const open=button(s.name,'inspect',()=>showDetails([s]))
      title.replaceChildren(open)
      const pick=button('+','pick',()=>{const id=key(s);if(selected.has(id))selected.delete(id);else selected.add(id);syncSelection()})
      pick.dataset.key=key(s)
      pick.title=tr('Compare ','Comparar ')+s.name
      pick.setAttribute('aria-label',pick.title)
      const details=[label(s.mode),s.langs.join(' / ').toUpperCase(),s.access,...s.tags.filter(t=>t!==s.mode).slice(0,3)]
      info.append(title,el('p','',details.filter(Boolean).join(' · ')))
      const players=el('strong','svCount',(s.n??'?')+' / '+(s.max||'?'))
      players.setAttribute('aria-label',players.textContent+tr(' players',' jogadores'))
      const meter=el('span')
      meter.style.width=(s.max?Math.min(100,100*s.n/s.max):0)+'%'
      players.append(meter)
      const action=el('div','svAddress')
      if(s.addr){
        const copy=button(translate('Copy address'),'control',async()=>{
          try{await navigator.clipboard.writeText(s.addr);copy.textContent=translate('Copied')}
          catch{const field=el('input');field.readOnly=true;field.value=s.addr;field.setAttribute('aria-label',translate('Server address'));action.replaceChildren(field);field.select()}
        })
        copy.title=s.addr
        action.append(copy)
      }else action.append(el('small','',translate('No public address')))
      const art=illustration(s)
      const badge=el('span','svNetwork',platform(s.p))
      badge.style.setProperty('--dot',colors[s.p]||'#ccc')
      if(s.desc)info.append(el('div','summary',s.desc))
      const star=button('','star',()=>{
        if(stars.has(key(s)))stars.delete(key(s));else stars.add(key(s))
        try{localStorage.setItem(store,JSON.stringify([...stars]))}catch{notify(tr('Saved for this tab only','Salvo apenas nesta aba'))}
        if(only||sort.value==='picks')renderServers();else paint()
      })
      function paint(){
        const active=stars.has(key(s))
        star.textContent=active?'★':'☆'
        star.setAttribute('aria-pressed',active)
        star.setAttribute('aria-label',tr('Favorite ','Favoritar ')+s.name)
      }
      paint()
      if(s.join)action.prepend(link(tr('Join','Entrar'),s.join,'primary'))
      action.append(star,pick)
      if(sort.value==='trending')action.append(el('strong','growth','+'+delta(s)))
      const graph=trend(s.spark)
      if(graph)action.append(graph)
      row.append(art,badge,info,players,action)
      return row
    }))
    syncSelection()
    grid.classList.toggle('emptyGrid',!rows.length)
    $('svEmpty').hidden=rows.length>0
    $('svMore').hidden=limit>=rows.length
    $('svMore').textContent=tr('Show more (','Mostrar mais (')+Math.max(0,rows.length-limit)+tr(' remaining)',' restantes)')
  }
  function applyFeed(){
    pending=false
    const rows=feed.servers
    optionsFor(network,[...feed.platforms.map(p=>p.id),...rows.map(s=>s.p)],platform)
    optionsFor(language,rows.flatMap(s=>s.langs),lang)
    optionsFor(mode,rows.map(s=>s.mode),label)
    if(!restored){
      for(const c of [network,mode,language,sort])if([...c.options].some(o=>o.value===prefs[c.id]))c.value=prefs[c.id]
      access.checked=prefs.open===true
      restored=true
    }
    renderServers()
  }
  function reading(){
    return document.hidden||!!document.querySelector('dialog[open]')||
      $('serverPanel').contains(document.activeElement)||$('svRows').matches(':hover')||
      !!getSelection()?.toString()
  }
  async function refresh(background=false,automatic=false){
    if(busy||(!visible&&!background))return
    busy=true
    $('svRefresh').disabled=true
    $('svRefresh').textContent=tr('Refreshing…','Atualizando…')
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
      if(automatic&&grid.querySelector('.svRow')&&reading()){pending=true;return}
      applyFeed()
    }catch{
      failed=true
      if(!feed)grid.replaceChildren()
      $('svTime').textContent=tr('Server list unavailable. Retry or open PortWatch below.','Lista indisponível. Tente novamente ou abra o PortWatch.')
      $('svTime').classList.add('stale')
    }finally{
      const last=Date.now()
      failures=failed?Math.min(failures+1,4):0
      nextPoll=last+(failed?Math.min(600000,60000*2**failures)+Math.random()*10000:60000)
      busy=false
      $('svRefresh').disabled=false
      $('svRefresh').textContent=translate('Refresh')
    }
  }
  for(const c of controls)c.oninput=()=>{limit=40;if(c!==q)save(prefsKey,{svPlatform:network.value,svMode:mode.value,svLanguage:language.value,svSort:sort.value,open:access.checked});renderServers()}
  $('svRefresh').onclick=()=>refresh()
  $('svMore').onclick=()=>{limit+=40;renderServers()}
  $('svReset').onclick=()=>{
    for(const c of controls)if(c.tagName==='SELECT')c.selectedIndex=0
    q.value=''
    only=false;access.checked=false;prefs={};save(prefsKey,prefs)
    limit=40
    renderServers()
  }
  function tick(){
    if(!visible||document.hidden)return
    if(feed&&Date.now()-feed.updated>300000&&!$('svTime').classList.contains('stale')){
      $('svTime').classList.add('stale')
      $('svTime').prepend(tr('Stale · ','Desatualizado · '))
    }
    if(feed&&reading())return
    if(pending)applyFeed()
    if(Date.now()>=nextPoll)refresh(false,true)
  }
  let timer
  document.addEventListener('visibilitychange',tick)
  function show(servers){
    $('pulse').hidden=!servers
    $('mpTitle').innerHTML=servers?tr('Find your <span>server</span>','Encontre seu <span>servidor</span>'):tr('Multiplayer <span>projects</span>','Projetos <span>multiplayer</span>')
    $('mpSub').textContent=servers?tr('Browse public GTA VI servers','Explore servidores públicos de GTA VI'):tr('Platforms and co-op projects','Plataformas e projetos cooperativos')
    $('serverPanel').hidden=!servers
    $('projectPanel').hidden=servers
    $('mpServers').setAttribute('aria-pressed',servers)
    $('mpProjects').setAttribute('aria-pressed',!servers)
    visible=servers&&!$('directory').hidden
    clearInterval(timer)
    if(visible)timer=setInterval(tick,15000)
    tick()
  }
  $('mpServers').onclick=()=>show(true)
  $('mpProjects').onclick=()=>show(false)
  return active=>show(active?true:!$('serverPanel').hidden)
}
