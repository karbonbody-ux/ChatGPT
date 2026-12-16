// Small pencil-and-watercolour studies. Each plate is drawn once, then scrubbed by moving the groups.
const ink='#403a32', red='#af3f29', blue='#34788b', green='#366757', cream='#fff8e8';
const shape=(d,f='none',s=ink,w=1.8,a='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${a}/>`;
const box=(x,y,w,h,f,s=ink,r=0,sw=1.7,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${a}/>`;
const dot=(x,y,r,f,s=ink,sw=1.6,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${a}/>`;
const txt=(x,y,str,size=23,color=ink,align='middle',extra='')=>`<text x="${x}" y="${y}" text-anchor="${align}" font-family="Manrope,N,Arial,sans-serif" fill="${color}" stroke="none" font-size="${size}" font-weight="700" ${extra}>${str}</text>`;
const wrap=(t,s,attrs='')=>`<g transform="${t}" ${attrs}>${s}</g>`;
const at=(x,y,s)=>wrap(`translate(${x} ${y})`,s);
const state=(id,s)=>`<g data-cmp="${id}">${s}</g>`;
const mul=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pat=k=>`url(#CM-${k})`,stroke=(d,c=ink,w=1.5,a='')=>shape(d,'none',c,w,a);
const dashed='stroke-dasharray="6 5"';
const line=(d,c=ink)=>stroke(d,c,1.65);
const lead=(d,x,y,c=ink)=>line(d,c)+dot(x,y,3.8,c,'none');
const faint=(d)=>stroke(d,ink,1.2,'opacity=".43" stroke-dasharray="9 5 2 5"');
const grad=(name,colors,v=false)=>`<linearGradient id="CM-${name}" x2="${v?'0%':'100%'}" y2="${v?'100%':'0%'}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const scatter=(i)=>{const r=Math.sin(i*17.31+71.71)*39187.9;return r-Math.floor(r)};
const texture=(name,w,h,s)=>`<pattern id="CM-${name}" patternUnits="userSpaceOnUse" width="${w}" height="${h}">${s}</pattern>`;
function materials(n){
 const woods=`<g opacity=".68">${mul(10,i=>stroke(`M-3 ${i*6+4}q20 ${i%2?2:-3} 52 0t53 0t55 0`,i%3?'#a5632b':'#fff4ce',i%4===0?1.45:.75))}${stroke('M6 23q26 0 39-7t30-1t51 4M35 20q21-13 40-2t41 4M28 3Q65 6 110 3M71 55q31-5 78 0','#9a5a21',.9)}<ellipse cx="58" cy="15" rx="7" ry="2" fill="#925321"/></g>`;
 const woodBase=grad('pine',['#ffe3ae','#edba72','#db944a'],true)+grad('sawn',['#fbdfad','#efbc7d','#de9950'])+grad('end',['#d29250','#bc7033','#9b552a'],true)+texture('grain',155,60,woods);
 const wool=n===13?texture('wool',66,58,box(0,0,66,58,'#e1bc68','none')+mul(80,i=>{
  let x=Math.floor(scatter(i)*66),y=Math.floor(scatter(i+93)*58);
  return stroke(`M${x} ${y}q${i%2?3:-3} ${i%13-6} ${i%15-7} ${i%17-8}`,['#b78339','#eccf80','#9c632f','#fff4ba'][i%4],1.2,'opacity=".72"');
 })):''; 
 const osb=n===15?texture('osb',121,103,box(0,0,121,103,'#da9956','none')+mul(92,i=>{
  let x=Math.round(scatter(i)*121),y=Math.round(scatter(150+i)*103);
  return wrap(`translate(${x} ${y}) rotate(${i*67%180})`,shape(`M-12 -3L${10+i%13} -1L${3+i%9} ${i%5+2}L-15 1Z`,['#d08c48','#efd3a0','#ad632e','#f4c37d','#dfaf61','#fddeab'][i%6],'#a55a2c',.4,'opacity=".85"'));
 })):'';
 return woodBase+wool+osb+grad('steel',['#68757a','#b4bdbf','#f7f6e9','#98a7ab','#53616a'],true)+grad('graphite',['#637781','#35454e','#1b3039'])+grad('water',['#95bac3','#cde3dc','#f7f2d3'],true)+grad('tape',['#a6c47c','#72a14f','#4e8346'],true)+texture('hatch',7,7,stroke('M-2 2l4-4M0 7l7-7M5 9l4-4','#724728',1,'opacity=".44"'));
}
function pine(x,y,w,h,vertical=false){
 const panel=box(0,0,vertical?h:w,vertical?w:h,pat('pine'))+box(0,0,vertical?h:w,vertical?w:h,pat('grain'),'none')+line(`M1 1H${(vertical?h:w)-2}`,'#fff1c5');
 return vertical?wrap(`translate(${x+w} ${y}) rotate(90)`,panel):at(x,y,panel);
}
function woodPath(d,shade='pine'){
 return shape(d,pat(shade))+shape(d,pat('grain'),'none');
}
function dim(x,y,w){
 return at(x,y,stroke(`M0 -12v24M${w} -12v24M-8 0H${w+8}M-5 5l10-10M${w-5} 5l10-10`,ink,1.55));
}
const pin=(x,y)=>at(x,y,dot(0,0,4.4,pat('steel'),ink,1)+stroke('M-2 0h4M0 -2v4',ink,1.1));
function board(){
 const piece=wrap('matrix(1 0 -.98387 1 258.5 0)',pine(84,102,240,163))+
  shape('M324 265l160.4-163v80L324 345Z',pat('end'))+stroke('M325 278L483 117M325 303L483 142M332 324L470 184','#edbd7a',1.3)+
  box(84,265,240,80,pat('sawn'))+
  `<clipPath id="CM-endView">${box(85,266,238,78,'#fff','none')}</clipPath><g clip-path="url(#CM-endView)">`+
  mul(22,i=>`<ellipse cx="155" cy="364" rx="${11+i*9}" ry="${8+i*7}" fill="none" stroke="${i%4?'#a86632':'#fff0cb'}" stroke-width="${i%3?1:2}" opacity=".79"/>`)+
  stroke('M89 284l48 2M322 338l-25 -8 -25 -1M193 305l22 -8','#91592e',1.3)+'</g>'+
  line('M86 264H323L483 102','#fff1c9');
 const calliper=box(50,205,15,178,pat('steel'),ink,2)+
  mul(23,i=>stroke(`M51 ${210+i*7}h${i%5?5:11}`,ink,.95))+
  shape('M48 262L47 240H76L117 256L128 264H48Z',pat('steel'))+
  state("jaw",shape('M42 345H128L117 353L78 366H72V378H42Z',pat('steel'))+dot(57,358,7,'#c3c5b9')+line('M54 361l6-6'));
 const tool=box(-55,-85,113,172,'#4226163d','none',19)+
  box(-60,-94,112,173,pat('graphite'),'#1c2c34',18,2.3)+
  box(-59,-94,106,164,'#2d4b5a','#81969b',15,1.4)+box(-50,-82,88,139,'#274764','#162f3a',9,1.1)+
  txt(-6,-60,'WAGNER',17,'#fff9e8')+
  box(-44,-48,76,51,'#c3d3bd','#152d3d',5,4)+txt(-6,-13,'— %',24,'#344748')+
  dot(-27,22,8,'#6c9cac','#95b8c7',1)+dot(15,22,8,'#6c9cac','#95b8c7',1)+dot(-6,22,8,'#e69d55','#eab078',1)+
  txt(-6,49,'ORION 950',14,'#e8f1f0');
 return faint('M84 236v164M324 223v172M34 265H550M36 345H379')+
  shape('M69 347h277l171-168 -41 -31 -272 57Z','#69412728','none')+
  state('peer',shape('M84 265h240l160-163H244Z M84 265v80h240l160-163v-80M324 265v80','#ffe3ae','#8b6033',1.6,dashed)+shape('M84 265h240l160-163H244Z',pat('grain'),'none'))+
  piece+state('beam',stroke('M94 264H322L484 102','#fffbea',4.5,'pathLength="1" stroke-dasharray=".19 1" data-cmp="sheen"'))+
  state('caliper',calliper)+dim(84,379,240)+txt(204,413,'150 × 50 мм',23)+
  state('dims',txt(112,169,'Сечение',22,ink)+lead('M52 183h27v36',79,219))+
  state('sensor',tool)+state('humid',txt(422,51,'Влажность',23,ink,'start')+lead('M554 63H421L383 141',383,141,red)+txt(388,384,'Wagner',20,ink,'start')+txt(388,409,'Orion 950',20,ink,'start')+lead('M312 265L356 374H378',312,265));
}
function insulation(){
 const half=(gap,id)=>{
  const front=pine(0,81,34,221,true)+pine(186,81,34,221,true)+
   shape('M220 81l33-27v220l-33 28Z',pat('end'))+shape('M0 81l33-27h34L34 81Z M186 81l33-27h34l-33 27Z','#eeb773')+
   mul(8,i=>stroke(`M${(i%2?186:0)+3+7*Math.floor(i/2)} ${79-6*Math.floor(i/2)}h34`,i%2?'#b77c40':'#d5954f',.85));
  const batt=shape('M0 81l33-27h152l-33 27Z',pat('wool'))+box(0,81,152,221,pat('wool'),ink,2,1.4)+
   stroke('M0 82q18 -6 38 1t54 -1t58 2M3 300q14 4 35 0t74 -1t36 1','#fff4bd',2.3)+
   mul(9,i=>stroke(`M${2+i*16} 86q-3 48 1 89t0 120`,'#b78539',1.2,'opacity=".42"'));
  const body=shape('M0 302H223L262 274L58 256Z','#75502c38','none')+
   box(10,78,190,224,'#583622')+shape('M34 81l33-27v221l-33 27Z',pat('end'))+
   state(id,batt)+front+
   box(0,302,220,18,pat('pine'))+shape('M220 302l33-28v18l-33 28Z',pat('end'))+
   mul(2,i=>pin(17+i*186,98)+pin(17+i*186,283))+
   at(0,53,box(0,-26,219,22,'#f4d59b',ink,1)+mul(45,i=>stroke(`M${2+i*4.84} -4v-${i%5?7:16}`,ink,1)));
  return body+txt(109,16,'Слой 200 мм',22)+
  (gap?state('gap',stroke('M45 119c-28 25-30 110-11 132s44-8 44-62C79 139 67 106 45 119Z',red,3.9)+stroke('M48 123Q29 121 25 169',red,1.6)+lead('M49 251v77l20 18',49,251,red)):
   state('seal',stroke('M41 117v130',green,4,dashed)+lead('M41 247V324L60 346',41,247,green)))+
   txt(109,371,gap?'Зазор':'Плотно',25,gap?red:green);
 };
 return at(39,37,half(true,'battA'))+at(320,37,half(false,'battB'));
}
function membrane(){
 const side=(prefix,gap)=>{
  const backing=box(4,30,245,290,'#96745438','none')+box(0,24,245,288,'#f5f5ec','#514a3d',1)+
   mul(9,i=>stroke(`M${11+i*27} 26v285M1 ${33+i*34}h242`,'#b6c3b8',.6))+
   shape('M2 249L84 178L54 214Z M125 134L213 25L163 97Z M100 181L168 310L103 223Z M4 98L84 139L54 132Z','#94a3a13d','none')+
   shape('M101 102L70 24L80 77Z M2 311L91 183L33 287Z M120 169L245 92L210 118Z','#fff','none')+
   stroke('M1 81H244M1 276H244','#8795a0',1.3,dashed)+
   txt(13,61,'Tyvek',24,'#b83228','start')+txt(85,60,'AirGuard SD5',20,'#315465','start')+
   txt(123,302,'Tectis Sitko Flex',20,green);
  const ring=dot(105,164,59,'#413732')+dot(105,164,53,'#889a9d')+
   dot(105,164,65,'none','#497c42',30,`stroke-dasharray="${gap?'.79 1':'1 1'}" pathLength="1" transform="rotate(-72 105 164)" opacity=".2"`)+
   dot(105,164,65,'none','#80ab58',26,`pathLength="1" data-cmp="${prefix}band" transform="rotate(-72 105 164)" stroke-dasharray="0 1" stroke-linecap="butt"`)+
   mul(gap?8:10,i=>wrap(`rotate(${-72+i*36} 105 164)`,stroke('M157 164h26','#4f7637',1.1)));
  const pipe=shape('M143 126L195 177L120 252L67 202A53 53 0 0 1 143 126Z',pat('steel'))+
   stroke('M71 131l54 54','#f8f9f5',5)+stroke('M59 151l56 55','#c2d4d6',2)+
   dot(157,214,54,'#d4d4c5')+dot(157,214,46,pat('graphite'))+stroke('M122 232A39 39 0 0 0 190 236','#819398',1.25);
  const trace=stroke('M51 124A70 70 0 0 1 142 104',red,3.2,dashed)+
    lead('M57 118L15 160V326L52 349',57,118,red);
  return backing+ring+pipe+(gap?state('rip',trace):state('loop',lead('M50 124L15 160V326L51 349',50,124,green)))+
   txt(123,370,gap?'Разрыв':'Целый контур',23,gap?red:green);
 };
 return at(38,39,side('a',true))+at(318,39,side('b',false));
}
function osb(){
 const frame=mul(3,i=>pine(81+i*200,64,38,280,true))+pine(71,42,458,23)+pine(71,343,458,23);
 const sheathing=(x,side)=>at(x,0,box(0,81,201,248,pat('osb'))+shape('M0 81l9-7h201l-9 7Z','#efc178')+
  (side?shape('M201 81l9-7v248l-9 7Z',pat('end')):'')+line('M1 82h198','#fff1c9')+
  (side?'':wrap('translate(25 183) rotate(-7)',box(0,0,82,42,'#eacb9540','#483625',4,2)+txt(41,30,'ОСП',26,'#483625'))));
 const fixing=mul(7,i=>state('fix'+i,mul(4,j=>pin([108,287,313,492][j],92+i*37.7))));
 return faint('M299 17V402M47 74H561M42 328h520M82 24V389M518 24V389')+
  shape('M85 67h460v309H85Z','#69412721','none')+frame+
  state('sheetA',sheathing(97,false))+state('sheetB',sheathing(302,true))+
  state('support',box(280,65,39,280,'#ac452616',red,1,1.8,dashed)+
    txt(300,26,'Опора под стыком',22)+lead('M300 36V75',300,75,red))+
  state('nails',stroke('M108 85V324M287 85V324M313 85V324M492 85V324',ink,1.4,dashed))+fixing+
  state('mark',lead('M162 202L63 265v117',162,202)+txt(62,409,'Маркировка',22,ink,'start'))+
  state('fasten',lead('M313 318L373 387h100',313,318)+txt(371,412,'Крепёж',22,ink,'start'));
}

function hardware(){
 function bolt(suffix,len,thread){
  const screw=shape(`M4 -40H19Q22 -19 61 -12H${len-25}L${len+8} 0L${len-25} 12H61Q22 19 19 40H4Z`,pat('steel'))+
   stroke(`M53 -5H${len-22}`,cream,2)+
   mul(thread,i=>{let x=len-35-i*14;return shape(`M${x} -12l6 -6 10 30 -5 6Z`,pat('steel'),ink,1.25)})+
   shape(`M${len-22} -12l3-3 8 23-4 4Z`,pat('steel'),ink,1.1);
  const face=dot(0,0,41,pat('steel'))+dot(0,0,34,'#b6bdba','#7e857d',1.15)+
   shape('M-4-17Q0-25 4-17Q6-12 13-13Q22-13 17-5Q12 0 17 5Q22 13 13 13Q6 12 4 17Q0 25 -4 17Q-6 12 -13 13Q-22 13 -17 5Q-12 0 -17-5Q-22-13 -13-13Q-6-12 -4-17Z','#354752')+
   stroke('M-10 -25L0 -31L10 -25M-10 25L0 31L10 25M-28 -4h5v4h-5v4h5','#4a504f',2);
  return state('side'+suffix,screw)+state('face'+suffix,face);
 }
 return faint('M36 125H562M36 309H562M93 32V403')+
  state('sideOne',at(93,49,dim(0,0,352)+txt(176,-10,'Длина',22)))+
  at(93,125,bolt('A',344,14))+at(93,309,bolt('B',405,24))+
  state('thread',lead('M292 111l44 83h62',292,111,red)+txt(405,202,'Резьба',22,ink,'start')+
   lead('M137 299l45-77h57',137,299,red)+txt(247,230,'Профиль',22,ink,'start')+at(93,392,dim(0,0,413)))+
  state('headlabel',lead('M114 139l84 58h64',114,139,red)+lead('M115 289l83-55h65',115,289,red)+txt(282,223,'Шлиц и маркировка',24,ink,'start'));
}
function windows(){
 const sash=box(0,0,161,199,pat('graphite'),ink,2)+box(8,8,145,183,pat('water'),'#17242c',2)+
   mul(6,i=>at(17+i*23,189,shape('M-8 0l4-12h-3l5-9h-3l5-13 5 13h-3l5 9h-3l4 12Z',i%2?'#9dab85':'#7e957f','none')))+
   shape('M9 88L78 9h20L9 114Z M9 120L106 9h7L9 130Z','#fff7d891','none')+
   box(77,8,7,182,'#364852','#1e303a',1)+box(8,74,145,7,'#364852','#1e303a',1)+
   box(147,96,8,14,'#d7dacc','#344048',1,1)+box(133,100,19,5,'#d7dacc','#344048',2,1);
 const side=(suffix,left)=>{
  const surround=shape('M15 11H207V237H15Z M23 22V229H200V22Z','#e9bf76','#835a33',1.4)+
   box(23,22,177,207,'#283539','#1d292e',1,2);
  const frame=box(3,5,229,260,'#80663b24','none')+
   pine(0,0,19,253,true)+pine(204,0,19,253,true)+pine(0,0,223,15)+pine(0,239,223,15)+surround+
   state('sash'+suffix,sash)+state('shut'+suffix,stroke('M20 18H204V233H20Z','#fffac9',2.7,dashed))+
   state('trim'+suffix,box(-2,-2,227,257,'none','#fff0d1',1,15)+box(-10,-10,243,273,'none',ink,2,1.9)+box(6,6,211,241,'none','#805e3d',0,1.4))+
   box(-13,258,249,12,pat('pine'),ink,1)+shape('M-13 258l10-8h227l12 8Z','#fbe6bc');
  return frame+txt(111,321,left?'Отдельно':'Включены',24,left?red:green);
 };
 return at(48,84,side('A',true))+at(329,84,side('B',false))+txt(300,38,'Откосы',24)+
  lead('M235 30H156V78',156,78)+lead('M365 30H441V78',441,78);
}

function roof(){
 const panel=(dx,dy)=>at(dx,dy,shape('M0 155L61 0H245L184 155Z',pat('graphite'))+
  shape('M7 151l34-87q21 -12 42 -3q22 -19 55 -5q22 -5 72 14l-32 77Z','#f3f9f718','none')+
  mul(5,i=>at(i*45+2,0,shape('M0 155L61 0v-6L0 149Z','#5b6e74')+stroke('M1 149L62 -6','#dbe2dd',1.4)))+
  shape('M0 155H184v9H0Z','#222e36'));
 const chimney=shape('M94 17H144V164H94Z','#bf7854')+shape('M144 17l17-10v143l-17 14Z','#8f543c')+
  mul(9,i=>at(94,35+i*15,stroke('M0 0H50l16-10M'+(i%2?17:32)+' 0v-14','#f3d5ac',1.5)))+
  shape('M87 10H151V25H87Z','#516066')+shape('M151 10l17-9v14l-17 10Z','#263a43')+
  shape('M87 10l17-9h64l-17 9Z','#a6b1ae')+shape('M98 8l9-4h46l-8 4Z','#36474c','none');
 const side=(suffix,left)=>{
  const frame=shape('M0 245L61 90H245L184 245Z',pat('sawn'))+
    shape('M184 245V263L245 108V90Z',pat('end'))+
    pine(0,245,184,18)+mul(4,i=>at(i*45+5,0,shape('M0 242l61-155h16L16 242Z','#d8994f')))+
    state('roof'+suffix,panel(0,68)+chimney+shape('M82 182l12-16v-20l51 1 16-11 14 10-16 37Z',pat('steel'))+
    stroke('M94 165h51l15-12M145 165l13 17','#45545c',1.5));
  return frame+(left?
   state('query',dot(122,145,29,cream,red,2.3)+txt(122,157,'?',34,red)):
   state('drain',stroke('M80 55Q50 105 37 158l-13 36M17 174l7 20 18-11M207 52Q190 94 175 137l-18 57M150 176l7 18 19-10','#9ee5f5',3.5)+stroke('M49 259l14-32L93 150M78 162l15-12 4 20M136 255l27-69M149 192l14-6 2 15',blue,3.7)))+
   txt(122,326,left?'Где это учтено?':'Узел описан',22,left?red:green);
 };
 return at(34,70,side('A',true))+at(322,70,side('B',false));
}
function fit(){
 const plank=woodPath('M24 169L75 120H374L323 169Z','sawn')+shape('M247 331L323 169L374 120L295 281Z',pat('end'))+
  woodPath('M24 169H323L247 331H24Z')+shape('M24 331H247V345H24Z',pat('end'))+stroke('M25 171H321','#fcedc9',2.2);
 const mate=woodPath('M323 169L374 120H573L522 169Z','sawn')+
  woodPath('M323 169H522V331H247Z')+shape('M522 169L573 120V294L522 345Z',pat('end'))+
  shape('M247 331H522V345H247Z',pat('end'))+stroke('M324 171H521','#fcedc9',2.2);
 const graphite=shape('M0 0l-10-32h20Z','#ffe1a9')+shape('M-3-11l3 11 3-11Z','#343231')+box(-10,-140,20,108,'#b53623',ink,1)+
  shape('M-5-140H3V-33H-5Z','#e8653b','none')+line('M-9-132h18','#fff3d1');
 const square=wrap('translate(323 169) rotate(25)',shape('M-182 0H8V200Z M-111 24L-18 124V24Z',pat('steel'),ink,1.6,'fill-rule="evenodd"')+box(-189,-8,203,12,'#35444f',ink,1)+mul(25,i=>stroke(`M8 ${8+i*7}h-${i%5?7:15}`,ink,1)));
 return faint('M22 169H578M29 330H558M226 375L362 85')+
  shape('M24 345l42 13h471l48-58-61-22Z','#6c44252a','none')+
  plank+state('glow',stroke('M248 332L324 170L374 121','#fee37b',17)+stroke('M248 332L324 170L374 121','#fffdf1',9))+
  state('joint',mate)+
  state('marking',square+stroke('M323 169L247 331',red,3.6,'data-cmp="lead" pathLength="1" stroke-dasharray="1"'))+state('pencil',graphite)+
  state('before',txt(300,60,'Первая примерка',25)+lead('M299 75l90 55 -95 107',294,237,red))+
  state('line',txt(113,80,'Разметка',24)+stroke('M115 92v32l54 50',ink,1.5))+
  state('after',txt(300,60,'После подгонки',25)+lead('M300 74L391 129L292 236',292,236,green))+
  dim(25,378,496);
}
const plates=[board,insulation,membrane,osb,hardware,windows,roof,fit];
const titles=['Влажность и сечение доски','Зазор у стойки','Герметизация трубы','Опоры под листами ОСП','Сравнение крепежа','Откосы и монтажный шов','Примыкание к трубе','Подгонка деталей'];
export function compare(n){
 const i=Number(n)-12;
 if(!plates[i])return '';
 return ('<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 600 450" role="img" aria-label="'+titles[i]+'" stroke-linecap="round" stroke-linejoin="round"><defs>'+materials(i+12)+'</defs>'+plates[i]()+'</svg>').replaceAll("CM-","CM-"+n+"-");
}

export function moveCompare(root,n,p){
 const k=(a,b)=>{let r=Math.max(0, Math.min(1,(p-a)/(b-a)));return r*r*(3-2*r)};
 const set=(key,attr,val)=>root.querySelector('[data-cmp="'+key+'"]')?.setAttribute(attr,val);
 const alpha=(key,a)=>set(key,'opacity',a);
 const tx=(key,t)=>set(key,'transform',t);
 const shift=(key,x,y=0)=>tx(key,'translate('+x+' '+y+')');
 switch(+n){
 case 12:{
  let v=k(0,.4),sensor=k(.4,.87);
  shift('peer',52*(1-v),-42*(1-v));alpha('peer',.82*(1-v));
  alpha('dims',k(.08,.26));shift('caliper',-30*(1-v));shift('jaw',0,28*(1-v));
  tx('sensor','translate('+(407-sensor*86)+' '+(124+sensor*69)+') rotate('+(15+sensor*8)+') scale(1 .91)');
  alpha('sensor',sensor);alpha('humid',k(.72,.98));alpha('beam',k(.23,.42)*(1-k(.73,.8)));
  set('sheen','stroke-dashoffset',.19-k(.22,.81)*1.1);break;
 }
 case 13:{
  const v=k(.24,.84);
  shift('battA',53);shift('battB',46-12*v);
  alpha('gap',k(.02,.42));alpha('seal',k(.62,.93));break;
 }
 case 14:{
  const v=k(.07,.82);
  set('aband','stroke-dasharray',(.1+.69*v)+' 1');set('bband','stroke-dasharray',(.1+.9*v)+' 1');
  alpha('rip',k(.46,.75));alpha('loop',k(.71,.98));break;
 }
 case 15:{
  const v=k(0,.38);
  shift('sheetA',-55*(1-v));shift('sheetB',48*(1-v));
  alpha('mark',k(.02,.14)*(1-k(.38,.58)));
  alpha('support',k(.12,.46));alpha('nails',k(.4,.56));
  for(let i=0;i<7;i++)alpha('fix'+i,k(.48+.055*i,.56+.055*i));
  alpha('fasten',k(.77,.98));break;
 }
 case 16:{
  const a=Math.PI*.5*k(.08,.87),c=Math.cos(a),s=Math.sin(a);
  for(const suffix of ['A','B']){
   tx('face'+suffix,'scale('+(c*.77+.23)+' 1)');tx('side'+suffix,'scale('+Math.max(.002,s)+' 1)');alpha('side'+suffix,k(.08,.18));
  }
  alpha('headlabel',1-k(.09,.38));alpha('thread',k(.59,.9));alpha('sideOne',k(.65,.91));break;
 }
 case 17:{
  const close=k(.04,.43),trim=k(.46,.89);
  for(const suffix of ['A','B']){
   tx('sash'+suffix,'translate(31 26) matrix(' +(.58+.42*close)+' '+(-.068*(1-close))+' 0 1 0 0)');
   alpha('shut'+suffix,k(.27,.48));alpha('trim'+suffix,suffix==='A'?1-trim:1-.74*Math.sin(trim*Math.PI));
   shift('trim'+suffix,(suffix==='A'?-1:1)*26*Math.sin(trim*Math.PI));
  }break;
 }
 case 18:{
  const open=k(.06,.68);
  for(const suffix of ['A','B'])shift('roof'+suffix,0,-56*open);
  alpha('query',k(.48,.88));alpha('drain',k(.57,.96));break;
 }
 case 19:{
  let open=k(.17,.4),back=k(.72,.93),draw=k(.36,.68),mark=k(.25,.36)*(1-k(.65,.76));
  tx('joint','translate('+(11+13*open-24*back)+' '+(-6*open+6*back)+') rotate('+(3*(1-open))+' 323 169)');
  alpha('glow',1-back);alpha('marking',mark);alpha('pencil',mark);set('lead','stroke-dashoffset',1-draw);
  tx('pencil','translate('+(323-76*draw)+' '+(169+162*draw)+') rotate(33)');
  alpha('before',1-k(.18,.32));alpha('line',mark);alpha('after',k(.8,.98));break;
 }
 }
}


