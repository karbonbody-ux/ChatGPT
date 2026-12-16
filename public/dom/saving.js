// One pencil study for each decision. Scroll position, not a clock, drives the drawings.
const ink='#363832', red='#bb4026', blue='#3b7387', wood='#e6bd84', green='#738a68', white='#fff8e8', pale='#e5ebdf'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const g=(attrs,c)=>'<g '+attrs+'>'+c+'</g>'
const at=(transform,c)=>g('transform="'+transform+'"',c)
const path=(d,fill='none',stroke=ink,sw=1.9,attrs='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`
const line=(d,color=ink,w=1.7,more='')=>path(d,'none',color,w,more)
const dashed=(d,color=ink,w=1.3)=>line(d,color,w,'stroke-dasharray="6 5"')
const box=(x,y,w,h,f='none',s=ink,sw=1.7,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`
const dot=(x,y,r,f=white,s=ink,w=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const txt=(x,y,t,c=ink,size=22)=>`<text x="${x}" y="${y}" font-family="Manrope,Arial,sans-serif" font-size="${size}" text-anchor="middle" fill="${c}" font-weight="700">${t}</text>`
const tr=(x,y,c)=>at(`translate(${x} ${y})`,c)
const m=(motion,start,end,values,content)=>g(`data-saving="${[motion,start,end,...values].join(' ')}"`,content)
const fade=(a,b,content,v0=0,v1=1)=>m(0,a,b,[v0,v1],content)
const out=(a,b,c)=>fade(a,b,c,1,0)
const move=(a,b,x,y,c,startX=0,startY=0)=>m(1,a,b,[startX,startY,x,y],c)
const draw=(a,b,d,color=red,width=2.7)=>line(d,color,width,`data-saving="2 ${a} ${b}" pathLength="1" stroke-dasharray="1 2"`)
const faint=(content,strength=.25)=>g('opacity="'+strength+'"',content)
const pencil=(x1,y1,x2,y2,a=.07,b=.47)=>fade(a,a+.055,out(b-.05,b,move(a,b,x2,y2,
 at('rotate(-38)',box(-11,-7,24,14,'#d68872',ink,1.6,4)+box(7,-8,15,16,'#c6bfa7')+
 line('M10 -6V6M14 -6V6M18 -6V6',ink,1)+box(22,-7,91,14,red)+line('M23 -3H111','#e69c7d',2)+
 line('M23 4H111','#85341e',3)+path('M113 -7L136 0L113 7Z',wood)+path('M129 -2L136 0L129 2Z',ink)),x1,y1)))
const grain=n=>'url(#sv'+n+'grain)'
const grainV=n=>'url(#sv'+n+'vert)'
const hatch=n=>'url(#sv'+n+'hatch)'
const pane=n=>'url(#sv'+n+'glass)'
const defs=n=>`<defs>
<pattern width="187" height="47" patternUnits="userSpaceOnUse" id="sv${n}grain">
${box(0,0,187,47,wood,'none')}
${line('M-1 6C49 6 72 13 108 10S155 6 188 6M-1 14C50 14 85 27 126 17S154 15 188 14M-1 19C55 19 82 32 128 24S149 19 188 19M-1 32C25 32 54 25 70 31S132 32 188 32M-1 39C35 39 70 44 102 40S158 39 188 39M101 22Q114 18 119 20Q112 23 101 22','#b58148',.83)}
${line('M0 8C57 8 66 20 115 15S136 8 187 8M0 35Q28 30 64 34T187 35','#fae3b7',1.4)}
</pattern>
<pattern id="sv${n}vert" href="#sv${n}grain" xlink:href="#sv${n}grain" patternTransform="rotate(90)"/>
<pattern id="sv${n}hatch" width="6" height="6" patternTransform="rotate(38)" patternUnits="userSpaceOnUse">${line('M1 0V6','#604e3c',.9)}</pattern>
<linearGradient id="sv${n}glass" x1="0" y1="0" x2=".22" y2="1">${['#91b2bb','#edf3e6','#b8c8c5'].map((c,i)=>'<stop offset="'+i/2+'" stop-color="'+c+'"/>').join('')}</linearGradient>
</defs>`
const nail=(x,y,r=5)=>dot(x,y,r,'#e6e3d8',ink,1.6)+line(`M${x-r/2} ${y+r/3}l${r} ${-r*.67}`,ink,1.4)
const measure=(x,y,w)=>tr(x,y,line(`M0 -10V10M0 0H${w}M${w} -10V10M-5 5l10 -10 M${w-5} 5l10 -10`,red,2))
const ghost=d=>faint(dashed(d,ink,1.3),.42)
const fir=(x,y,s)=>at(`translate(${x} ${y}) scale(${s})`,line('M0 0V-130',ink,2)+repeat(10,i=>line(`M${-30+2.6*i} ${-8-12*i}q${20-i*1.5} -6 ${30-2.6*i} -20q8 10 ${30-2.6*i} 18`,green,2)))
const glass=(n,x,y,w,h)=>tr(x,y,box(0,0,w,h,pane(n),ink,5)+line(`M${w*.5} 2V${h}`,ink,3)+line(`M6 ${h*.62}l${w*.34} ${-w*.41} M${w*.61} ${h*.75}l${w*.28} ${-w*.35}`,white,2.1))
const deckWood=(n,x,y,w,h,count)=>tr(x,y,repeat(count,i=>box(i*w/count,0,w/count,h,grainV(n),ink,1.1)))
const shadow=(x,y,w,h)=>faint(box(x,y,w,h,'#614728','none'),.16)
function plan(n){
 const wall=(x,y,w,h)=>box(x,y,w,h,ink,ink,.4)
 const blocks=[0,1].map(side=>tr(side?356:55,83,
  shadow(6,7,189,277)+box(0,0,189,277,'#fff8e8')+
  repeat(20,i=>line('M5 '+(i*13+13)+'h179','#e9d8bc',1))+
  wall(0,0,189,9)+wall(0,268,189,9)+wall(side?180:0,0,9,277)+
  wall(side?0:184,0,5,130)+wall(side?0:184,186,5,91)+
  box(36,269,117,7,'#d1e2df')+line('M36 272.5H153')+
  (side?
    box(44,25,97,128,white,ink,1.8,4)+box(51,31,38,24,pale,ink,1.2,5)+box(95,31,38,24,pale,ink,1.2,5)+
    box(43,62,99,92,'#c1d1bd',ink,1.5,3)+box(43,64,99,13,pale,ink,1.2,2)+
    box(15,23,24,31,grain(n))+dot(27,39,7)+box(146,23,24,31,grain(n))+dot(158,39,7)+
    box(53,218,116,33,grain(n))+line('M111 218v33')+dot(104,234,2,ink)+dot(118,234,2,ink)+
    line('M0 186H55M55 186Q55 130 0 130',ink,1.4):
    box(27,54,115,169,'#efe6d5','#ae9b80',1)+box(21,63,49,152,'#819a91',ink,1.8,9)+
    repeat(3,i=>box(35,i*44+73,36,43,'#a1b8af',ink,1.2,5))+
    box(21,64,50,12,'#9db1a9',ink,1.4,4)+box(21,202,50,12,'#9db1a9',ink,1.4,4)+
    dot(110,131,25,grain(n))+dot(105,125,7,pale)+dot(116,141,4,white)+
    box(157,75,14,98,grain(n))+box(152,90,6,67,ink)+dot(32,31,14,green)+line('M27 29l10 5M29 36l6 -10',white,1)
  )
 ))
 const supports=repeat(3,i=>repeat(3,j=>dot(116+i*184,87+j*134,7,white,red,2)+dot(116+i*184,87+j*134,2.5,red,red)))
 return ghost('M30 83H570M30 360H570M55 62V385M545 62V385')+
 out(.24,.6,box(244,83,112,277,hatch(n),'none')+wall(244,83,112,9)+wall(244,351,112,9)+
 txt(300,36,'Коридор')+measure(244,56,112))+
 move(.32,.72,56,0,blocks[0])+move(.32,.72,-56,0,blocks[1])+
 fade(.55,.85,txt(300,40,'Схема опор',red)+measure(116,393,368)+repeat(3,i=>dashed('M95 '+(87+134*i)+'H505M'+(116+i*184)+' 61V381',red,1.5)))+
 fade(.74,.94,supports)+pencil(300,135,301,363,.08,.52)
}
function roof(n){
 const home=faint(fir(63,274,1.43)+fir(519,274,1.55)+fir(565,274,1),.56)+
 line('M24 275H576')+path('M118 150L226 55L335 150V273H118Z',grainV(n))+
 repeat(14,i=>line(`M${128+i*15} 272V${151-Math.min(i,13-i)*13}`,ink,.9))+
 box(335,144,157,129,grainV(n)) +faint(box(335,144,157,129,hatch(n),'none'))+
 glass(n,149,164,93,105)+glass(n,266,164,49,105)+glass(n,355,173,51,64)+glass(n,425,173,51,64)+
 path('M226 45H391L511 151H347Z','#495151')+repeat(9,i=>line('M'+(238+18*i)+' 47l116 103','#a7b3a7',1))+
 path('M101 155L226 45L349 154H333L226 60L118 155Z',grain(n))+
 path('M166 148L226 94L287 148Z',pane(n),ink,4)+line('M226 94V148',ink,3)
 const dormer=path('M323 144V79L367 46H402L447 79V144Z',grainV(n))+
 path('M367 46H402L450 82H413Z','#424a4a')+path('M315 83L367 41L420 83H410L367 51L324 83Z',wood)+glass(n,341,85,52,47)+
 path('M77 274V198L133 152H161L221 199V274Z',grainV(n))+path('M133 152H161L226 200H196Z','#545654')+glass(n,94,207,72,63)+line('M68 203L133 151L197 202',ink,4)
 const timber=box(88,332,423,49,grain(n))+path('M88 332L109 316H531L511 332Z','#f6daab')+path('M511 332L531 316V365L511 381Z','#b17c45')+
 repeat(5,i=>line(`M${514+i*3} ${371-i*3}q8 -10 1 -32`,'#946536',1))
 const meter=tr(332,292,shadow(4,4,93,91)+box(0,0,93,91,'#384448',ink,2,10)+box(10,10,73,41,'#dde3d5',ink,2,5)+line('M35 32l8 8l15 -18',green,4)+dot(47,71,10,'#bf6142'))
 return ghost('M118 70V296M493 60V296M34 151H558')+home+
 out(.17,.48,move(.14,.48,0,-20,dormer))+
 fade(.35,.63,draw(.4,.69,'M99 158L226 45L350 156',red,3))+
 move(.3,.72,0,0,timber,0,12)+fade(.48,.79,move(.47,.83,0,0,meter,103,-22))+
 fade(.65,.89,txt(290,420,'Проверка влажности'))+pencil(157,205,410,104)
}
function envelope(n){
 const membrane=tr(116,53,box(0,0,336,321,'#f2f0e4')+
 repeat(5,i=>dashed('M0 '+(51+i*58)+'H336','#b9bcae'))+
 txt(192,96,'Tyvek',ink,24)+txt(192,123,'HouseWrap',ink,20)+
 repeat(3,i=>box([10,58,300][i],-4,21,329,grainV(n))+box([31,79,321][i],2,7,319,'#aa7548'))+
 repeat(3,i=>box(1,19+i*125,341,26,grain(n))+box(1,45+i*125,341,6,'#9b6837')+ repeat(3,j=>nail([21,69,310][j],32+i*125,3.7))))
 const skin=(x,count,fx)=>tr(x,62,repeat(count,i=>box(i*30,0,30,322,grainV(n))+box(i*30+26,0,4,322,'#735339'))+faint(box(0,0,count*30,322,fx,'none'),.21))
 const drop=path('M0 -25C-3 -15 -14 -8 -14 2A14 14 0 1 0 14 2C14 -8 3 -14 0 -25Z','#71b4c7',blue,2)+line('M-4 -7Q-12 6 -4 9',white,2.2)
 return ghost('M45 53H555M45 384H555M116 37V400M452 37V400')+membrane+
 draw(.31,.95,'M229 61L229 185Q229 192 224 197L217 205V373L207 387',blue,3)+
 fade(.18,.34,move(.2,.94,208,388,drop,229,84))+
 move(.08,.54,97,0,skin(279,6,'#804b26'))+move(.08,.54,-96,0,skin(99,6,'#884f2d'))+
 fade(.58,.84,txt(307,423,'Выход воды',blue)+line('M230 410l-25 -14',blue,2))+
 pencil(277,342,282,97,.08,.42)
}
function terrace(n){
 const front=ghost('M90 31V260M509 31V260M45 210H550')+
 faint(fir(60,208,1.06)+fir(548,208,1.28),.62)+deckWood(n,90,49,420,161,21)+
 box(77,40,446,20,'#434949')+line('M82 55H518','#aab9ad',1)+glass(n,109,86,72,98)+
 glass(n,417,86,72,98)+glass(n,213,82,174,126)+
 line('M271 82V208M329 82V208',ink,3)+box(307,150,4,18,ink)+box(86,209,428,13,'#996338')
 const plank=i=>{
  const x=90-i*8,r=510+i*8,y=222+i*22
  return path(`M${x} ${y}H${r}l8 22H${x-8}Z`,grain(n))+repeat(4,j=>dot(x+13+j*(r-x-26)/3,y+12,1.4,ink,'none'))
 }
 const trim=repeat(5,plank)+out(.17,.35,move(.17,.35,0,37,plank(6)))+
 out(.34,.53,move(.34,.54,0,34,plank(5)))+
 move(.17,.54,0,-44,box(50,376,500,13,'#ab7744')+line('M54 380H545','#774e2a',1))+
 out(.1,.44,txt(300,424,'21 м²',ink,26))+fade(.4,.7,txt(300,408,'15 м²',red,28)+measure(50,368,500))
 const roller=box(-11,-5,22,25,'#556960',ink,2,6)+line('M2 -3l10 -18h19',ink,4)+box(27,-27,55,12,red,ink,2,5)
 return front+trim+draw(.49,.86,'M212 209H389','#438353',7)+
 fade(.41,.52,out(.85,.96,move(.49,.86,387,194,roller,212,194)))+
 fade(.74,.92,txt(300,29,'Стык у порога'))+pencil(86,374,489,359,.04,.43)
}
function bracket(n){
 const frame=ghost('M28 116H560M28 291H570M203 30V410M390 27V409')+
 box(209,174,155,194,grainV(n))+path('M364 174H395V345L364 368Z','#ba8959')+
 box(57,116,448,124,grain(n))+path('M57 116L92 88H542L505 116Z','#f3d5a9')+
 path('M505 116L542 88V211L505 240Z','#d7a66a')+
 repeat(5,i=>line('M'+(509+i*6)+' '+(225-i*5)+'q15 -19 1 -84','#976b3c',1))
 const pins=[[168,193],[214,192],[264,192],[308,192],[358,192],[405,192],[263,244],[310,244],[263,293],[310,293]]
 const plate=path('M141 159H431V224H337V321H237V224H141Z','#9caaab')+
 line('M148 217V166H424M243 225V314H330','#ebf0e8',3)+
 repeat(pins.length,i=>nail(...pins[i],9))
 const trim=path('M121 141H452V249H361V338H212V249H121Z',grain(n))+
 line('M131 151H442V239H352V328H222V239H131Z','#855a27',3)+line('M134 156H435V234H347V323H227V234H134Z','#fff4cd',2)
 const layer=box(111,133,349,212,'#fbfaf4',blue,1.4)+faint(box(111,133,349,212,hatch(n),'none'),.15)
 return frame+plate+out(.09,.51,move(.1,.52,-75,-41,trim))+
 fade(.43,.83,move(.4,.82,0,0,
 faint(layer,.42)+dashed('M141 159H431V224H337V321H237V224H141ZM285 129V351M103 192H467',blue,1.6)+
 repeat(pins.length,i=>dot(...pins[i],14,'none',red,1.7)),83,-61))+
 out(.15,.43,txt(289,64,'Декоративный кожух'))+fade(.49,.8,txt(290,64,'Сверяем с чертежом',red))+
 pencil(130,257,370,144,.06,.41)
}
function site(n){
 const tree=(x,y,r)=>at('translate('+x+' '+y+') scale('+r/33+')',
  path('M-32 -4Q-38 -20 -23 -21Q-13 -35 0 -29Q14 -39 22 -21Q37 -18 30 -3Q36 10 25 17Q21 34 4 28Q-10 37 -21 22Q-37 19 -28 5Z','#b3bf91',ink,1.4)+
  path('M-27 -6Q3 25 23 -14Q30 11 19 21Q-8 40 -27 9Z','#859770','none')+
  line('M2 16L-5 0L-15 -12M-5 0L10 -14M-2 6L15 -1M-4 -1L-3 -16',green,1.7))
 const trees=[[80,97,31],[115,127,19],[114,73,24],[93,193,33],[125,178,19],[92,253,23],[83,318,35],[142,329,26],[519,307,30],[476,332,21],[303,336,30],[250,332,20],[338,78,20],[372,68,24],[507,87,31],[508,149,18],[476,68,18]]
 const roof=(x,y,w,h)=>tr(x,y,shadow(7,7,w,h)+box(0,0,w,h,'#536461')+
 box(0,0,w/2,h,'#97a7a1')+repeat(9,i=>line('M0 '+h*i/9+'h'+w,'#394643',1))+
 line('M'+w/2+' 0v'+h,white,3)+box(15,17,16,20,wood))
 const walk=path('M190 368V298Q191 239 247 239H420V266H254Q217 266 217 294V368Z','#d0bd9d','#9c8c77',1.3)+
 repeat(11,i=>line('M'+(253+i*15)+' 240v25','#93836a',.9))+repeat(5,i=>line('M190 '+(300+i*14)+'h27','#93836a',.9))+
 repeat(3,i=>dot(250+i*62,282,7,'#ffdc84'))
 const garden=trees.map(a=>tree(...a)).join('')+walk
 const sketched=trees.map(([x,y,r])=>dot(x,y,r,'none','#687569',1.2)+line('M'+x+' '+(y-5)+'v10m-5 -5h10','#687569',1.2)).join('')+
 dashed('M190 368V298Q191 239 247 239H420V266H254Q217 266 217 294V368Z')
 return box(44,38,512,330,'#f6f2df','#998c79',1.1)+faint(box(49,43,502,320,hatch(n),'none'),.15)+
 dashed('M34 23V387M22 29H578M565 20V386M20 377H578')+
 out(.08,.53,garden)+fade(.31,.68,faint(sketched,.45))+
 roof(151,71,151,143)+roof(394,127,93,91)+
 fade(.4,.68,dashed('M302 120V307M394 120V307',red,1.6)+measure(302,201,92))+
 draw(.39,.77,'M311 195l-9 6 9 6M385 195l9 6 -9 6',red,2.5)+
 out(.11,.35,txt(300,422,'Благоустройство'))+fade(.54,.86,txt(300,422,'Расстояние между зданиями',red))+
 pencil(86,278,443,126,.06,.47)
}
function bath(n){
 const tiles=repeat(5,j=>repeat(6,i=>box(86+71*i,35+j*70,70,69,(i+j)%2?'#e2e2cf':'#e7e9d9','#b1b4a5',.7)))
 const pipe=(x,c)=>line('M'+x+' 385V133',ink,17)+line('M'+x+' 385V133',c,13)+
 line('M'+(x-3)+' 385V133',white,2)+repeat(3,i=>box(x-11,162+79*i,22,9,'#c3cbc4'))+
 dot(x,133,15,'#babcb3')+dot(x,133,8,c)
 const pipes=box(85,35,429,350,'#d3ccbc')+faint(box(85,35,429,350,hatch(n),'none'))+
 deckWood(n,115,36,24,348,1)+deckWood(n,462,36,24,348,1)+
 pipe(224,'#bb6042')+pipe(376,'#6c9fb1')
 const sink=path('M143 246H455Q449 309 390 309H201Q150 309 143 246Z',white)+
 box(136,238,327,16,white,ink,1.9,7)+box(167,309,268,74,grainV(n))+line('M300 309V383',ink,2)+
 repeat(2,i=>dot(280+i*40,329,4,ink))
 const faucet=(f,luxury)=>dot(224,133,26,f)+dot(376,133,26,f)+
 box(207,117,186,32,f,ink,2,6)+line('M220 124H380',white,2)+
 path('M289 134H311V195H289Z',f)+box(288,188,24,9,'#606664',ink,1.7,4)+
 (luxury?repeat(2,i=>tr(224+i*152,133,dot(0,0,18,'#977445')+line('M-13 0H13M0 -13V13',white,5)+dot(0,0,4,f))):
 box(221,128,36,10,white,ink,2,4))
 const photo=line('M177 119V88H209M390 88H423V119M177 319V351H209M390 351H423V319',ink,4)+
 dot(300,209,38,white,green,2)+draw(.71,.91,'M278 210l16 15 29 -33',green,6)
 return pipes+fade(.35,.7,tiles,1,.075)+out(.37,.66,sink)+out(.05,.3,faucet('#d7ab60',true))+
 fade(.07,.32,out(.44,.65,faucet('#acb7b7',false)))+fade(.59,.81,photo)+
 out(.29,.49,txt(300,421,'Выбираем смеситель'))+fade(.65,.86,txt(300,421,'Проверка до отделки',green))+
 pencil(224,161,392,115,.02,.28)
}
const drawings=[plan,roof,envelope,terrace,bracket,site,bath]
const titles=['Изменение плана и опор','Простая кровля и проверка древесины','Наружная мембрана под фасадом','Терраса и дверной порог','Проверка крепежа по чертежу','Границы строений на участке','Трубы до укладки плитки']
export function saving(n){
 if(!drawings[n-26])return ''
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 600 450" width="100%" height="100%" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${titles[n-26]}">${defs(n)}${drawings[n-26](n)}</svg>`
}
const tracks=new WeakMap()
export function moveSaving(root,n,p){
 const svg=root.matches?.('svg')?root:root.querySelector('svg')
 if(!svg)return
 let entries=tracks.get(svg)
 if(!entries){
  entries=Array.from(svg.querySelectorAll('[data-saving]'),node=>[node,...node.getAttribute('data-saving').split(' ').map(Number)])
  tracks.set(svg,entries)
 }
 for(const [node,kind,a,b,x,y,u,v] of entries){
  const t=Math.min(1,Math.max(0,(p-a)/(b-a))),e=t*t*(3-2*t)
  if(kind===0)node.setAttribute('opacity',x+(y-x)*e)
  else if(kind===1)node.setAttribute('transform',`translate(${x+(u-x)*e} ${y+(v-y)*e})`)
  else {node.setAttribute('stroke-dashoffset',1-e); node.setAttribute('opacity',e<=0?0:1)}
 }
}
