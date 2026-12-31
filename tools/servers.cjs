// A same-origin fallback for browsers that cannot read the public feed.
const {cleanFeed,serverFeed}=require('../docs/servers.js')
const fs=require('node:fs')
async function snapshot(){
  const r=await fetch(serverFeed,{signal:AbortSignal.timeout(15000),headers:{Origin:'https://vantagta6.github.io'}})
  if(!r.ok)throw Error('HTTP '+r.status)
  const data=cleanFeed(await r.json())
  fs.writeFileSync(process.argv.includes('--pages')?'_site/servers.json':'docs/servers.json',JSON.stringify(data))
  console.log(data.servers.length,'servers, allowed origin:',r.headers.get('access-control-allow-origin'))
}
snapshot().catch(e=>console.warn('No fallback snapshot:',e.message))
