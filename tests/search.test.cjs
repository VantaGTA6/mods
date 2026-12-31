const {test}=require('node:test')
const assert=require('node:assert/strict')
const {create,normalize}=require('../docs/search.js')
const all=require('../tools/build.cjs').loadCatalog()
const keys=['kind','mode','framework','stage','source','compatible_builds','language','license','verification']
const search=create(all,keys)
const values=(m,k)=>[m[k]].flat()
const ids=items=>items.map(m=>m.id)

test('exact, prefix, partial, author, tag, category, framework and description order',()=>{
  const rows=[{name:'Blade'},{name:'Blade X'},{name:'New Blade'},{authors:[{name:'Bláde'}]},
    {tags:['blade']},{category:'blade'},{framework:['blade']},{description:'blade'}]
    .map((r,i)=>({...all[0],id:String(i),...r})).reverse()
  const instance=create(rows,keys)
  const order=(a,b)=>b.id-a.id
  const query=' BLÁDE '
  assert.deepEqual(ids(instance.run({query,order}).items),ids(rows).reverse())
  assert.deepEqual(ids(instance.run({query,order,rank:false}).items),ids(rows))
})

test('project and multi-field matches, aliases and bounded typo correction',()=>{
  for (const query of ['vanta-explorer','VANTA explorer','vanta exlporer','vanta exprlorer',
    'Vânta explorr','vanta explarer','VantaGTA6 C# Blender GPL-3.0 1.0.2.1'])
    assert.equal(search.run({query}).items[0]?.id,'vanta-explorer',query)
  assert.equal(search.run({query:'vinco'}).items[0].name,'VINCØ')
  assert.deepEqual(search.run({query:'empty-test-999999'}).items,[])
  for (const pair of ['vehicle veículo carro','weapon arma','map mapa','graphics gráficos','multiplayer multijogador','tool ferramenta']){
    const [word,...rest]=pair.split(' ')
    const row={...all[0],name:word}
    const exact={...all[0],name:rest[0]}
    const local=create([row,exact],keys)
    for (const query of rest) assert.ok(local.run({query}).items.includes(row))
    assert.equal(local.run({query:rest[0]}).items[0],exact)
  }
  const rows=[{...all[0],name:'Explorer'},{...all[0],name:'Explozer'}]
  assert.deepEqual(create(rows,keys).run({query:'explorer'}).items,[rows[0]])
})

// Reference uses the previous independent pass per filter, including OR within a group.
function reference(rows,filters,category,pins,keywords,query=''){
  const matches=(ignore,cat)=>{
    const fields=Object.keys(filters).filter(k=>k!==ignore && filters[k].length)
    const terms=normalize(query).trim().split(/\s+/)
    return rows.filter(m=>(!pins||pins.has(m.id))&&(!cat||m.category===cat)&&
      (!keywords||terms.every(t=>keywords.get(m).includes(t)))&&
      fields.every(k=>filters[k].some(v=>values(m,k).includes(v))))
  }
  const counts={}
  for (const k of keys){
    const map=counts[k]=new Map()
    for (const m of matches(k,category)) for (const v of values(m,k)) map.set(v,(map.get(v)||0)+1)
  }
  return {items:matches('',category),counts}
}

test('counts exclude the current facet and remain correct after pin and category changes',()=>{
  const pins=new Set(ids(all.filter((_,i)=>i%3)))
  for (const query of ['','vise']){
    const rows=search.run({query}).items
    for (const category of ['','Zombies & Survival']) for (const filters of [
      {},{kind:['Mod','Tool']},{license:['MIT'],framework:['ViceHook','VISE']},
      {language:['Luau','C++'],kind:['Mod'],stage:['Released'],mode:[]}
    ]){
      const actual=search.run({query,category,filters,pins,facets:true})
      const expected=reference(rows,filters,category,pins)
      assert.deepEqual(actual.items,expected.items)
      assert.deepEqual(actual.counts,expected.counts)
      const base=reference(rows,filters,'',pins).items
      assert.equal(actual.categories.get(''),base.length)
      for (const c of new Set(all.map(m=>m.category))) assert.equal(actual.categories.get(c)||0,base.filter(m=>m.category===c).length)
    }
    pins.clear()
    assert.deepEqual(search.run({query,pins}).items,[])
    for (const m of all) pins.add(m.id)
  }
})

if(process.argv.includes('--bench')){
  const stats=fn=>{
    const times=[]
    for(let i=0;i<35;i++){
      const start=performance.now()
      fn(i)
      if(i>=5) times.push(performance.now()-start)
    }
    times.sort((a,b)=>a-b)
    return [times[14],times[28]].map(t=>+t.toFixed(2))
  }
  const filters={framework:['VISE','ViceHook'],kind:['Mod'],license:['MIT']}
  for (const n of [all.length,1000,2000,5000,10000]){
    const rows=n===all.length?all:Array.from({length:n},(_,i)=>({...all[i%all.length],id:'fixture-'+i}))
    const setup=()=>new Map(rows.map(m=>[m,normalize([m.name,m.id,m.authors.map(a=>a.name).join(', '),m.description,m.tags,m.category,m.framework,m.language,m.kind,m.license].join(' ').replaceAll(',',' '))]))
    const keywords=setup()
    const engine=create(rows,keys)
    const query='Vanta Explorer'
    const lookup=()=>engine.run({query})
    assert.ok(lookup().items.length)
    const terms=['Vanta Explorer','vice','vanta exlporer','empty-test-999999','vanta','vise','c++','lua','veículo','mapa','grafico','weapon']
    const baseline=q=>{const tokens=normalize(q).split(' ');return rows.filter(m=>tokens.every(t=>keywords.get(m).includes(t)))}
    const report={
      n,oldSetup:stats(setup),coldFirst:stats(()=>create(rows,keys).run({query})),
      oldQuery:stats(i=>baseline(terms[i%terms.length])),
      newQuery:stats(i=>engine.run({query:terms[i%terms.length]})),
      repeated:stats(lookup),
      oldFacets:stats(()=>reference(rows,filters,'',null,keywords)),
      newFacets:stats(()=>engine.run({filters,facets:true}))
    }
    assert.deepEqual(engine.run({filters,facets:true}).counts,reference(rows,filters,'',null,keywords).counts)
    console.log(JSON.stringify(report))
  }
}
