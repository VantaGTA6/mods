// Original, decorative category illustrations. No game captures or remote assets.
const art = (() => {
  const palettes = [
    ['#10203b','#16828b','#99ffde','#081b27'],
    ['#342065','#b75697','#ffd1a1','#1a1236'],
    ['#111943','#444eae','#ff829e','#0a0e2b'],
    ['#25124d','#7e40bd','#ff91ec','#190b32'],
    ['#132d43','#2e798a','#ffc075','#0b1e29'],
    ['#32244a','#c15f67','#ffce78','#210f2d'],
    ['#101538','#2858a2','#83ecff','#081329']
  ]
  const themes = {
    'Zombies & Survival':[0,'city'], 'Roleplay & Life':[1,'villa'],
    'Police & Emergency':[2,'cruiser'], 'Vehicles':[5,'cruiser'],
    'Maps & Interiors':[6,'villa'], 'Music & Radio':[3,'radio'],
    'Graphics & Environment':[5,'city'], 'Gameplay':[6,'time'],
    'Trainers & Menus':[3,'menu'], 'SDKs & Libraries':[0,'code'],
    'Tools & Utilities':[6,'code'], 'Animations':[1,'menu'],
    'Superpowers':[5,'bolt'], 'Multiplayer':[2,'city'], 'Characters & Clothing':[3,'city']
  }
  function cover(m){
    const seed = [...m.id].reduce((n,c)=>n*31+c.charCodeAt(0)>>>0,0)
    let state=seed
    function random(n){
      state=(Math.imul(state,1664525)+1013904223)>>>0
      return Math.floor(state/4294967296*n)
    }
    let [palette,theme]=themes[m.category]||[6,'city']
    if(m.id==='immersive-camping'){theme='camp';palette=4}
    if(m.id==='tenet-vi')palette=5
    if(m.id==='vise-skate'){theme='skate';palette=0}
    if(['enrage-vi','deep-pockets','hl2-mashup'].includes(m.id))theme='city'
    if(['leonida-infectada','leonida-outbreak','leonida-undead'].includes(m.id))palette=5
    if(['vice-living','leonida-account','vicenet'].includes(m.id))palette=6
    const [night,dusk,light,ink]=palettes[palette]
    const fill=(d,f=ink)=>'<path fill="'+f+'" d="'+d+'"/>'
    const line=(d,c=light,w=1)=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" d="'+d+'"/>'
    const circle=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
    const group=(t,body)=>'<g transform="'+t+'">'+body+'</g>'
    const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
    const palm=(x,y,s)=>group('translate('+x+' '+y+') scale('+s+' '+Math.abs(s)+')',
      fill('M-5 0Q-16-77 8-130Q-8-65 5 0Z')+
      many(9,i=>group('translate(8 -125) rotate('+(i*31-122)+') scale('+(0.6+random(50)/100)+')',
        fill('M0 0Q25-34 64 1Q48-7 41-6L37-13L38-6L29-5L24-11L26-5Q14-8 0 0'))))
    const x=theme==='city'?239:105+random(70)
    const suffix=m.id+'-'+(++serial)
    const grad=(id,a,b)=>'<linearGradient id="'+id+suffix+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'
    const ref=id=>'url(#'+id+suffix+')'
    let scene='<defs>'+grad('s',night,dusk)+grad('g',dusk,light)+grad('w',dusk,ink)+'</defs>'+
      fill('M0 0H400V160H0Z',ref('s'))+
      many(57,()=>circle(random(400),random(80),random(3)*.36,'#ffffff80'))+
      circle(x,83,64,light+'16')+circle(x,83,52,light+'1c')+circle(x,83,43,light)+
      many(7,i=>line('M'+(x-45)+' '+(77+i*6)+'h90',dusk,1+i*.45))+
      many(18,()=>line('M'+random(400)+' '+(30+random(64))+'h'+(10+random(64)),light+'33',1+random(2)))
    if(theme!=='camp'){
      for(let i=0;i<2;i++){
        let a=-5
        scene+='<g opacity="'+(.46+i*.34)+'">'
        while(a<400){
          const w=9+random(20), y=106-random(21+(Math.abs(x-a)>50?36:0))+i*12
          scene+=fill('M'+a+' 127V'+y+'h3v-4h'+(w-6)+'v4h3V127Z',i?ink:night)
          if(random(4)===1)scene+=line('M'+(a+6)+' '+y+'v-14',ink)
          for(let h=y+5;h<115;h+=6)scene+=line('M'+(a+2+random(w-6))+' '+h+'h3',light+'a0',1.6)
          a+=w+random(4)
        }
        scene+='</g>'
      }
    }else{
      scene+=many(42,i=>group('translate('+i*10+' 130) scale('+(0.55+random(100)/100)+')',fill('M0-60l-8 23h3l-8 17h5L-17 0h34L8-20h5L5-37h3Z',night)))
    }
    scene+=fill('M0 116H400V160H0Z',ref('w'))+many(52,()=>line('M'+random(395)+' '+(117+random(42))+'h'+random(36),light+'50',1))
    if(theme==='city'){
      scene+=fill('M0 113H151L128 160H0ZM266 115H400V160H327Z')+
        fill('M128 160L184 112H247L329 160Z',night)+
        line('M212 119l-1 6m-2 6-4 20M177 118l-39 41m110-41 66 41',light+'88',2)
      scene+=palm(23,148,1.04)+palm(61,139,.63)+palm(370,151,-.91)+palm(327,134,-.52)
      if(m.category==='Zombies & Survival'){
        scene+=group('translate(103 70) rotate(-13)',fill('M-3 0H3V88H-3Z M0-25L25 0 0 25-25 0Z')+
          line('M0-21L21 0 0 21-21 0Z',light,1.4)+fill('M-3-12H3L2 4H-2Z',light)+circle(0,10,2.5,light))
        const walker=circle(1,-37,4.5,ink)+fill('M-7-31L4-34 9-21 20-18 20-15 6-17 4-22 6-13 4-11 9 0H5L0-11-3 0H-7L-5-17-7-24-10-12-13-13Z')
        scene+=group('translate(183 139) rotate(6)',walker)+group('translate(240 124) scale(-.55 .55)',walker)+group('translate(257 129) scale(.67)',walker)
        scene+=line('M284 119l56-5m-56 13 56-5',light,4)+line('M290 111v26m42-28v33',ink,4)
      }
      scene+=many(5,i=>line('M'+(155+i*10)+' '+(30+random(15))+'q4-2 7 2q3-4 7-3',ink,1.7))
    }
    if(theme==='villa'){
      scene+=fill('M54 126V73H177V38H326V126Z')+fill('M66 85H171V116H66ZM189 52H305V79H189ZM195 96H292V119H195Z',ref('g'))+
        fill('M184 50V84H315V50H305V80H282V50H278V80H252V50H248V80H221V50H217V80H191V50ZM84 82h5v38h-5ZM125 82h4v38h-4ZM222 93h5v30h-5ZM262 93h5v30h-5Z')+
        fill('M152 36H337V43H152ZM43 72H180V81H43ZM165 82H337V91H165Z',night)+
        line('M151 42h182M45 80h135M171 90h162M59 126h267',light,2.3)+
        fill('M0 123H400V160H0Z')+fill('M99 129H279L338 160H35Z',ref('w'))+
        many(17,()=>line('M'+(107+random(164))+' '+(132+random(26))+'h'+random(30),light+'85'))+
        palm(36,148,1)+palm(362,150,-1.17)+palm(321,132,-.58)
    }
    if(theme==='cruiser'){
      scene+=palm(44,127,.86)+palm(365,125,-.75)+fill('M0 132H400V160H0Z')+
      fill('M62 113L77 92 127 87 161 63 251 63 283 90 340 101 347 126 302 132H78L59 122Z')+
      fill('M138 88L165 68H196L198 88ZM204 68H249L273 90H207Z',ref('g'))+
      fill('M139 93H268L253 125H149Z',m.category==='Vehicles'?'#fac34e':'#dbdaed')+
      line('M131 91h156M78 96l45-4M298 97l41 7',light,2)+
      line('M319 110h20','#fffcc9',5)+line('M69 108h18','#ff4366',6)+
      [113,279].map(a=>circle(a,125,22,ink)+circle(a,125,14,dusk)+circle(a,125,11,night)+circle(a,125,5,light)).join('')
      if(m.category==='Police & Emergency'){
        scene+=fill('M181 62v-7h40v7Z M189 97l12 4v9l-12 9-11-9v-9Z',night)+
          line('M182 58h16','#ff4165',6)+line('M202 58h17','#53d9ff',6)+
          line('M30 58h171','#ff467a99',1.5)+line('M202 58h161','#50ddff99',1.5)+
          circle(190,58,24,'#ff335e30')+circle(211,58,24,'#00ccff30')
      }
    }
    if(theme==='camp')scene+=fill('M0 120H400V160H0Z')+fill('M86 136L144 55H228L280 136Z',dusk)+
      fill('M86 136L144 55 194 136Z',light)+fill('M111 136L144 76 172 136Z')+
      many(4,i=>circle(305,134,10+i*9,'#ffac4415'))+fill('M304 143Q286 139 301 119L305 124 310 109Q324 139 304 143','#ff9755')+
      line('M287 144l34-4m-32 0 30 5',light,3)
    if(theme==='radio')scene+=group('translate(200 84) rotate(-9)',
      fill('M-92-54H92V54H-92Z')+line('M-88-50H88V50H-88Z',light,2)+
      fill('M-80-40H80V21H-80Z',ref('g'))+line('M-68-30H68M-66-23H20',night,2)+
      fill('M-64-15H64V16H-64Z M-61 47L-54 28H54L61 47Z',night)+
      [-44,44].map(x=>circle(x,0,13,light)+circle(x,0,9,ink)+circle(x,0,4,dusk)).join('')+
      line('M-21 0H21',light,6)+line('M-21 0H5',dusk,4))
    if(['bolt','menu','code','time','skate'].includes(theme)){
      scene+=palm(37,142,1)+palm(366,151,-.8)
      const d={
        time:'M-2-29V1L21 15M-55-18L-35-6-23-27M-36-7A38 38 0 1 1-31 22',
        bolt:'M10-42L-24 6H0L-9 41 26-6H2Z',code:'M-20-19L-39 0-20 19M20-19L39 0 20 19M8-30L-8 30',
        menu:'M-34-20H34M-34 0H34M-34 20H34M-18-28V-12M16-8V8M-9 12V28',
        skate:'M-47-19Q-42-8-32-8H34Q44-8 48-19M-25-5v10m47-10v10M-31 10a6 6 0 1 0 12 0a6 6 0 1 0-12 0M16 10a6 6 0 1 0 12 0a6 6 0 1 0-12 0'
      }[theme]
      scene+=group('translate(200 80) rotate('+(theme==='skate'?-24:0)+')',circle(0,0,64,ink+'cd')+circle(0,0,58,ink)+line(d,dusk,10)+line(d,light,5))
    }
    return '<svg viewBox="0 0 400 160" aria-hidden="true" preserveAspectRatio="xMidYMid slice">'+scene+'</svg>'
  }
  let serial=0
  return cover
})()
