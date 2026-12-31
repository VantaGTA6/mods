'use strict'
let pt=false
try{pt=localStorage.getItem('vanta-locale')==='pt'}catch{}
const tr=(en,br)=>pt?br:en
const $ = id => document.getElementById(id)
const translations={
  'Loading server list…':'Carregando servidores…','Project directory':'Diretório de projetos','Public servers':'Servidores públicos',
  'Previous page':'Página anterior','Multiplayer guide':'Guia multiplayer',
  'Skip to results':'Pular para os resultados',
  "Explore": "Explorar",
  "Saved": "Salvos",
  "Submit a mod": "Enviar mod",
  "Submit a mod ↗": "Enviar mod ↗",
  "Servers": "Servidores",
  "Platforms & projects": "Plataformas e projetos",
  "Search servers, tags or languages": "Buscar servidor, tag ou idioma",
  "Search projects": "Pesquisar projetos",
  "Search servers": "Pesquisar servidores",
  "All languages": "Idiomas",
  "All modes": "Todos os modos",
  "All platforms": "Todas as plataformas",
  "Most players": "Mais jogadores",
  "Most free slots": "Mais vagas",
  "Name A–Z":"Nome A–Z",
  "Name A-Z": "Nome A-Z",
  "Hide restricted": "Ocultar restritos",
  "☆ Favorites": "☆ Favoritos",
  "⚡ Surprise me": "⚡ Surpreenda-me",
  "Reset": "Limpar",
  "Refresh": "Atualizar",
  "Loading server list.": "Carregando servidores…",
  "Source:": "Fonte",
  "· Player counts are self-reported. Access requirements may be unlisted.": "· Dados fornecidos pelos servidores. Alguns requisitos de acesso podem estar ausentes.",
  "No servers match. Try a different platform or reset the filters.": "Nenhum servidor encontrado. Tente outra plataforma ou limpe os filtros.",
  "All statuses": "Todos os estados",
  "Clear filters": "Limpar filtros",
  "Search mods, authors, tags...": "Buscar mods, autores ou tags",
  "All projects": "Todos os projetos",
  "Categories": "Categorias",
  "Filters": "Filtros",
  "Featured": "Destaques",
  "Recently added": "Recém-adicionados",
  "Show more projects": "Mostrar mais projetos",
  "Added to Vanta": "Adicionado ao Vanta",
  "Version released": "Versão publicada",
  "Latest release": "Último lançamento",
  "Reset filters": "Limpar filtros",
  "Show results": "Mostrar resultados",
  "Back to results": "Voltar aos resultados",
  "Grid view": "Grade",
  "List view": "Lista",
  "Previous project": "Projeto anterior",
  "Next project": "Próximo projeto",
  "Close project": "Fechar projeto",
  "Close categories": "Fechar categorias",
  "Cancel changes": "Cancelar alterações",
  "Skip to results": "Pular para resultados",
  "Independent community catalog · Previews by project authors · Illustrations by Vanta.": "Catálogo independente · Imagens dos autores · Ilustrações da Vanta",
  "Sort projects": "Ordenar projetos",
  "Server order": "Ordenar servidores",
  "Status": "Estado",
  "All categories": "Todas as categorias",
  "Gameplay": "Jogabilidade",
  "Vehicles": "Veículos",
  "Graphics & Environment": "Gráficos e ambiente",
  "Animations": "Animações",
  "Roleplay & Life": "RP e vida cotidiana",
  "Characters & Clothing": "Personagens e roupas",
  "Music & Radio": "Música e rádio",
  "Tools & Utilities": "Ferramentas",
  "Trainers & Menus": "Trainers e menus",
  "Zombies & Survival": "Zumbis e sobrevivência",
  "Police & Emergency": "Polícia e emergência",
  "Superpowers": "Superpoderes",
  "SDKs & Libraries": "SDKs e bibliotecas",
  "Maps & Interiors": "Mapas e interiores",
  "Saved projects": "Projetos salvos",
  "Search results": "Resultados",
  "Clear all": "Limpar tudo",
  "No saved projects yet": "Nenhum projeto salvo",
  "No matching projects": "Nenhum projeto encontrado",
  "Use the bookmark on a project to save it in this browser.": "Use o marcador para salvar um projeto neste navegador.",
  "Try a shorter search or remove a filter.": "Tente uma busca mais curta ou remova um filtro.",
  "Explore projects": "Explorar projetos",
  "Clear search and filters": "Limpar busca e filtros",
  "Removed from saved": "Removido dos salvos",
  "Saved on this browser": "Salvo neste navegador",
  "Saved for this session": "Salvo nesta sessão",
  "Type": "Tipo",
  "Project type": "Tipo de projeto",
  "Play mode": "Modo de jogo",
  "Stage": "Etapa",
  "Source code": "Código-fonte",
  "Target build": "Versão do jogo",
  "Language": "Idioma",
  "License": "Licença",
  "Evidence": "Evidência",
  "Version": "Versão",
  "Release date": "Lançamento",
  "Dependencies": "Dependências",
  "Sources": "Fontes",
  "Related projects": "Projetos relacionados",
  "Builds reflect author reports. Vanta has not tested this project in game.": "Versões informadas pelos autores. A Vanta não testou este projeto no jogo.",
  "Original preview": "Imagem original",
  "View project ↗": "Ver projeto ↗",
  "Project": "Projeto",
  "All": "Todos",
  "Active": "Ativo",
  "Unconfirmed": "Sem confirmação",
  "Tools": "Ferramentas",
  "Multiplayer platforms": "Plataformas multiplayer",
  "Developer frameworks": "Frameworks de desenvolvimento",
  "Not specified": "Não informado",
  "Free roam": "Modo livre",
  "Copy address": "Copiar endereço",
  "Copied": "Copiado",
  "No public address": "Sem endereço público",
  "Server address": "Endereço do servidor",
  "No projects match these filters.": "Nenhum projeto corresponde aos filtros.",
  "No matches": "Sem resultados",
  "Apply filters": "Aplicar filtros"
}
const translate=s=>pt&&Object.hasOwn(translations,s)?translations[s]:s
if(pt){
  // Translate interface labels only, before loading user-supplied content.
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
  while(walker.nextNode()){
    const node=walker.currentNode,word=node.data.trim()
    if(word&&translate(word)!==word)node.data=node.data.replace(word,translate(word))
  }
  for(const attr of ['placeholder','aria-label'])for(const e of document.querySelectorAll('['+attr+']'))e.setAttribute(attr,translate(e.getAttribute(attr)))
}
if(pt)$('q').placeholder='Buscar mods, autores ou tags'
const all = window.catalog
const byId = new Map(all.map(m=>[m.id,m]))
const fields = {kind:'Project type',mode:'Play mode',framework:'Framework / loader',stage:'Stage',source:'Source code',
  compatible_builds:'Target build',language:'Language',license:'License',verification:'Evidence'}
