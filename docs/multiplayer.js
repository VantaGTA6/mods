// Independent of the mod index. Recheck upstream before changing the status or date.
// Active = recent project activity, never a claim that a server is online.
// Experimental = alpha or stated testing limitations, Announced = intent only,
// Unconfirmed = documented scope without a confirmed current release.
window.multiplayer = [
  {
    name:'VI:MP', type:'Multiplayer', status:'Experimental', format:'Dedicated servers',
    summary:'Host custom game modes with Lua resources and a server configuration familiar to FiveM developers.',
    evidence:'The authors describe the platform as early and experimental. Release v0.3.9 was published on Dec 24.',
    url:'https://github.com/VI-MP/VI-MP', source:'https://github.com/VI-MP/VI-MP/releases/tag/v0.3.9',
    checked:'2026-12-28'
  },
  {
    name:'six.mp', type:'Roleplay', status:'Active', format:'Platform',
    summary:'Team SIX is developing shared cities with dedicated servers and custom game modes.',
    evidence:'The Dec 28 development update covers map pickups and shared ammunition. Public access is unconfirmed.',
    url:'https://github.com/sixmp-dev/gta6-multiplayer', source:'https://github.com/sixmp-dev/gta6-multiplayer/blob/HEAD/news/2026-12-28-patch-2026-12-28.md',
    checked:'2026-12-28'
  },
  {
    name:'XEL', type:'Roleplay', status:'Experimental', format:'Server framework',
    summary:'Build characters, jobs, inventories and vehicle systems with a common Luau API.',
    evidence:'The team labels its framework experimental. Version 1.1.2 was released on Dec 22.',
    url:'https://github.com/xel-framework/xel', source:'https://github.com/xel-framework/xel/releases/tag/v1.1.2',
    checked:'2026-12-28'
  },
  {
    name:'TwinPort', type:'Multiplayer', status:'Active', format:'Local co-op',
    summary:'Play together on one machine with a shared view or split screen.',
    evidence:'The Dec 22 release is labeled stable for the core experience. Remote Play and side-by-side play remain experimental.',
    url:'https://github.com/tadikwa/twinport',source:'https://github.com/tadikwa/twinport/releases/tag/v1.0.0',
    checked:'2026-12-28'
  },
  {
    name:'PalmMP', type:'Roleplay', status:'Experimental', format:'RP sandbox',
    summary:'A Rust project combining Luau gameplay resources, a web interface and spatial voice for roleplay.',
    evidence:'The project page invites early alpha testers and resource authors.',
    url:'https://git.gtahub.st/lettuce/PalmMP',checked:'2026-12-28'
  },
  {
    name:'ViceLAN', type:'Multiplayer', status:'Unconfirmed', format:'Local network',
    summary:'One PC hosts a private session. Friends on the same network join with a lobby code.',
    evidence:'The README describes shared weather and time. Current release status has not been confirmed.',
    url:'https://github.com/CeDiBuG/ViceLan',checked:'2026-12-28'
  },
  {
    name:'One World', type:'Multiplayer', status:'Experimental', format:'Co-op',
    summary:'Two players take separate protagonist roles and share movement and time of day.',
    evidence:'The author reports a connection test, a crash and limited testing of shared vehicles.',
    url:'https://github.com/AwesomeClan/one-world',checked:'2026-12-28'
  },
  {
    name:'FasterMP', type:'Multiplayer', status:'Unconfirmed', format:'Platform',
    summary:'A server platform with guides for hosting sessions, joining by invitation and writing resources.',
    evidence:'The project documents its scripting API and hosting workflow. This review did not establish a release version.',
    url:'https://fastermp.app/docs',checked:'2026-12-28'
  }
]
