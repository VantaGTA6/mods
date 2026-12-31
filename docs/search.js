'use strict'
// The index belongs to one immutable catalog. A refresh creates a new instance.
;(() => {
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('ø','o')
  const aliases = new Map()
  for (const group of [
    'vehicle vehicles car cars veiculo veiculos carro carros',
    'weapon weapons gun guns arma armas',
    'map maps mapa mapas',
    'graphics graficos grafico',
    'multiplayer multijogador',
    'tool tools ferramenta ferramentas'
  ]) {
    const words = group.split(' ')
    for (const word of words) aliases.set(word,new RegExp('\\b(?:'+words.join('|')+')\\b'))
  }

  // One insertion, deletion, substitution or adjacent transposition.
  function close(a,b){
    if (a.length > b.length) return close(b,a)
    if (b.length-a.length > 1) return false
    let i=0
    while (i<a.length && a[i]===b[i]) i++
    if (a.length<b.length) return a.slice(i)===b.slice(i+1)
    return a.slice(i+1)===b.slice(i+1) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2))
  }

  function index(m){
    const fields=[m.name,m.id,m.authors.map(a=>a.name),m.tags,m.category,m.framework,
      [m.kind,m.language,m.license,m.mode,m.compatible_builds,m.stage,m.source,m.verification],m.description]
    // One substring check can discard a record before looking at individual fields.
    const text=normalize(fields.join('\n').replaceAll(',',' '))
    return {text, name:normalize(m.name)}
  }

  function score(record,query,terms,fuzzy){
    const {name,text}=record
    if (name===query) return 0
    if (name.startsWith(query)) return 1
    if (name.includes(query)) return 2
    let tier=3
    for (const term of terms){
      const at=text.indexOf(term)
      if (at<0){
        if (aliases.get(term)?.test(text)) tier=Math.max(tier,11)
        else if (fuzzy && /^[a-z]{5,40}$/.test(term) && name.split(/[^a-z]+/).some(w=>close(term,w))) tier=12
        else return -1
      } else if (tier<11){
        // Rank multi-field matches by the weakest field required.
        let level=3
        for (let i=text.indexOf('\n');i>=0 && i<at;i=text.indexOf('\n',i+1)) level++
        tier=Math.max(tier,level)
      }
    }
    return tier
  }

  function create(all,keys){
    let records
    const cache=new Map()
    function lookup(query){
      if (!query) return [all]
      if (cache.has(query)) return cache.get(query)
      records ??= all.map(index)
      const terms=[...new Set(query.split(' '))]
      const buckets=[]
      // Only suggest spelling corrections when literal and bilingual searches both miss.
      for (const fuzzy of [false,true]){
        for (let i=0;i<all.length;i++){
          const level=score(records[i],query,terms,fuzzy)
          if (level>=0) (buckets[level]??=[]).push(all[i])
        }
        if (buckets.length || !terms.some(t=>/^[a-z]{5,40}$/.test(t))) break
      }
      if (query.length<=512){
        if (cache.size===8) cache.delete(cache.keys().next().value)
        cache.set(query,buckets)
      }
      return buckets
    }

    const add=(map,value)=>map.set(value,(map.get(value)||0)+1)
    function count(map,value){
      if (Array.isArray(value)) for (const v of value) add(map,v)
      else add(map,value)
    }
    function run({query='',filters={},category='',pins=null,facets=false,order,rank=true}={}){
      const buckets=lookup(normalize(query).trim().replace(/\s+/g,' '))
      const selected=keys.filter(k=>filters[k]?.length).map(k=>[k,new Set(filters[k])])
      const items=[], categories=new Map([['',0]])
      const counts=facets?Object.fromEntries(keys.map(k=>[k,new Map()])):null
      for (const bucket of buckets){
        if (!bucket) continue
        const batch=order && rank && buckets.length>1?[]:items
        rows: for (const m of bucket){
          if (pins && !pins.has(m.id)) continue
          let missed=null
          for (const [key,allowed] of selected){
            const value=m[key]
            if (Array.isArray(value)?value.some(v=>allowed.has(v)):allowed.has(value)) continue
            // A row failing one filter may still contribute to that group's counts.
            if (!facets || missed) continue rows
            missed=key
          }
          if (!missed){
            add(categories,m.category)
            add(categories,'')
          }
          if (category && m.category!==category) continue
          if (missed) count(counts[missed],m[missed])
          else {
            batch.push(m)
            if (facets) for (const k of keys) count(counts[k],m[k])
          }
        }
        if (batch!==items) for (const m of batch.sort(order)) items.push(m)
      }
      if (order && (!rank || buckets.length<=1)) items.sort(order)
      return {items,categories,counts}
    }
    return {run}
  }
  const api={create,normalize}
  if (typeof module==='object' && module.exports) module.exports=api
  else window.VantaSearch=api
})()
