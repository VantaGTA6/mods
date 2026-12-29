// Original Vanta illustrations. Only assigned slugs are eligible, and upstream media takes priority.
window.vantaCover=(()=>{
  const night='#100927',pink='#ff59c6',blue='#53e4ff'
  const path=(d,fill=night,stroke='none',width=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  const line=(d,color=blue,width=3)=>path(d,'none',color,width)
  const circle=(x,y,r,c=night)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const group=(x,y,s,shape,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${shape}</g>`
  const palm=path('M-8 0Q8 -105 45 -165Q16 -100 4 0Z')+
    repeat(8,i=>group(43,-162,1,path('M0 0Q28 -45 83 -7Q53 -16 45 -8L43 -15L37 -6L30 -11L26 -5Z'),i*42-150))
  const skyline=(seed)=>repeat(29,i=>{
    const h=13+((i+seed)*73+i*i*31)%86
    return group(i*23,0,1,path('M0 234V'+(233-h)+'h6v-6h10v6h5V234Z','#36154d')+
      repeat(3,j=>line('M3 '+(242-h+j*6)+'h12',i%3?'#79408e':'#ff829b',1)))
  })
  const ring=(x,y,r,c,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`
  const wheel=circle(0,0,34)+ring(0,0,25,'#ab67ff',4)+repeat(7,i=>group(0,0,1,line('M0 0L4 21','#6553aa',3),i*360/7))+circle(0,0,6,blue)
  const car=path('M-209 10L-203 -27L-150 -37L-76 -81L30 -84L110 -42L187 -25L209 -1L201 23H-211Z','url(#paint)',pink,3)+
    path('M-124 -39L-69 -74H24L83 -41Z')+line('M-32 -76L-44 -39M-199 0H197',night,6)+line('M142 -21L190 -14L198 -6H157Z','#fffad1',5)+line('M-204 -22h43',pink,7)+group(-132,18,1,wheel)+group(127,18,1,wheel)
  const plane=path('M-188 29L-143 16L-178 -33L-147 -37L-82 2L-12 -11L-83 -123L-47 -125L63 -23L144 -34Q188 -35 210 -16L143 3L66 11L-23 119L-63 122L-17 19L-105 32L-148 70H-172L-145 33Z',night,pink)+line('M-137 18L151 -24L176 -20',blue)
  const house=path('M-169 80V-32H-89V-95H139V-20H175V80Z')+path('M-65 -80H115V-29H-65ZM-150 -11H150V54H-150Z','url(#sun)')+
    repeat(9,i=>line('M'+(i*36-140)+' -11v67',night,7))+line('M-104 -94H158M-193 -24H185',blue,5)+line('M-14 -80v52M71 -80v52',night,7)
  const deck=path('M-156 -30Q-183 -44 -155 -52L-93 -29H92L151 -53Q184 -53 163 -30L106 3H-99Z','url(#paint)',blue,4)+
    repeat(2,i=>group(i*181-90,20,.65,wheel))
  const radio=path('M-150 -80H150V87H-150Z',night,pink,4)+line('M-85 -80V-111H85V-80M-119 -80L-176 -175',blue,5)+
    repeat(2,i=>group(i*172-86,15,1,ring(0,0,48,'#8345a8',6)+ring(0,0,35,pink,2)+circle(0,0,17,'url(#sun)')))+
    repeat(35,i=>line('M'+(i*7-120)+' -57v'+(i%5?7:14),blue,3))+path('M-25 -12H25V25H-25Z','#463077')+line('M-16 7H15',pink,6)
  const planet=circle(0,0,94,'url(#sun)')+repeat(4,i=>line('M-80 '+(i*13+3)+'h160','#65226e',3))+
    path('M-85 -40C-290 -19 -99 92 160 19Q226 -14 89 -36Q172 -10 81 7Q-180 33 -85 -40Z',night,blue,3)
  const tent=path('M-168 62L-57 -97L90 -70L180 62Z','#602675',pink,4)+path('M-168 62L-57 -97L25 62Z','url(#sun)')+path('M-124 62L-62 -61L-16 62Z')+line('M-57 -97L-36 -122M-57 -97L-71 -122M87 -68L210 61',blue)
  const tower=path('M-14 0L-2 -119H2L14 0Z')+line('M-44 -113H44M-35 -113V-91H35V-113',pink)+circle(0,-131,8,'#fff6bb')
  const hand=path('M-50 79L-51 22L-96 -32L-95 -57L-77 -49L-54 -20L-45 -28L-64 -108L-54 -128L-40 -122L-21 -58L-19 -143L-5 -156L5 -149L7 -64L24 -132L42 -131L45 -116L31 -48L59 -93L73 -90L73 -70L45 11L24 38L32 79Z',night,'#f87dc5',3)
  const beacon=path('M-151 32L-133 -25L-106 -39H111L135 -25L151 32Z')+path('M-134 17L-118 -23H-9V17Z',pink)+path('M134 17L118 -23H9V17Z',blue)+line('M-117 -8H-36M33 -8H117','#fff',7)
  const scenes={
    'honest-races':[465,145,112,group(318,233,1.23,car,-5),'road'],
    'leonida-air':[171,149,117,group(341,157,1.16,plane,-13),'sky'],
    'homestead':[142,130,80,group(350,194,1.22,house)+group(30,285,1.5,palm),'pool'],
    'vise-skate':[442,171,115,group(310,169,1.28,deck,-26)+path('M0 267Q43 349 232 360H0ZM640 220Q591 339 370 360H640Z'),'sky'],
    'custom-radio':[492,103,70,group(313,195,1.13,radio,6),'road'],
    'invasion-extraterrestre':[98,188,40,group(334,139,1,planet,-17),'sky'],
    'camping-sleep':[385,144,101,group(10,310,1.7,palm)+group(323,222,1,tent)+group(551,302,1.27,palm),'pool'],
    'vi-mp':[333,162,80,line('M73 213L302 98L535 180L73 213L401 259L535 180')+[[73,213],[302,98],[535,180],[401,259]].map(([x,y])=>group(x,y,1,ring(0,0,19,pink,3)+circle(0,0,10,'#fff8e9'))).join(''),'pool'],
    'vanta-zombies':[314,146,126,group(318,215,1.2,hand,-11)+path('M0 290L205 258L460 285L640 248V360H0Z'),'sky'],
    'cops-control-overhaul':[118,170,95,group(466,268,1.4,tower)+group(279,208,1.45,beacon,-8),'road']
  }
  // Project subjects share a drawing vocabulary, with a stable layout per slug.
  const paint='url(#paint)',sun='url(#sun)'
  const shape=d=>path(d,night,pink,4)
  const panel=(x,y,w,h,r=10,c=night,s=pink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="4"/>`
  const bolt=path('M14 -113L-78 12H-8L-30 111L81 -29H14L47 -113Z',sun,blue,4)
  const star=path('M0 -95L21 -24L98 0L21 19L0 95L-21 19L-98 0L-21 -24Z',sun,blue,3)
  const person=circle(0,-43,40)+ring(0,-43,40,pink,4)+shape('M-76 75Q-74 8 0 8T76 75Z')
  const pad=shape('M-88 -64Q-123 -57 -140 57Q-130 104 -78 54L-54 27H54L93 69Q144 101 140 44L120 -39Q112 -71 76 -64Z')+
    line('M-99 -12h46M-76 -35v46',blue,11)+circle(92,-21,10,pink)+circle(67,0,10,blue)
  const screen=panel(-139,-86,278,172,16)+line('M-136 -52H137',pink)+repeat(3,i=>circle(i*17-119,-68,4,blue))
  const cam=panel(-128,-61,256,146,18)+shape('M-64 -62L-50 -87H49L61 -62Z')+ring(0,10,55,blue,8)+circle(0,10,41,paint)+circle(-12,-2,12,'white')+line('M77 -37h30',pink,9)
  const disc=circle(0,0,101)+ring(0,0,100,pink,4)+repeat(6,i=>ring(0,0,57+i*6,'#492970',2))+circle(0,0,44,sun)+circle(0,0,9)
  const music=line('M-45 42V-46L52 -69V31M-44 -20L53 -43',blue,12)+circle(-60,46,23,pink)+circle(37,37,23,pink)
  const phone=panel(-62,-110,124,220,20)+panel(-53,-85,106,166,7,paint,night)+line('M-14 -97H14M-17 95H17',blue,5)
  const bars=repeat(21,i=>{const h=9+Math.round(65*Math.abs(Math.cos(i*.54)*Math.sin(i*1.38)));return panel(13*i-134,-h,8,2*h,4,i%3?blue:pink,night)})
  const tire=group(-104,51,.94,wheel)+group(104,51,.94,wheel)
  const skull=shape('M-46 94V55Q-108 30 -84 -53Q-65 -100 0 -100T86 -53Q110 30 46 55V94Z')+path('M-69 -25L-13 -6Q-62 48 -69 -25ZM69 -25L13 -6Q62 48 69 -25ZM0 15L-13 38H13Z',pink)+line('M-23 59V98M0 59V98M23 59V98',blue,4)
  const building=group(0,8,.8,house)
  const icons={
    star,plane,
    car:group(0,20,.83,car),
    house:building,radio:group(0,25,.83,radio),planet:group(0,0,.9,planet,-16),
    beacon:group(0,0,1,beacon)+line('M-80 -58L-122 -104M0 -60V-118M80 -58L122 -104',blue,9),
    meter:circle(0,0,105)+ring(0,0,104,pink,4)+repeat(11,i=>group(0,0,1,line('M0 -91v18',i<8?blue:pink,7),i*24-120))+path('M-9 -7L71 -56L9 9Z',sun)+circle(0,0,14,pink)+line('M-28 56H28',blue,9),
    sliders:screen+repeat(3,i=>group(0,i*34-20,1,line('M-105 0H105',blue,5)+circle([41,-64,8][i],0,12,pink))),
    drop:shape('M0 -112C-35 -50 -88 -11 -74 38C-47 129 57 115 77 36Q91 0 0 -112Z')+line('M-48 9Q-58 50 -12 67',blue,9),
    camera:cam,film:panel(-118,-76,236,158,8)+repeat(9,i=>path('M'+(i*25-108)+' -66h15v15h-15ZM'+(i*25-108)+' 55h15v15h-15Z',blue))+path('M-25 -35L43 3L-25 41Z',sun),
    spark:star+group(-110,-55,.32,star)+group(115,43,.5,star),
    map:shape('M-130 -65L-44 -88L40 -57L129 -89V58L40 88L-44 61L-130 84Z')+line('M-44 -86V61M40 -57V88M-118 42L-64 -14L5 23L102 -34',blue,5)+path('M20 26Q-66 -72 20 -79Q107 -72 20 26Z',pink)+circle(20,-41,16),
    storm:shape('M-95 25Q-149 -46 -70 -54Q-19 -143 52 -74Q139 -83 110 22Z')+group(0,34,.73,bolt),
    vr:panel(-140,-57,280,114,40)+panel(-119,-35,238,70,27,paint,blue)+line('M-83 10L-52 -20M-54 12L-23 -20','white',6),
    crosshair:ring(0,0,85,pink,7)+repeat(4,i=>group(0,0,1,line('M0 -117V-49',blue,8),90*i))+circle(0,0,16,sun),
    shield:shape('M0 -109Q35 -85 90 -76Q99 41 0 107Q-99 41 -90 -76Q-35 -85 0 -109Z')+group(0,-9,.63,star),
    clock:circle(0,0,96)+ring(0,0,95,blue,6)+repeat(12,i=>group(0,0,1,line('M0 -85V-73',pink,5),i*30))+line('M-38 -37L0 0V-63','white',8),
    diamond:path('M-130 -28L-76 -86H76L130 -28L0 104Z',paint,blue,5)+line('M-130 -28H130M-75 -86L-50 -28L0 104L50 -28L76 -86M-50 -28L0 -86L50 -28',night,5),
    pad,duo:group(-65,-34,.71,pad,-12)+group(65,36,.71,pad,14),
    fish:shape('M-82 0Q9 -118 146 0Q9 118 -82 0L-142 57V-57Z')+circle(87,-10,9,blue)+line('M58 -38Q24 0 58 38M-40 -15L3 0L-40 15',pink,6),
    fist:shape('M-57 100L-98 -7L-75 -73L-28 -76L-17 -96H47L85 -61L78 22L42 100Z')+line('M-73 -56H11V-24L-35 -8M-25 -78V-53M12 -91V-52M48 -77V-34M-57 51L55 52',blue,6),
    skull,people:group(-62,-16,.93,person)+group(52,6,1.05,person),
    disk:panel(-95,-95,190,190)+panel(-61,-91,122,66,3,paint)+panel(-70,7,140,82,5,night,blue)+line('M-48 35H48M-48 58H23',pink,6),
    drone:repeat(4,i=>group(i%2?105:-105,i>1?55:-55,1,ring(0,0,35,blue,5)+line('M-26 7L26 -7',pink,5)))+line('M-97 -55L97 55M97 -55L-97 55',night,20)+group(0,0,.44,cam),
    horse:shape('M-64 105L-79 67Q-38 29 -35 -6L-87 32L-126 3L-62 -71L-72 -112L-28 -86L-4 -114L1 -81Q88 -79 108 90Z')+circle(-50,-48,6,blue)+line('M13 -55Q62 -24 65 62',pink,7),
    shoe:shape('M-143 26L-108 -67L-55 -35L-26 -58L63 7L136 30L144 65H-145Z')+line('M-136 44H134M-13 -39L-38 -15M8 -20L-18 4M29 -4L3 20',blue,7),
    phone:phone+repeat(9,i=>panel(i%3*32-43,Math.floor(i/3)*40-58,22,23,5,i%2?blue:night,night)),
    speech:panel(-125,-80,250,134,32)+path('M-77 49V103L-12 49',night,pink,4)+repeat(3,i=>circle(i*49-49,-12,12,blue)),
    paw:circle(0,37,55)+ring(0,37,55,pink,5)+repeat(4,i=>circle(i*55-82,i===1||i===2?-64:-25,23,blue)),
    torch:group(-20,12,1,shape('M-105 -23H31L70 -54H92V54H70L31 23H-105Z')+line('M101 -31L180 -61M101 31L180 61M101 0H183',blue,6),-24),
    blade:group(0,0,1,path('M-148 -11H106L151 6H-148Z',blue,night,4)+line('M-86 -35V35M-157 -4H-88',pink,11),-34),
    dancer:circle(0,-82,23)+line('M-109 -89L-59 -22L23 -42L97 -103M-9 -36L26 13L-34 36L-86 96M24 13L82 99',night,24)+line('M-92 -77L-59 -22L23 -42L89 -102',blue,4),
    bench:panel(-135,-54,270,57)+panel(-144,18,288,22)+line('M-113 43V93M113 43V93M-98 -1V21M98 -1V21',blue,11),
    golf:line('M-13 -103V80',night,8)+path('M-12 -102L108 -65L-12 -30Z',pink)+ring(-12,80,27,blue,4)+circle(-86,69,15,'white'),
    coin:circle(0,0,100,sun)+ring(0,0,87,night,8)+line('M35 -42H-20Q-70 -17 -9 0Q65 12 26 46H-43M0 -68V67',night,12),
    truck:panel(-165,-78,202,114)+shape('M37 -52H109L168 7V43H37Z')+path('M55 -39H101L137 0H55Z',blue)+tire,
    heart:path('M0 104L-94 9Q-137 -111 -36 -76L0 -43Q92 -138 105 -31Q111 6 0 104Z',paint,pink,5)+line('M-134 5H-40L-22 -29L7 38L26 5H128',blue,6),
    bag:ring(0,-48,49,blue,10)+panel(-118,-47,236,131,17)+line('M-113 -3H113',pink,5)+panel(-13,-12,26,27,4,blue),
    headphones:line('M-91 12V-23A91 78 0 0 1 91 -23V17',night,25)+line('M-91 10V-23A91 78 0 0 1 91 -23V17',blue,5)+panel(-114,-13,58,102,20)+panel(56,-13,58,102,20),
    shirt:shape('M-42 -94Q0 -34 42 -94L130 -49L95 5L72 -8V103H-72V-8L-95 5L-130 -49Z')+group(0,14,.5,star),
    cut:ring(-53,56,32,pink,9)+ring(53,56,32,pink,9)+line('M-35 32L75 -103M35 32L-75 -103',blue,11)+circle(0,-11,10),
    shades:line('M-150 -37H149',night,14)+repeat(2,i=>group(i*147-74,0,1,path('M-62 -39H62Q65 70 -24 49Q-61 42 -62 -39Z',paint,night,8)+line('M-40 13L-14 -21M-12 13L14 -21',blue,6))),
    rose:line('M0 -30V112L-44 55M0 82L56 34',blue,6)+repeat(7,i=>group(0,-30,1,path('M0 0Q-71 -76 0 -77Q58 -53 0 0Z',paint,pink,3),i*360/7))+circle(0,-30,23,sun),
    bike:tire+line('M-101 51L-33 51L49 -31L102 51M-37 51L-82 -27H-112M54 -25L34 -63H6',blue,9)+path('M-66 -16L70 -31L18 20L-42 28Z',paint,night,5),
    steer:circle(0,0,99)+ring(0,0,94,pink,9)+ring(0,0,80,blue,3)+line('M-89 -20L0 8L89 -20M0 8V86','#744895',24)+circle(0,0,29,paint),
    heli:shape('M-160 -38L-44 -2L-19 -34H84Q186 22 112 48H-11Z')+path('M55 -23H81L132 14H48Z',blue)+line('M34 -34V-62M-113 -62H182M-44 76H125M0 46V76M76 46V76',night,7)+ring(-154,-32,28,pink,6),
    helmet:shape('M-72 87Q-126 10 -78 -60Q20 -145 91 -30L111 72L34 97L-13 67Z')+path('M-31 -22H90L99 28H13Z',blue)+circle(-38,-13,16,pink),
    plate:panel(-152,-64,304,128)+panel(-142,-54,284,108,8,night,blue)+repeat(7,i=>line('M'+(i*34-111)+' -26h20v53h-20Z',i%3?pink:blue,5)),
    gear:circle(0,0,105)+ring(0,0,102,pink,5)+line('M-57 -51V56M0 -51V56M57 -51V56M-57 0H57',blue,8)+repeat(6,i=>circle(i%3*57-57,i<3?-53:53,12,i===1?pink:'white')),
    vinyl:disc+group(130,0,.72,music,-12),wave:bars,
    cube:shape('M-100 -49L0 -103L100 -49V47L0 107L-100 47Z')+path('M-98 -47L0 6L98 -47L0 -98Z',paint)+line('M-98 -47L0 6L98 -47M0 6V106',blue,5),
    code:screen+line('M-51 -29L-91 11L-51 51M50 -29L90 11L50 51M16 -36L-16 61',blue,10),
    hand:group(0,38,.91,hand),food:shape('M-108 -17Q-94 -110 0 -97Q93 -105 111 -17ZM-104 31H104L86 75H-88Z')+line('M-117 7H119',blue,16)+path('M2 2L59 41L90 2Z',sun),
    web:repeat(10,i=>group(0,0,1,line('M0 0V-122M0 -92Q26 -69 54 -74M0 -48Q14 -30 28 -39',blue,4),i*36))+circle(0,0,19,pink),bolt
  }
  const subjects={
    'loose-ends':'hand',
    'lasting-damage':'car',
    'cluckin-rivals':'duo',
    'cluckin-animations':'dancer',
    'cluckin-undercover':'shirt',
    'lost-weapons':'crosshair',
    'motels-and-hotels':'house',
    'infractions':'shield',
    'scooter-bros-garage':'phone',
    'dmvi':'plate',
    'real-names-vi':'steer',
    'bitvice':'coin',
    'adaptive-fps-guardian':'meter',
    'dynamicfps-vi':'meter',
    'neon-speedometer':'meter',
    'vicebenchmark':'meter',
    'vise-speedometer':'meter',
    'voptimize':'meter',
    'apocalypsehook':'planet',
    'doloresgotchi':'planet',
    'sandbox-mode':'planet',
    'vicelan':'planet',
    'black-white-menu':'sliders',
    'cpvice':'sliders',
    'kerosene':'sliders',
    'leonida-mod-manager':'sliders',
    'mandymenu':'sliders',
    'mktrainervi':'sliders',
    'mod-settings':'sliders',
    'piercer-vise-menu-kit':'sliders',
    'rushzel-qol':'sliders',
    'vi-menu':'sliders',
    'vise-manager':'sliders',
    'bloodline-vi':'drop',
    'grand-theft-oxygen':'drop',
    'healthy-cigarettes':'drop',
    'vices':'drop',
    'camera-unlock':'camera',
    'cameraviewcycle':'camera',
    'first-person-camera-for-viper':'camera',
    'first-person-enhanced':'camera',
    'fp-drivecam':'camera',
    'gallery-exporter':'camera',
    'no-adrenaline-effect':'camera',
    'nofilter':'camera',
    'novignette':'camera',
    'phone-camera':'camera',
    'photo-and-screenshot':'camera',
    'simple-camera-vi':'camera',
    'vicecam':'camera',
    'hdr-larp':'camera',
    'custom-intro':'film',
    'mission-selector':'film',
    'vice-poster':'film',
    'vicewide':'film',
    'vice-restoration':'film',
    'effects-mods':'spark',
    'shelllifevi':'spark',
    'vibrant':'spark',
    'earnedit':'spark',
    'show-me-the-logos':'spark',
    'real-brands-vi':'spark',
    'minimap-blips':'map',
    'enemy-cop-and-gang-radar-marker':'map',
    'interior-map-zoom':'map',
    'joune-gps':'map',
    'journey-mod':'map',
    'leonida-atlas-by-litchy88':'map',
    'leonida-atlas-for-viper':'map',
    'leonida-collectibles':'map',
    'nearby-secrets':'map',
    'real-south-florida':'map',
    'side-mission-markers':'map',
    'saltfront':'storm',
    'volumetric-drift-smoke':'storm',
    'weather-fix':'storm',
    'viper-vr':'vr',
    'gta6-vr':'vr',
    'viper-vr-motion-controls':'vr',
    'aftermath-vi':'crosshair',
    'damage-received-modifier':'crosshair',
    'dual-wield':'crosshair',
    'enrage-vi':'crosshair',
    'everyone-hates-you':'crosshair',
    'selector':'crosshair',
    'vise-lethal':'crosshair',
    'bodyguard-commands':'shield',
    'honor-editor':'shield',
    'hostage-shield':'shield',
    'karma-belohnung':'shield',
    'no-honor':'shield',
    'vanguard-security-services':'shield',
    'fair-witness':'shield',
    'open-carry-for-viper':'shield',
    'leonida-first-response':'shield',
    'vcpdfr':'shield',
    'chrono-mission-vault':'clock',
    'happy-hour':'clock',
    'hideout-cooldown-reset':'clock',
    'mandom':'clock',
    'rewindvi':'clock',
    'skip-checkpoint':'clock',
    'tenet-vi':'clock',
    'police-response-time':'clock',
    'sandevistan-gta6':'clock',
    'collectibles-highlighter':'diamond',
    'endgame-mods':'diamond',
    'kidnap-and-ransom':'diamond',
    'the-contractor':'diamond',
    'leonida-connect':'diamond',
    'vice-hustling':'diamond',
    'controls':'pad',
    'dualsense-mods':'pad',
    'impulse-triggers-vi':'pad',
    'kbm-nativo':'pad',
    'mouse-wheel-switch':'pad',
    'vise-context-controls':'pad',
    'dualsense-edge-and-touchpad-mapper':'pad',
    'truekeys':'pad',
    'easyfishing':'fish',
    'fish-basket':'fish',
    'fish-market-simple':'fish',
    'endless-beatdown':'fist',
    'jujutsuvi':'fist',
    'partner-gym-gains':'fist',
    'trainingrate':'fist',
    'max-fitness-stats':'fist',
    'leonida-nemesis':'skull',
    'raging-chimera':'skull',
    'vendetta':'skull',
    'vise-nemesis':'skull',
    'dead-city':'skull',
    'leonida-outbreak':'skull',
    'the-horde':'skull',
    'lively-npcs':'people',
    'partner-interactions':'people',
    'ped-shared-assets':'people',
    'ai-npcs':'people',
    'another-life':'people',
    'crime-syndicate':'people',
    'zoelife':'people',
    'one-world':'people',
    'xel':'people',
    'project-thraxa':'people',
    'load-where-saved':'disk',
    'more-save-slots':'disk',
    'save-anyway':'disk',
    'rotating-quicksave':'disk',
    'safeexit':'disk',
    'noclip-fpv-drone':'drone',
    'benchflight':'drone',
    'ofhorse':'horse',
    'pegassi-towers-free-movement':'shoe',
    'directional-movement':'shoe',
    'dive-and-shoot':'shoe',
    'quicksilvervi':'shoe',
    'euphoria-mod':'shoe',
    'phone-app-organizer':'phone',
    'tiktok-phone':'phone',
    'vcos':'phone',
    'vibay':'phone',
    'viper-phone-os':'phone',
    'ifruit-companion':'phone',
    'phone-kit':'phone',
    'tidal-phone':'phone',
    'vi-ringtones':'phone',
    'pear-karaoke':'phone',
    'speech-player':'speech',
    'gta-vi-rpc':'speech',
    'leonidacord':'speech',
    'story-mode-rpc':'speech',
    'vise-dialog':'speech',
    'interactme':'speech',
    'police-radio-subtitles':'speech',
    'tierfang':'paw',
    'furverts':'paw',
    'trail-light':'torch',
    'zvipeers-dynamic-lighting':'torch',
    'vi-katana':'blade',
    'arms-dealer':'blade',
    'weapon-loadout-switcher':'blade',
    'overkill-vi':'blade',
    'agiis-euphoria':'dancer',
    'euphoria-highfall':'dancer',
    'groove-anywhere':'dancer',
    'gta6-emotes':'dancer',
    'prone-restored-vi':'dancer',
    'ragdoll-on-demand':'dancer',
    'vi-emotes':'dancer',
    'sit-anywhere':'bench',
    'sleep-mod':'bench',
    'vise-nap':'bench',
    'dispatch-life':'car',
    'gallery-30':'car',
    'palmshift':'car',
    'anything-goes':'car',
    'autoindicators':'car',
    'better-driving':'car',
    'better-exhaust-flames':'car',
    'horizon':'car',
    'invisible-boatmobile':'car',
    'leonida-armor-co':'car',
    'race-rewind':'car',
    'real-car-names-for-pengvin':'car',
    'redline-suite':'car',
    'reinforced-vehicle-parts':'car',
    'traffic-plow':'car',
    'vi-inverse-power':'car',
    'wait-your-turn':'car',
    'golf-membership':'golf',
    'leonida-exchange':'coin',
    'revolut-gta6':'coin',
    'unlimited-buckme-capacity':'coin',
    'bank-balance-editor':'coin',
    'openvault':'coin',
    'leonida-local':'house',
    'no-vacancy':'house',
    'vice-life':'house',
    'vice-living':'house',
    'viceestate':'house',
    'home-sweet-home':'house',
    'jason-s-house-restored':'house',
    'open-all-doors':'house',
    'open-all-interiors':'house',
    'leonida-trucking':'truck',
    'mobile-safehouse-rv':'truck',
    'enhanced-trucks':'truck',
    'lucia-love':'heart',
    'no-relationship':'heart',
    'vise-half-hp':'heart',
    'pandamart':'bag',
    'rtz-inventory':'bag',
    'back-seat-bags':'bag',
    'passenger-seat-and-bike-stash':'bag',
    'smart-trunk':'bag',
    'stash-keeper':'bag',
    'airpods-max-vi':'headphones',
    'keep-headphones':'headphones',
    'local-music-player':'headphones',
    'pear-music':'headphones',
    'spotify-radio':'headphones',
    'vk-music':'headphones',
    'armor-over-jacket':'shirt',
    'auto-jacket-restore':'shirt',
    'football-shirts-pack':'shirt',
    'lucia-nylon':'shirt',
    'neckties-and-bow-ties':'shirt',
    'npc-wardrobe':'shirt',
    'outfit-tools':'shirt',
    'wardrobe-freedom':'shirt',
    'barber-unlocked':'cut',
    'mandy-s-character-studio':'cut',
    'model-replacement':'cut',
    'recast':'cut',
    'hat-mask-and-glasses-together':'shades',
    'keep-hat-and-glasses':'shades',
    'mandy-s-relove':'shades',
    'nicole-park':'shades',
    'nosee-ink':'rose',
    'tattoo-unlocked':'rose',
    'bikestripper':'bike',
    'glideline':'bike',
    'oppressor-mk-ii':'bike',
    'carcontrols':'steer',
    'gta-iv-engine-control':'steer',
    'novehicleautocenter':'steer',
    'udi-wheel-mod':'steer',
    'universal-wheel-and-pedals':'steer',
    'heli-invert-y-axis':'heli',
    'no-helicopters-at-three-stars':'heli',
    'helmet-key':'helmet',
    'leonida-registry':'plate',
    'vehicle-tracker-remover':'plate',
    'manual-6':'gear',
    'manual-transmission-for-viper':'gear',
    'manualvi':'gear',
    'vise-manuals':'gear',
    'apple-music-radio-for-vise':'radio',
    'extended-radio':'radio',
    'insidefm-local-zh':'radio',
    'nts-radio':'radio',
    'pengvin-korea-radio':'radio',
    'slopcast':'radio',
    'vicefm-live':'radio',
    'vodka-radio-mod':'radio',
    'whyradio':'radio',
    'deezer-radio':'vinyl',
    'gta6-last-fm':'vinyl',
    'netease-radio':'vinyl',
    'radio-swap-vi':'vinyl',
    'vi-radio-apple-music':'vinyl',
    'vicefy':'vinyl',
    'vicetune':'vinyl',
    'yandex-music-radio':'vinyl',
    'youtube-music-radio':'vinyl',
    'vice-dial':'wave',
    'vicewaves':'wave',
    'volume-tiers':'wave',
    'aviary':'cube',
    'gta6-mod-planner':'cube',
    'moonpool-mod-manager':'cube',
    'openrage':'cube',
    'gta6mods-site-sdk':'cube',
    'keystone':'cube',
    'mod-loader-extension':'cube',
    'vicerpf-modloader':'cube',
    'raindomizer-gta-vi':'cube',
    'quickcmd':'code',
    'gta6-modding-sdk':'code',
    'luzhook':'code',
    'ml6':'code',
    'vicehook-lua-template':'code',
    'viper-mod-template':'code',
    'couch-co-op':'duo',
    'kerosene-multiplayer':'duo',
    'leonida-infectada':'hand',
    'leonida-zombie':'hand',
    'monster-waves-vi':'hand',
    'zombie-invasion':'hand',
    'no-hunger':'food',
    'florinida-fr':'beacon',
    'helpme':'beacon',
    'inf-vehcontrol':'beacon',
    'lightbar':'beacon',
    'sorry-officer':'beacon',
    'spidervi':'web',
    'web-powers':'web',
    'webshooters':'web',
    'thor-god-of-thunder':'bolt',
    'zpefm':'bolt',
  }

  // In a series, give the second subject its own depth plane.
  const pairings={
    'manual-6':'car',manualvi:'steer','vise-manuals':'meter',
    'manual-transmission-for-viper':'truck','better-driving':'steer',
    'better-exhaust-flames':'bolt','autoindicators':'map','anything-goes':'beacon',
    'invisible-boatmobile':'spark','leonida-armor-co':'shield','race-rewind':'clock',
    'vi-inverse-power':'meter','reinforced-vehicle-parts':'cube',
    'gallery-30':'house','dispatch-life':'coin','traffic-plow':'truck',
    'leonida-atlas-by-litchy88':'phone','leonida-atlas-for-viper':'diamond',
    'leonida-collectibles':'star','enemy-cop-and-gang-radar-marker':'crosshair',
    'interior-map-zoom':'house','journey-mod':'car','real-south-florida':'plane',
    'joune-gps':'speech','nearby-secrets':'phone',
    'simple-camera-vi':'film','fp-drivecam':'steer','phone-camera':'phone',
    'camera-unlock':'bolt','photo-and-screenshot':'disk','gallery-exporter':'cube',
    'hdr-larp':'spark','first-person-camera-for-viper':'crosshair',
    'first-person-enhanced':'vr','leonida-local':'phone',
    'vice-life':'coin','vice-living':'car','open-all-doors':'map',
    'mobile-safehouse-rv':'house','leonida-trucking':'map','enhanced-trucks':'gear',
    'spotify-radio':'headphones','youtube-music-radio':'film','vicefm-live':'speech',
    'slopcast':'phone','extended-radio':'vinyl','pear-music':'phone','whyradio':'wave',
    'grand-theft-oxygen':'wave','dead-city':'beacon','the-horde':'hand',
    'leonida-outbreak':'storm','leonida-zombie':'skull','monster-waves-vi':'planet',
    'no-helicopters-at-three-stars':'beacon','police-radio-subtitles':'beacon',
    'no-vacancy':'clock','real-car-names-for-pengvin':'plate','ai-npcs':'speech',
    'revolut-gta6':'phone','bank-balance-editor':'sliders','phone-kit':'code',
    'bodyguard-commands':'people','kerosene-multiplayer':'code',
    'gta6-emotes':'heart','groove-anywhere':'radio','web-powers':'bolt',
    'vise-manager':'cube','vicehook-lua-template':'cube','viper-mod-template':'pad',
    'back-seat-bags':'car','smart-trunk':'gear','outfit-tools':'sliders',
    'football-shirts-pack':'star','no-honor':'skull','fair-witness':'speech'
  }
  function compose(id,seed){
    const key=subjects[id]
    const symbol=icons[key]
    const tilt=['truck','house','bench','tower','people','car','bike'].includes(key)?0:seed%23-11
    const offset=(seed>>>9)%155-77
    const zoom=.95+(seed>>>5)%18/100
    const companion=icons[pairings[id]]
    const side=offset>0?1:-1
    const object=companion
      ? group(320-side*99,156,.72,companion,-tilt)+group(320+side*66,209,.88,symbol,tilt)
      : group(320+offset,176+(seed>>>18)%35,zoom,symbol,tilt)
    const road=['car','bike','truck','steer','gear','plate','meter','helmet','beacon'].includes(key)
    const mode=road?'road':['fish','house','heli','drone','boat','planet','storm'].includes(key)?'coast':['city','road','coast','ridge','dusk'][(seed>>>17)%5]
    const edge=offset>0?12:547
    const trees=mode==='coast'?group(edge,261,1.33,palm)+group(edge+40,253,.8,palm):''
    const lights=repeat(3,i=>group((seed>>>4)%91+50+i*207,49+((seed>>>i)%65),.08+.045*i,star))
    return [offset>0?120+seed%77:450+seed%85,93+(seed>>>9)%91,69+(seed>>>6)%64,trees+lights+object,mode]
  }
  function cover(id){

    if(!cover.has(id))return null
    const original=Object.hasOwn(scenes,id)
    const seed=original?Object.keys(scenes).indexOf(id):Array.from(id).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261)
    const [x,y,r,front,mode]=original?scenes[id]:compose(id,seed)
    const accent=original?'#ff757e':['#ff757e','#ff589f','#508bec','#f58960','#9a5bff','#ef49d5'][(seed>>>6)%6]
    const ridge=path('M0 225L115 161L200 207L314 182L441 219L548 163L640 204V270H0Z','#512263')
    const clouds=repeat(4,i=>group(48+i*136,70+(i*31)%90,1,line('M0 0h85m-27 8h69','#ff99ba',2)))
    const backdrop=({
      'camping-sleep':ridge+repeat(23,i=>group(i*30,255,.45+(i%3)*.18,path('M0 0L-30 -9L-16 -9L-26 -37L-14 -34L0 -93L17 -34L7 -39L28 -9L14 -9L25 0Z'))),
      'invasion-extraterrestre':ridge,
      'leonida-air':clouds,
      'vise-skate':group(60,271,1.5,palm)+group(535,285,1.1,palm),
      'vanta-zombies':ridge+repeat(9,i=>group(36+i*74,278,1,path('M-6 0V-51H-25V-63H-6V-84H6V-63H24V-51H6V0Z'),i%2?11:-8))
    })[id]??(mode==='ridge'?ridge:mode==='coast'?clouds:mode==='dusk'?ridge+group(0,110,.54,skyline(seed)):skyline(seed))
    const horizon=mode==='road'?repeat(17,i=>line('M320 227L'+(i*148-864)+' 370','#6e338e',1)):
      repeat(32,i=>line('M'+((i*159)%626)+' '+(239+i*4)+'h'+(12+i%5*18),i%3?'#693e92':'#d95cc1',2))
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
    <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#190638"/><stop offset=".34" stop-color="${['#863dbc','#4427ae','#ab326b','#354687'][seed%4]}"/><stop offset=".65" stop-color="${accent}"/><stop offset="1" stop-color="#29094a"/></linearGradient>
    <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff9a9"/><stop offset=".52" stop-color="#ff955f"/><stop offset="1" stop-color="#ff309c"/></linearGradient>
    <linearGradient id="paint" x2="0" y2="1"><stop stop-color="#ff9edd"/><stop offset=".52" stop-color="#9a2eda"/><stop offset=".55" stop-color="#4a247f"/><stop offset="1" stop-color="#181038"/></linearGradient>
    <clipPath id="orb"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>
    <rect width="640" height="360" fill="url(#sky)"/>
    ${repeat(39,i=>circle((i*137)%640,(i*i*47)%153,i%5?.8:1.6,'#ffe3fa'))}
    ${circle(x,y,r,'url(#sun)')}<g clip-path="url(#orb)">${repeat(7,i=>line('M0 '+(y+i*r/7)+'H640','#cb3c88',1+i))}</g>
    ${backdrop}${id==='leonida-air'?line('M0 289L245 213M0 319L253 230','#ffacbf',5):path('M0 233H640V360H0Z','#21103e')+horizon}
    ${mode==='road'?repeat(8,i=>line('M0 '+(234+i*i*2.6)+'h640','#a73fb6',1.5)):''}
    ${front}</svg>`
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  }
  cover.has=id=>Object.hasOwn(scenes,id)||Object.hasOwn(subjects,id)
  return cover
})()
