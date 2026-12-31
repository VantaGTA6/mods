'use strict'
// Offline builds verify the reviewed, tracked artifacts. Explicit refresh uses
// ImageMagick. No build ever mirrors third-party content automatically.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const {createHash} = require('node:crypto')
const root = path.join(__dirname, '..', 'docs')
const dir = path.join(root, 'media')
const hash = data => createHash('sha256').update(data).digest('hex')
const read = name => fs.readFileSync(path.join(root, name))
const manifest = path.join(dir,'manifest.json')
const sources = [
  {id:'brand', file:'vanta.png', widths:[32,64,96], rights:'Vanta-owned brand mark'}
  // Only add cleared local PNG originals with file-specific rights evidence.
]
function validateSources(catalogFile,previewFile){
  const parse = file => JSON.parse(read(file).toString().replace(/^[^=]*=\s*/, '').trim().replace(/;$/, ''))
  const catalog = new Map(parse(catalogFile).map(m=>[m.id,m.url]))
  const previews = parse(previewFile)
  const keys = read(previewFile).toString().match(/"[^"]+"\s*:/g)
  if(keys?.length !== Object.keys(previews).length)throw Error('Duplicate or malformed preview key')
  for (const [id,src] of Object.entries(previews)){
    const u = new URL(src)
    const [,org,repo,revision,file] = u.pathname.split('/')
    if (!file || !src.startsWith('https://raw.githubusercontent.com/') || !/^([a-f0-9]{40}|[a-f0-9]{64})$/.test(revision) || u.origin !== 'https://raw.githubusercontent.com' ||
        u.username || u.password || !catalog.get(id) ||
        catalog.get(id).toLowerCase().split('/tree/')[0] !== ('https://github.com/'+org+'/'+repo).toLowerCase())
      throw Error('Unpinned or mismatched preview for '+id)
  }
  return Object.keys(previews).length
}
function processMedia(refresh=false){
  const saved = refresh ? {} : JSON.parse(fs.readFileSync(manifest))
  const entries = {}
  for(const source of sources){
    const {id,file,widths,rights} = source
    const bytes = read(file)
    if(!rights || bytes.toString('ascii',1,4)!=='PNG') throw Error('Check source '+file)
    const w = bytes.readUInt32BE(16), h = bytes.readUInt32BE(20)
    const result = entries[id] = {file,rights,sha256:hash(bytes),width:w,height:h,outputs:[]}
    for(const width of widths.filter(x=>x<=w)){
      const target = id+'-'+width+'.webp'
      if(refresh){
        const converted = execFileSync(process.env.MAGICK_BIN || 'magick',
          ['png:-','-resize',String(width)+'x','-strip','-quality','88','webp:-'],
          {input:bytes,maxBuffer:16*1024*1024})
        if(converted.length>=bytes.length)throw Error('No savings '+target)
        fs.writeFileSync(path.join(dir,target),converted)
      }
      const variant = read('media/'+target)
      if(variant.toString('ascii',0,4)!=='RIFF' || variant.toString('ascii',8,12)!=='WEBP' ||
         variant.readUInt32LE(4)+8!==variant.length)throw Error(target)
      if(variant.toString('ascii',12,16)==='VP8X' &&
         (variant.readUIntLE(24,3)+1!==width || variant.readUIntLE(27,3)+1!==Math.round(width*h/w)))
        throw Error('Invalid dimensions '+target)
      result.outputs.push({target,width,height:Math.round(width*h/w),bytes:variant.length,sha256:hash(variant)})
    }
  }
  if(refresh)fs.writeFileSync(manifest, JSON.stringify(entries,null,2)+'\n')
  else if(JSON.stringify(saved)!==JSON.stringify(entries))throw Error('Unexpected media change. Review and refresh approved variants.')
  return entries
}
if(require.main===module){
  const count = validateSources('data.js','previews.js')
  const entries = processMedia(process.argv.includes('--refresh'))
  console.log(count+' pinned previews, '+Object.keys(entries).length+' optimized local sources')
}
module.exports={validateSources,processMedia}
