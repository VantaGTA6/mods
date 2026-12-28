'use strict'
const $ = id => document.getElementById(id)
const all = window.catalog
const byId = new Map(all.map(m=>[m.id,m]))
const mobile = matchMedia('(max-width: 820px)')
const fields = {category:'Category',kind:'Project type',language:'Language',framework:'Framework',
  license:'License',stage:'Stage',verification:'Evidence',compatible_builds:'Target build',source:'Source code',mode:'Play mode'}
const state = new URLSearchParams(location.search)
const icons = {
  'Zombies & Survival':['#68dbac','M12 2v20M2 12h20 M9 9h6v6H9z M6 6a8.5 8.5 0 1 0 12 0A8.5 8.5 0 0 0 6 6'],
  'Roleplay & Life':['#c29afc','M3 10l9-7 9 7v10H3z M10 20v-7h4v7'],
  'Gameplay':['#78b0ff','M5 6h14l3 13h-4l-3-4H9l-3 4H2z M6 11h4m-2-2v4m7-3h1m1 2h1'],
  'Tools & Utilities':['#7fd8fa','M14 4a6 6 0 0 0-5 8l-6 6 3 3 6-6a6 6 0 0 0 8-6l-4 3-4-4 3-4z'],
  'Graphics & Environment':['#fcab89','M1 19l7-12 5 7 3-4 7 9z M15 5a2 2 0 1 1 4 0 2 2 0 1 1-4 0'],
  'Music & Radio':['#ef95cc','M8 17V6l12-3v12 M8 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
  'Vehicles':['#7adddf','M3 11l3-6h12l3 6v7H3zM3 11h18m-15 3h2m8 0h2M5 18v2m14-2v2'],
  'Police & Emergency':['#82baff','M12 2l8 4v6q-1 7-8 10-7-3-8-10V6z M9 11h6m-3-3v6'],
  'Superpowers':['#edb872','M14 2L4 14h7l-1 8 10-13h-7z'],
  'Trainers & Menus':['#b6a9ff','M3 5h18v14H3zM3 10h18M9 10v9'],
  'Maps & Interiors':['#7cdbcf','M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15m6-12v15'],
  'Animations':['#ff99ce','M4 4h16v16H4z M10 9l5 3-5 3z'],
  'Characters & Clothing':['#ef99aa','M8 4q4 6 8 0l6 4-3 5-2-1v9H7v-9l-2 1-3-5z'],
  'Multiplayer':['#9cddff','M7 4a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M17 5a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M1 19a6 6 0 0 1 12 0m1-5a6 6 0 0 1 9 5'],
  'SDKs & Libraries':['#9caeff','M8 5l-6 7 6 7M16 5l6 7-6 7M14 3l-4 18']
}
const el=(tag,cls='',text='')=>{
  const node=document.createElement(tag)
  node.className=cls
  node.textContent=text
  return node
}
function link(text,url,cls=''){
  const a=el('a',cls,text)
  a.href=url
  return a
}
const values=(m,k)=>[m[k]].flat()
const display=v=>v==='unknown'?'Unknown':v
const names=m=>m.authors.map(a=>a.name).join(', ')
const format=d=>d?new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Unknown'
for(const [key,label] of Object.entries(fields)){
  let select=$(key)
  if(!select){
    select=el('select')
    select.id=key
    const wrap=el('label','',label)
    wrap.append(select)
    $('filters').append(wrap)
  }
  select.add(new Option(key==='category'?'All categories':'All',''))
  for(const x of [...new Set(all.flatMap(m=>values(m,key)))].sort())select.add(new Option(display(x),x))
  select.value=state.get(key)||''
  if(select.selectedIndex<0)select.selectedIndex=0
  select.onchange=filter
}
$('q').value=state.get('q')||''
$('q').oninput=filter
$('order').value=state.get('order')==='date'?'date':'name'
$('order').onchange=filter
$('toggle').onclick=()=>{
  $('filters').hidden=!$('filters').hidden
  $('toggle').setAttribute('aria-expanded',String(!$('filters').hidden))
}
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target!==$('q')){
    e.preventDefault()
    if(mobile.matches&&location.hash)closeDetail()
    $('q').focus()
  }
  if(e.key==='Escape'&&mobile.matches&&location.hash)closeDetail()
})
let items=[],lastId=''
function filter(){
  const params=new URLSearchParams()
  for(const k of ['q',...Object.keys(fields),'order']){
    if($(k).value && !(k==='order'&&$(k).value==='name'))params.set(k,$(k).value)
  }
  history.replaceState(null,'',location.pathname+(params.size?'?'+params:''))
  render()
}
function reset(){
  for(const k of ['q',...Object.keys(fields)])$(k).value=''
  filter()
  $('q').focus()
}
function closeDetail(){
  history.replaceState(null,'',location.pathname+location.search)
  render()
  $(lastId+'-row')?.focus()
}
function render(){
  const keys=Object.keys(fields).filter(k=>$(k).value)
  const terms=$('q').value.toLowerCase().trim().split(/\s+/)
  const chosen=byId.get(location.hash.slice(1))
  items=all.filter(m=>{
    const search=[m.name,m.id,names(m),m.description,m.tags,m.category,m.framework,m.language].join(' ').toLowerCase()
    return terms.every(t=>search.includes(t))&&keys.every(k=>values(m,k).includes($(k).value))
  })
  items.sort((a,b)=>($('order').value==='date'?(b.history[0]?.date||'').localeCompare(a.history[0]?.date||''):0)||a.name.localeCompare(b.name,'en'))
  const selected=items.includes(chosen)?chosen:items[0]
  document.title='Vanta Mods · GTA VI catalog'
  const expanded=mobile.matches&&chosen===selected&&!!selected
  document.body.classList.toggle('reading',expanded)
  $('count').textContent=items.length+' of '+all.length+' projects'
  $('active').hidden=!keys.length&&!$('q').value
  $('active').replaceChildren()
  for(const k of keys){
    const b=el('button','chip',fields[k]+' · '+display($(k).value)+' ×')
    b.onclick=()=>{$(k).value='';filter();$(k).focus()}
    $('active').append(b)
  }
  const clear=el('button','plain','Clear all')
  clear.onclick=reset
  $('active').append(clear)
  const list=$('list'),offset=list.scrollTop
  list.replaceChildren()
  for(const m of items){
    const row=link('','#'+m.id,'row')
    row.id=m.id+'-row'
    if(m===selected&&!mobile.matches)row.setAttribute('aria-current','true')
    const [color,path]=icons[m.category]||icons.Gameplay
    const glyph=el('span','glyph')
    glyph.style.color=color
    glyph.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
    const info=el('span','info')
    info.append(el('strong','',m.name),el('small','',m.category+' · '+names(m)))
    row.append(glyph,info,el('span','chev','›'))
    list.append(row)
  }
  list.scrollTop=offset
  const detail=$('detail')
  detail.replaceChildren()
  if(!selected){
    list.append(el('p','empty','No matches. Try fewer filters.'))
    detail.append(el('p','empty','No project selected.'))
    return
  }
  lastId=chosen?.id||lastId
  show(selected)
  if(mobile.matches&&!expanded)document.title='Vanta Mods · GTA VI catalog'
  detail.scrollTop=0
  if(expanded){window.scrollTo(0,0);detail.focus({preventScroll:true})}
}
function show(m){
  document.title=m.name+' · Vanta Mods'
  const d=$('detail'),back=el('button','back','‹ All results')
  back.onclick=closeDetail
  const banner=el('div','banner'),credits=el('div','credits','by ')
  for(const a of m.authors)credits.append(link(a.name,a.url))
  banner.append(el('span','eyebrow',m.category),el('h1','',m.name),credits)
  const body=el('div','content'),bar=el('div','bar'),chips=el('div','tags')
  for(const t of [m.kind,m.stage,...m.framework.filter(f=>f!=='unknown'&&f!==m.name)])chips.append(el('span','tag',t))
  bar.append(chips,link('View project ↗',m.url,'primary'))
  body.append(bar,el('p','description',m.description))
  const facts=el('dl'),v=m.history[0]
  const data={'Version':v?'v'+v.version:'Unknown','Release date':format(v?.date),'Target build':m.compatible_builds.map(display).join(', '),'Play mode':display(m.mode),'Language':m.language.map(display).join(', '),'Framework':m.framework.map(display).join(' / '),'Source code':display(m.source),'License':display(m.license),'Dependencies':m.dependencies?.join(', ')||'Unknown','Evidence':m.verification}
  for(const [key,value] of Object.entries(data)){
    const pair=el('div')
    pair.append(el('dt','',key),el('dd','',value))
    facts.append(pair)
  }
  const note=el('aside')
  note.append(el('strong','','Sources checked · '+format(m.verified_at)),el('p','','Builds reflect author reports. Vanta has not tested this project in game.'))
  body.append(facts,note,el('h2','','Sources'))
  const sources=el('div','sources')
  for(const url of m.sources){
    const label=url===m.url?new URL(url).hostname:url.includes('/LICENSE')?'License':url.includes('/releases')?'Release notes':url.endsWith('CHANGELOG.md')?'Changelog':new URL(url).hostname
    sources.append(link(label+' ↗',url))
  }
  body.append(sources)
  if(m.related_mods.length){
    const related=el('div','sources')
    for(const id of m.related_mods){
      const a=link(byId.get(id).name,'#'+id,'tag')
      if(!items.includes(byId.get(id)))a.href=location.href.split(/[?#]/)[0]+'#'+id
      related.append(a)
    }
    body.append(el('h2','','Related projects'),related)
  }
  d.append(back,banner,body)
}
window.addEventListener('hashchange',()=>{render();if(!mobile.matches)$(lastId+'-row')?.scrollIntoView({block:'nearest'});if(!mobile.matches&&location.hash)$('detail').focus({preventScroll:true})})
mobile.addEventListener('change',render)
render()
if(!mobile.matches)$(lastId+'-row')?.scrollIntoView({block:'nearest'})