for(const k in fields)fields[k]=translate(fields[k])
const featured = ['vanta-explorer','vanta-world-editor','immersive-camping','dragon-mode','twelve-o-clock','4-players-co-op','surfnida','coil-fsd','flying-cars-gtavi','outfit-bag','hl2-mashup','dead-city','homestead','lpdfr','tenet-vi','custom-radio','vise-skate','supergta','vise']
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

const paths={
  bookmark:'M5 4Q5 3 6 3H18Q19 3 19 4V21L12 16 5 21Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
  layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5M2 17l10 5 10-5',
  filter:'M3 6h5m4 0h9M3 17h9m4 0h5 M8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M12 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',close:'M6 6l12 12M6 18L18 6',
  sort:'M3 6h12M3 12h8M3 18h5M18 6v14m-4-4 4 4 4-4'
}
function icon(name){
  const i=el('span','icon')
  i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paths[name]||icons[name]?.[1]||paths.layers)+'"/></svg>'
  return i
}
document.querySelectorAll('[data-icon]').forEach(n=>n.append(icon(n.dataset.icon)))
const button=(label,cls,click)=>Object.assign(el('button',cls,label),{onclick:click})
const display=v=>v==='unknown'?'Unknown':v
const names=m=>m.authors.map(a=>a.name).join(', ')
const calendar=new Intl.DateTimeFormat(tr('en-GB','pt-BR'),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const format=d=>d?calendar.format(new Date(d+'T00:00:00Z')):'Unknown'
function addedDate(m){
  const time=el('time','added',translate('Added to Vanta')+' · '+format(m.added))
  time.dateTime=m.added
  return time
}
const normalize=window.VantaSearch.normalize
const search=window.VantaSearch.create(all,Object.keys(fields))
const options=Object.fromEntries(['category',...Object.keys(fields)].map(k=>[k,new Set()]))
const sizes=new Map()
for(const m of all){
  sizes.set(m.category,(sizes.get(m.category)||0)+1)
  for(const k in options){
    const value=m[k]
    if(Array.isArray(value))for(const v of value)options[k].add(v)
    else options[k].add(value)
  }
}
for(const k in options)options[k]=[...options[k]].sort((a,b)=>a==='unknown'?1:b==='unknown'?-1:a.localeCompare(b,'en'))
let pins=new Set(),compact=false,saved=false,category='',selection={},draft,items=[],messageTimer
try{
  pins=new Set(JSON.parse(localStorage.getItem('vanta.pins')||'[]').filter(id=>byId.has(id)))
  compact=localStorage.getItem('vanta.layout')==='list'
}catch{}
function notify(msg){
  $('toast').textContent=msg
  clearTimeout(messageTimer)
  messageTimer=setTimeout(()=>$('toast').textContent='',2200)
}
function remember(key,value){
  try{localStorage.setItem('vanta.'+key,value);return true}catch{return false}
}
function bookmark(m){
  const b=button('','pin',event=>{
    const remove=pins.has(m.id)
    if(remove)pins.delete(m.id)
    else pins.add(m.id)
    const stored=remember('pins',JSON.stringify([...pins]))
    const message=translate(remove?'Removed from saved':stored?'Saved on this browser':'Saved for this session')
    updatePins()
    if(!$('detail').open){
      if(saved){
        const index=items.indexOf(m)
        render()
        const next=Math.min(index,items.length-1)
        reveal(next)
        ;($('list').querySelectorAll('.pin')[next-pageStart]||$('saved')).focus({preventScroll:true})
      }
      notify(message)
    }else{
      $('pinNotice').textContent=message
    }
  })
  b.dataset.pin=m.id
  b.append(icon('bookmark'))
  return b
}
function updatePins(){
  $('total').textContent=pins.size
  $('total').hidden=!pins.size
  document.querySelectorAll('[data-pin]').forEach(refreshPin)
}
function refreshPin(b){
    const id=b.dataset.pin
    b.setAttribute('aria-pressed',pins.has(id))
    b.title=(pt?(pins.has(id)?'Remover dos salvos · ':'Salvar · '):pins.has(id)?'Remove from saved · ':'Save · ')+byId.get(id).name
    b.setAttribute('aria-label',b.title)
}
function filterLabel(k,v){
  if(k==='kind')return translate(({Mod:'Mods',Tool:'Tools',Platform:'Multiplayer platforms',Framework:'Developer frameworks'})[v]||v)
  return v==='unknown'?translate('Not specified'):v
}
const previews=window.previews||{}
const lazyPreview=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue
    lazyPreview.unobserve(target)
    if(!target.isConnected)continue
    if(target.dataset.cover)target.src=window.vantaCover(target.dataset.cover)
    else setPreview(target,target.dataset.id,target.dataset.src,'card')
  }
},{rootMargin:'120px'})
function setPreview(img,id,original,role){
  const v=window.previewVariants?.[id]
  if(v){
    img.width=v.width
    img.height=v.height
    img.sizes=role==='card'?'(max-width: 540px) 95vw, (max-width: 1080px) 46vw, 350px':role==='hero'?'(max-width: 1400px) 96vw, 1320px':'850px'
    img.srcset=v.srcset
    const fail=img.onerror
    img.onerror=()=>{
      img.onerror=fail
      img.removeAttribute('srcset')
      img.src=original
    }
  }
  img.src=v?(role==='card'?v.src:v.hero):original
}
function artwork(m,detail=false){
  const wrap=el('div','art')
  const src=previews[m.id]
  const fallback=()=>{
    wrap.classList.add('noPreview')
    const badge=icon(m.category)
    badge.style.color=icons[m.category]?.[0]||'var(--accent)'
    wrap.prepend(badge)
  }
  if(!src){
    if(!window.vantaCover?.has(m.id)){fallback();return wrap}
    wrap.classList.add('illustrated')
    const picture=el('img')
    picture.alt=detail?tr('Illustration for ','Ilustração de ')+m.name:''
    picture.width=640;picture.height=360;picture.decoding='async'
    picture.onerror=()=>{
      wrap.classList.remove('illustrated')
      wrap.replaceChildren(...wrap.querySelectorAll('.pin'))
      fallback()
    }
    if(detail)picture.src=window.vantaCover(m.id)
    else{
      picture.dataset.cover=m.id
      lazyPreview.observe(picture)
    }
    wrap.append(picture,el('span','artLabel',tr('Illustration','Ilustração')))
    return wrap
  }
  const img=document.createElement('img')
  if(!detail)img.fetchPriority='low'
  img.alt=detail?tr('Preview of ','Prévia de ')+m.name:''
  img.referrerPolicy='no-referrer'
  img.decoding='async'
  img.onerror=()=>{img.remove();fallback()}
  wrap.append(img)
  if(detail)setPreview(img,m.id,src,'detail')
  else{
    img.dataset.id=m.id
    img.dataset.src=src
    lazyPreview.observe(img)
  }
  return wrap
}
function card(m){
  const c=el('article','card')
  const a=link('','project/'+m.id+'/'+(location.protocol==='file:'?'index.html':''),'open')
  a.dataset.project=m.id
  a.id=m.id+'-row'
  a.setAttribute('aria-haspopup','dialog')
  const content=el('div','copy')
  const label=el('div','category',translate(m.category))
  label.style.color=icons[m.category]?.[0]||'var(--accent)'
  const title=el('h3','',m.name)
  const meta=el('div','meta')
  meta.append(el('span','author',tr('by ','por ')+names(m)),el('span','framework',m.framework[0]==='unknown'?m.kind:m.framework[0]))
  content.append(label,title,el('p','',m.description),meta,addedDate(m))
  a.append(artwork(m),content)
  const peek=button('','peek',()=>quick(m))
  peek.append(icon('search'))
  peek.title=tr('Quick preview','Prévia rápida')
  peek.setAttribute('aria-label',peek.title+' · '+m.name)
  c.append(a,bookmark(m),peek)
  return c
}
// Keep filtering and keyboard navigation on the complete results, mount only nearby cards.
// Eight batches, then explicit paging. Off-page cards are not retained.
const more=$('moreProjects'),previousPage=$('previousPage'),batch=18,pageSize=8*batch
let mounted=0,pageStart=0
function appendBatch(end=mounted+batch){
  const fragment=document.createDocumentFragment()
  while(mounted<Math.min(end,items.length,pageStart+pageSize))fragment.append(card(items[mounted++]))
  $('list').append(fragment)
  more.hidden=mounted>=items.length
  more.textContent=mounted===pageStart+pageSize?tr('Next page','Próxima página'):tr('Show more projects','Mostrar mais projetos')
  previousPage.hidden=!pageStart
  $('range').textContent=items.length? (pageStart+1)+'–'+mounted+' / '+items.length:''
}
function mountPage(start,end=start+batch){
  for(const img of $('list').querySelectorAll('img'))lazyPreview.unobserve(img)
  $('list').replaceChildren()
  pageStart=mounted=start
  appendBatch(end)
}
function reveal(i){
  if(i<0)return
  if(i<pageStart||i>=pageStart+pageSize)mountPage(Math.floor(i/pageSize)*pageSize,i+1)
  else if(i>=mounted)appendBatch(i+1)
}
function turn(start){
  mountPage(start)
  $('results').scrollIntoView({block:'start'})
  $(items[start].id+'-row').focus({preventScroll:true})
}
previousPage.onclick=()=>turn(Math.max(0,pageStart-pageSize))
more.onclick=()=>{
  if(mounted>=items.length)return
  if(mounted===pageStart+pageSize)return turn(mounted)
  const next=items[mounted],focus=document.activeElement===more
  appendBatch()
  if(next&&focus)$(next.id+'-row').focus()
}
new IntersectionObserver(entries=>{
  if(!multiplayer&&!more.hidden&&mounted<pageStart+pageSize&&document.activeElement!==more&&entries.some(e=>e.isIntersecting)&&more.getBoundingClientRect().top<innerHeight+600)appendBatch()
},{rootMargin:'600px 0px'}).observe(more)
let multiplayer=false
function restore(){
  const p=new URLSearchParams(location.search)
  multiplayer=p.get('tab')==='multiplayer'&&!location.hash
  saved=!multiplayer&&p.get('saved')==='1'
  category=options.category.includes(p.get('category'))?p.get('category'):''
  $('q').value=p.get('q')||''
  $('order').value=['added','date','name'].includes(p.get('order'))?p.get('order'):'featured'
  selection={}
  for(const k in fields)selection[k]=options[k].filter(v=>p.getAll(k).includes(v))
}
function sync(){
  const scrollBack=!multiplayer&&$('results').getBoundingClientRect().top<0
  const p=new URLSearchParams()
  if(multiplayer)p.set('tab','multiplayer')
  if(saved)p.set('saved','1')
  if(category)p.set('category',category)
  if($('q').value.trim())p.set('q',$('q').value.trim())
  for(const [k,vs] of Object.entries(selection))for(const v of vs)p.append(k,v)
  if($('order').value!=='featured')p.set('order',$('order').value)
  const u=new URL(location.href)
  u.hash=''
  u.search=p.toString()
  history.replaceState(null,'',u)
  render()
  if(scrollBack)$('results').scrollIntoView({block:'start'})
}
function reset(){
  selection={}
  category=''
  $('q').value=''
  sync()
}
function switchTab(value){
  multiplayer=value==='multiplayer'
  saved=value===true
  reset()
  window.scrollTo(0,0)
}
let sortMode
const compareName=new Intl.Collator('en').compare
const featuredRank=new Map(featured.map((id,i)=>[id,i]))
function order(a,b){
  if(sortMode==='featured'){
    if(!!previews[a.id]!==!!previews[b.id])return previews[a.id]?-1:1
    const diff=(featuredRank.get(a.id)??featured.length)-(featuredRank.get(b.id)??featured.length)
    if(diff)return diff
  }
  if(sortMode==='added'&&a.added!==b.added)return b.added.localeCompare(a.added)
  if(sortMode==='date'){
    const diff=(b.history[0]?.date||'').localeCompare(a.history[0]?.date||'')
    if(diff)return diff
  }
  return compareName(a.name,b.name)
}
const nav=el('nav','cats')
nav.setAttribute('aria-label',tr('Browse categories','Explorar categorias'))
// Keep the biggest sections within reach, without moving them as filters change.
const categoriesBySize=options.category.slice().sort((a,b)=>sizes.get(b)-sizes.get(a))
const navButtons=['',...categoriesBySize].map(v=>{
  const b=button('','cat',()=>{
    category=category===v?'':v
    if($('categories').open)$('categories').close()
    sync()
  })
  b.dataset.category=v
  b.append(icon(v||'grid'),el('span','',translate(v||'All categories')),el('small'))
  nav.append(b)
  return {b,v}
})
$('sidebar').append(el('h2','sectionLabel',translate('Categories')),nav)
const narrow=matchMedia('(max-width: 850px)')
function moveNav(){
  if(!narrow.matches&&$('categories').open)$('categories').close()
  $(narrow.matches?'categorySheet':'sidebar').append(nav)
}
narrow.addEventListener('change',moveNav)
moveNav()
$('locale').textContent=tr('PT','EN')
$('locale').setAttribute('aria-label',tr('PT · Português brasileiro','EN · English'))
$('locale').onclick=()=>{try{localStorage.setItem('vanta-locale',tr('pt','en'));location.reload()}catch{notify('Storage unavailable')}}
document.documentElement.lang=tr('en','pt-BR')
let searchServers=()=>[],inspectServer,loadServers
const sheet=el('dialog','sheet')
sheet.setAttribute('aria-labelledby','sheetTitle')
document.body.append(sheet)
function panel(title){
  const head=el('div','dialogHead'),label=el('h2','',title)
  label.id='sheetTitle'
  const end=button('×','dismiss',()=>sheet.close())
  end.setAttribute('aria-label',tr('Close','Fechar'))
  head.append(label,end)
  const content=el('div','sheetBody')
  sheet.replaceChildren(head,content)
  if(!sheet.open)sheet.showModal()
  end.focus()
  return content
}
function quick(m){
  const content=panel(tr('Quick preview','Prévia rápida'))
  const full=button(tr('View details','Ver detalhes'),'primary',()=>{
    sheet.close()
    if(multiplayer||!items.includes(m))switchTab(false)
    location.hash=m.id
  })
  content.append(artwork(m,true),el('h2','',m.name),el('small','hint',translate(m.category)+' · '+names(m)),addedDate(m),el('p','',m.description),full)
}
const finder=button('Ctrl K','finder',palette)
finder.prepend(icon('search'))
finder.setAttribute('aria-label',tr('Search everything · Ctrl K','Busca global · Ctrl K'))
document.querySelector('.finder').replaceWith(finder)
function palette(){
  const content=panel(tr('Search Vanta','Buscar na Vanta'))
  const input=el('input'),results=el('div','matches')
  input.type='search'
  input.placeholder=tr('Mods, authors, servers…','Mods, autores, servidores…')
  input.setAttribute('aria-label',input.placeholder)
  content.append(input,results)
  function fill(){
    const term=normalize(input.value.trim())
    const mods=search.run({query:term}).items.slice(0,6)
    const servers=searchServers().filter(s=>normalize([s.name,s.p,...s.tags].join(' ')).includes(term)).slice(0,6)
    results.replaceChildren()
    for(const m of mods)results.append(button(m.name+' · '+translate(m.category),'',()=>quick(m)))
    for(const s of servers)results.append(button(s.name+' · '+s.p,'',()=>inspectServer(s)))
    if(!servers.length)results.append(el('p','hint',searchServers().length?tr('No matching servers','Nenhum servidor encontrado'):tr('Server list unavailable','Lista de servidores indisponível')))
  }
  input.oninput=fill
  content.onkeydown=e=>{
    const buttons=[...results.querySelectorAll('button')]
    if(e.key==='Enter'&&e.target===input){e.preventDefault();buttons[0]?.click()}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      const i=buttons.indexOf(e.target)+(e.key==='ArrowUp'?-1:1)
      ;(buttons[i]||input).focus()
    }
  }
  input.focus()
  fill()
  if(!searchServers().length){
    results.append(el('small','hint',tr('Checking servers…','Consultando servidores…')))
    ensureServers().then(ok=>ok&&input.isConnected?loadServers():null).then(()=>{if(input.isConnected)fill()})
  }
}
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('detail').open){
    e.preventDefault()
    if(!document.querySelector('dialog[open]'))palette()
  }
})
const spotlight=el('div','spotlight')
const picks=featured.map(id=>byId.get(id)).filter(Boolean)
const backdrop=el('div','pickBackdrop')
backdrop.setAttribute('aria-hidden','true')
$('hero').prepend(backdrop)
let slide=0
function showPickArt(){
  const {id}=picks[slide]
  backdrop.hidden=spotlight.hidden
  if(backdrop.hidden || backdrop.dataset.id===id)return
  backdrop.dataset.id=id
  backdrop.replaceChildren()
  const original=previews[id]
  const src=original || (window.vantaCover?.has(id) && window.vantaCover(id))
  if(!src)return
  const img=new Image()
  img.alt=''
  img.referrerPolicy='no-referrer'
  img.decoding='async'
  img.fetchPriority='high'
  img.onload=async()=>{
    try{await img.decode()}catch{return}
    if(img.parentNode!==backdrop||backdrop.dataset.id!==id)return
    img.classList.add('ready')
    if(!original)pickTitle.append(el('span','artLabel',tr('Illustration','Ilustração')))
  }
  img.onerror=()=>img.remove()
  backdrop.append(img)
  if(original)setPreview(img,id,src,'hero')
  else img.src=src
}
const pickTitle=button('','',()=>quick(picks[slide]))
function rotate(step){
  slide=(slide+step+picks.length)%picks.length
  pickTitle.textContent=picks[slide].name
  pickTitle.title=picks[slide].description
  if(step)showPickArt()
}
for(const step of [-1,1]){
  const arrow=button(step<0?'‹':'›','arrow',()=>rotate(step))
  arrow.setAttribute('aria-label',step<0?tr('Previous pick','Destaque anterior'):tr('Next pick','Próximo destaque'))
  if(step===1)spotlight.append(pickTitle)
  spotlight.append(arrow)
}
pickTitle.setAttribute('aria-live','polite')
spotlight.prepend(el('small','',tr('EDITOR’S PICK','DESTAQUE')))
$('hero').append(spotlight)
rotate(0)
// Load the server browser only for Multiplayer or the cross-catalog palette.
let setup,loading
function ensureServers(){
  if(setup)return Promise.resolve(true)
  if(loading)return loading
  loading=new Promise(resolve=>{
    const script=document.createElement('script')
    script.src=$('multiplayer').dataset.module
    const fail=()=>{
      script.remove()
      loading=null
      $('svTime').textContent=tr('Server browser unavailable. Retry with Refresh.','Lista indisponível. Tente Atualizar.')
      $('svRefresh').onclick=()=>showServers(true)
      resolve(false)
    }
    script.onerror=fail
    script.onload=()=>{
      if(typeof setupServers!=='function')return fail()
      setup=setupServers()
      resolve(true)
    }
    document.head.append(script)
  })
  return loading
}
function showServers(active){
  if(setup)return setup(active)
  if(active)ensureServers().then(ok=>{if(ok)setup(multiplayer)})
}
function discovery(){
  spotlight.hidden=saved||!!category||!!$('q').value||$('order').value!=='featured'
  showPickArt()
  const title=$('hero').querySelector('h1')
  title.innerHTML=saved?tr('Your <span>library</span>','Sua <span>biblioteca</span>'):tr('Discover <span>GTA VI</span> mods','Descubra mods de <span>GTA VI</span>')
  const choices=[['featured',tr('Editor’s picks','Destaques')],['date',tr('New releases','Novidades')]]
  const picks=choices.map(([key,name])=>{
    const b=button(name,'',()=>{$('order').value=key;reset()})
    b.setAttribute('aria-pressed',!category&&$('order').value===key)
    return b
  })
  for(const {v,b} of navButtons.slice(1,4)){
    const c=button(translate(v),'',()=>b.click())
    c.setAttribute('aria-pressed',category===v)
    picks.push(c)
  }
  $('discover').replaceChildren(...(saved?[button(tr('★ Favorite servers','★ Servidores favoritos'),'',()=>{switchTab('multiplayer');ensureServers().then(ok=>{if(ok&&multiplayer&&$('starOnly').ariaPressed!=='true')$('starOnly').click()})})]:picks))
}
const directory=window.multiplayer
let mpType='All'
function renderDirectory(){
  const status=$('mpStatus').value
  const rows=directory.filter(p=>(mpType==='All'||p.type===mpType)&&(!status||p.status===status))
  for(const b of $('mpTypes').children)b.setAttribute('aria-pressed',b.dataset.type===mpType)
  $('mpInfo').textContent=rows.length?rows.length+tr(' of ',' de ')+directory.length+tr(' projects · Active refers to recent development. See Servers for public listings.',' projetos · Ativo indica desenvolvimento recente. Veja a aba Servidores para jogar.'):translate('No projects match these filters.')
  $('mpClear').hidden=!!rows.length
  $('mpCards').replaceChildren(...rows.map(p=>{
    const card=el('article','mpCard'),top=el('div','mpTop')
    const badge=el('span','state',translate(p.status))
    badge.dataset.state=p.status
    top.append(el('span','category',p.type+' · '+p.format),badge)
    const links=el('div','mpLinks')
    links.append(link(translate('Project'),p.url))
    if(p.source)links.append(link(translate('Evidence'),p.source))
    links.append(el('small','',tr('Checked ','Verificado em ')+p.checked))
    card.append(top,el('h3','',p.name),el('p','',p.summary),el('p','mpEvidence',p.evidence),links)
    return card
  }))
}
for(const type of ['All',...new Set(directory.map(p=>p.type))]){
  const chip=button(translate(type),'control',()=>{mpType=type;renderDirectory()});chip.dataset.type=type;$('mpTypes').append(chip)
}
for(const status of new Set(directory.map(p=>p.status)))$('mpStatus').add(new Option(translate(status),status))
$('mpStatus').onchange=renderDirectory
$('mpClear').onclick=()=>{mpType='All';$('mpStatus').value='';renderDirectory();$('mpTypes').firstChild.focus()}
$('multiplayer').onclick=()=>switchTab('multiplayer')
function render(){
  $('directory').hidden=!multiplayer
  showServers(multiplayer)
  $('hero').hidden=document.querySelector('.layout').hidden=multiplayer
  $('multiplayer').setAttribute('aria-pressed',multiplayer)
  document.querySelector('.skip').href=multiplayer?'#directory':'#results'
  document.title=multiplayer?'Multiplayer · Vanta Mods':'Vanta Mods · GTA VI catalog'
  if(multiplayer){
    if(modal.open)modal.close()
    $('explore').setAttribute('aria-pressed',false)
    $('saved').setAttribute('aria-pressed',false)
    updatePins()
    renderDirectory()
    return
  }
  discovery()
  sortMode=$('order').value
  const previous=items
  const result=search.run({query:$('q').value,filters:selection,category,pins:saved?pins:null,order,rank:sortMode==='featured'})
  items=result.items
  for(const {b,v} of navButtons){
    const n=result.categories.get(v)||0
    b.lastChild.textContent=n
    b.setAttribute('aria-pressed',v===category)
    b.disabled=!!v&&!n&&v!==category
  }
  $('saved').setAttribute('aria-pressed',saved)
  $('explore').setAttribute('aria-pressed',!saved)
  $('heading').textContent=translate(category||(saved?'Saved projects':$('q').value.trim()?'Search results':'All projects'))
  $('count').textContent=items.length
  $('count').setAttribute('aria-label',items.length+tr(' projects',' projetos'))
  $('sorting').textContent=$('order').selectedOptions[0].text
  $('grid').setAttribute('aria-pressed',!compact)
  $('compact').setAttribute('aria-pressed',compact)
  $('choose').classList.toggle('selected',!!category)
  const active=$('active')
  active.replaceChildren()
  function chip(label,fn){
    const b=button(label,'chip',()=>{fn();sync();$('results').focus({preventScroll:true})})
    b.setAttribute('aria-label',tr('Remove ','Remover ')+label)
    b.append(icon('close'))
    active.append(b)
  }
  if(category)chip(translate(category),()=>category='')
  for(const [k,vs] of Object.entries(selection))for(const v of vs){
    chip(k==='kind'?filterLabel(k,v):fields[k]+' · '+filterLabel(k,v),()=>selection[k]=vs.filter(x=>x!==v))
  }
  const total=Object.values(selection).flat().length
  $('badge').hidden=!total
  $('badge').textContent=total
  active.hidden=!active.childElementCount&&!$('q').value
  if(!active.hidden)active.append(button(translate('Clear all'),'clear',()=>{reset();$('q').focus()}))
  const list=$('list')
  list.classList.toggle('compact',compact)
  if(!items.length||items.length!==previous.length||items.some((m,i)=>previous[i]!==m)){
    mountPage(0)
  }
  if(!items.length){
    const onlySaved=saved&&!pins.size
    const empty=el('div','empty')
    empty.append(icon(onlySaved?'bookmark':'search'),el('h3','',onlySaved?translate('No saved projects yet'):translate('No matching projects')),
      el('p','',onlySaved?translate('Use the bookmark on a project to save it in this browser.'):translate('Try a shorter search or remove a filter.')),
      button(onlySaved?translate('Explore projects'):translate('Clear search and filters'),'primary',()=>onlySaved?switchTab(false):reset()))
    list.append(empty)
  }
  updatePins()
}
// Preview changes without mutating the applied filters until the user accepts.
options.kind.sort((a,b)=>(a==='Mod'?-1:b==='Mod'?1:0))
const groups=[]
function buildFilters(){
  for(const [key,title] of Object.entries(fields)){
    const group=el('details')
    const summary=el('summary','',title)
    const picked=el('span')
    group.dataset.key=key
    summary.append(picked,icon('down'))
    group.append(summary)
    const checks=options[key].map(value=>{
      const label=el('label')
      const box=el('input')
      box.type='checkbox'
      box.name=key
      box.value=value
      const number=el('small')
      label.append(box,el('span','',filterLabel(key,value)),number)
      group.append(label)
      box.onchange=()=>{
        const current=draft[key]||[]
        draft[key]=box.checked?[...current,value]:current.filter(x=>x!==value)
        preview()
      }
      return {box,number,value}
    })
    $('groups').append(group)
    groups.push({key,group,picked,checks})
  }
}
function preview(){
  const result=search.run({query:$('q').value,filters:draft,category,pins:saved?pins:null,facets:true})
  for(const {key,picked,checks} of groups){
    const counts=result.counts[key]
    picked.textContent=draft[key]?.length||''
    for(const {box,number,value} of checks){
      const count=counts.get(value)||0
      number.textContent=count
      box.checked=!!draft[key]?.includes(value)
      box.disabled=!box.checked&&!count
    }
  }
  const n=result.items.length
  $('apply').disabled=n===0&&Object.values(draft).flat().length>0
  $('apply').textContent=n?tr('Show ','Mostrar ')+n+(n===1?tr(' project',' projeto'):tr(' projects',' projetos')):$('apply').disabled?translate('No matches'):translate('Apply filters')
}
$('toggle').onclick=()=>{
  if(!groups.length)buildFilters()
  draft=structuredClone(selection)
  for(const {group,key} of groups)group.open=key==='kind'||key==='mode'||!!draft[key]?.length
  preview()
  $('filters').showModal()
  $('groups').scrollTop=0
}
$('reset').onclick=()=>{draft={};preview()}
$('apply').onclick=()=>{selection=draft;$('filters').close();sync()}
$('choose').onclick=()=>$('categories').showModal()
$('q').oninput=sync
$('order').onchange=sync
$('saved').onclick=()=>switchTab(true)
$('explore').onclick=()=>switchTab(false)
for(const id of ['grid','compact'])$(id).onclick=()=>{
  compact=id==='compact'
  remember('layout',compact?'list':'grid')
  render()
}
const modal=$('detail')
let current=null
function openProject(m){
  current=m
  const i=items.indexOf(m)
  $('prev').disabled=i<=0
  $('next').disabled=i<0||i===items.length-1
  $('position').textContent=i<0?'':(i+1)+' / '+items.length
  document.title=m.name+' · Vanta Mods'
  const root=$('project'),body=el('div','body')
  const banner=artwork(m,true)
  banner.append(bookmark(m))
  const title=el('h2','',m.name)
  title.id='title'
  const byline=el('div','credits',tr('by ','por '))
  for(const a of m.authors)byline.append(link(a.name,a.url))
  const video=m.url.startsWith('https://www.youtube.com/watch?v=')
  const pub=link(video?tr('Watch demo ↗','Ver demonstração ↗'):translate('View project ↗'),m.url,'primary')
  const heading=el('div','projectHeading'),main=el('div')
  main.append(el('span','category',translate(m.category)),title,byline)
  heading.append(main,pub)
  const notice=el('span','sr')
  notice.id='pinNotice'
  notice.setAttribute('role','status')
  body.append(heading,notice,el('p','description',m.description))
  const facts=el('dl'),v=m.history[0]
  const data={'Type':m.kind,'Stage':m.stage,'Added to Vanta':format(m.added),'Version':v?v.version.replace(/^v?/i,'v'):null,'Version released':v?.date&&format(v.date),
    'Target build':m.compatible_builds.join(', '),'Play mode':m.mode,'Language':m.language.join(', '),
    'Framework':m.framework.join(' / '),'Source code':m.source,'License':display(m.license),
    'Dependencies':m.dependencies?.join(', '),'Evidence':m.verification}
  for(const [key,value] of Object.entries(data)){
    if(!value||value==='unknown')continue
    const pair=el('div')
    pair.append(el('dt','',translate(key)),el('dd','',value))
    facts.append(pair)
  }
  const note=el('aside','note')
  note.append(el('strong','',tr('Sources checked · ','Fontes verificadas · ')+format(m.verified_at)),el('p','',translate('Builds reflect author reports. Vanta has not tested this project in game.')))
  body.append(facts,note,el('h3','',translate('Sources')))
  const sources=el('div','sources')
  for(const url of m.sources){
    const label=url.includes('/LICENSE')?'License':url.includes('/releases')?'Release notes':url.endsWith('CHANGELOG.md')?'Changelog':new URL(url).hostname
    const source=video?tr('Demo ','Demonstração ')+(m.sources.indexOf(url)+1):label
    sources.append(link(source+' ↗',url))
  }
  if(previews[m.id])sources.append(link(translate('Original preview'),previews[m.id]))
  sources.append(link(tr('Permanent page','Página permanente'),'project/'+m.id+'/'+(location.protocol==='file:'?'index.html':'')))
  body.append(sources)
  if(m.related_mods.length){
    const related=el('div','sources')
    for(const id of m.related_mods)related.append(link(byId.get(id).name,'#'+id,'related'))
    body.append(el('h3','',translate('Related projects')),related)
  }
  root.replaceChildren(banner,body)
  updatePins()
  if(!modal.open)modal.showModal()
  else if(!modal.contains(document.activeElement))$('back').focus()
  root.scrollTop=0
}
let opener=null
function route(){
  if(multiplayer)return
  const m=byId.get(location.hash.slice(1))
  if(m){openProject(m);return}
  if(modal.open)modal.close()
  document.title='Vanta Mods · GTA VI catalog'
  if(current){
    const old=current
    current=null
    if(saved)render()
    const index=items.indexOf(byId.get(opener||old.id))
    reveal(index)
    const target=$((opener||old.id)+'-row')||$('results')
    opener=null
    target.focus({preventScroll:true})
    const rect=target.getBoundingClientRect()
    if(rect.bottom<0||rect.top>innerHeight)target.scrollIntoView({block:'center'})
  }
}
function close(dialog){
  if(dialog!==modal){dialog.close();return}
  if(history.state?.fromCatalog)history.back()
  else{
    const u=new URL(location.href)
    u.hash=''
    history.replaceState(null,'',u)
    route()
  }
}
function navigate(id){
  if(!modal.open)opener=id
  const method=modal.open?'replaceState':'pushState'
  history[method](modal.open?history.state:{fromCatalog:true},'','#'+id)
  route()
}
document.addEventListener('click',event=>{
  const a=event.target.closest('a[data-project],a[href^="#"]')
  const id=a?.dataset.project||a?.hash.slice(1)
  if(!a||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!byId.has(id))return
  event.preventDefault()
  navigate(id)
})
for(const d of document.querySelectorAll('dialog')){
  d.oncancel=e=>{e.preventDefault();close(d)}
  d.onclick=e=>{if(e.target===d||e.target.closest('[data-close]'))close(d)}
}
$('prev').onclick=()=>navigate(items[items.indexOf(current)-1].id)
$('next').onclick=()=>navigate(items[items.indexOf(current)+1].id)
document.addEventListener('keydown',e=>{
  if(sheet.open||multiplayer||e.ctrlKey||e.metaKey||e.altKey)return
  if(modal.open){
    if(e.key==='ArrowLeft')$('prev').click()
    if(e.key==='ArrowRight')$('next').click()
  }else if(e.key==='/'&&!document.querySelector('dialog[open]')&&e.target!==$('q')){
    e.preventDefault()
    $('q').focus()
  }
})
window.addEventListener('popstate',()=>{restore();render();route()})
window.addEventListener('hashchange',()=>{if(location.hash.slice(1)!==current?.id)route()})
restore()
render()
document.body.classList.remove('boot')
route()
