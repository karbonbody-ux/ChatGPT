// A pencil-and-ink ledger. Every drawing is a function of scroll position.
const ink='#2f3636', pine='#efc58e', brown='#b07344', warm='#ffe4b2', red='#bb4026',
      sage='#478071', paper='#fff9e9', ice='#c5d9dc', blue='#517780';
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,fill='none',stroke=ink,w=2,x='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${x}/>`;
const rect=(x,y,w,h,f='none',s=ink,l=2,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${l}" ${a}/>`;
const dot=(x,y,r,f=ink,s='none',l=1,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${l}" ${a}/>`;
const say=(x,y,msg,sz=23,c=ink,anchor='middle',more='')=>`<text x="${x}" y="${y}" font-family="Manrope,N,sans-serif" font-size="${sz}" fill="${c}" font-weight="700" text-anchor="${anchor}" ${more}>${msg}</text>`;
const g=(children,t='',id='',attrs='')=>`<g ${t?'transform="'+t+'"':''} ${id?'data-e="'+id+'"':''} ${attrs}>${children}</g>`;
const ref=(n,s)=>`url(#ez${n}-${s})`;
const tr=(x=0,y=0)=>`translate(${x} ${y})`;
const size=(s,x=0,y=0)=>tr(x,y)+' scale('+s+')';
const reg=(x,y)=>path(`M${x-9},${y}h18m-9,-9v18`,'none',blue,1.1);
const dash='stroke-dasharray="5 5"';
function defs(n){
 const pat=(k,w,h,s)=>`<pattern id="ez${n}-${k}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${s}</pattern>`;
 return '<defs>'+
 pat('hatch',8,8,path('M-1 1L1 -1M-1 9L9 -1M7 9L9 7','none','#744324',1,'opacity=".4"'))+
 pat('wood',180,55,rect(0,0,180,55,pine,'none')+path('M-4 5Q31 5 57 8T122 5Q140 3 184 5M-4 9C90 12 66 18 102 13S168 9 184 9M-4 21C25 21 45 18 63 23S80 28 113 24S154 19 184 21M-4 25C28 26 45 20 55 25S83 35 102 31S150 23 184 25M-4 38C27 35 82 42 113 36S152 38 184 38M-4 45C23 38 78 48 89 43S141 41 184 45M-4 51Q27 46 87 50T184 51M55 18c26 -5 45 2 33 4S66 21 55 18zm12 0q25 0 9 2zM134 31q16 -6 32 -1q-8 3 -32 1','none',brown,1,'opacity=".66"')+
 path('M3 12q22 0 51 2M80 4h54M110 49l34 -1M128 24l30 -3M6 32q43 -6 61 -1','none',warm,1.6))+
 pat('osb',54,50,rect(0,0,54,50,'#d9ac76','none')+path('M0 4L13 15 2 9M20 4L11 16 23 10M26 6L52 2 46 8M31 10L37 31 41 24M50 12L42 18 53 19M20 19L10 39 21 27M23 15L26 26 29 17M1 23L9 25 8 32M12 45L34 38 22 43M26 28L20 31 35 34M42 33L53 24 45 39M37 35L38 48 32 46M1 34L9 43 2 48M43 44L52 46 48 39','#f6d399',brown,.8))+
 pat('mesh',8,8,rect(0,0,8,8,'#efede6','none')+path('M0 4H8M4 0V8','none','#9eaaa4',.75))+
 pat('snow',40,66,dot(5,6,2.5,paper)+dot(25,23,1.7,paper)+dot(8,47,1.8,paper)+dot(31,63,2.3,paper))+
 '</defs>';
}
function ledger(n,label){
 return path('M40 364H560M40 431H560','none',blue,1.1,'opacity=".58"')+
  path('M98 357v81','none',red,1.4,'opacity=".52"')+
  rect(55,384,24,24,'none',ink,1.6)+
  path('M56 394l9 10 23 -28','none',red,4,'pathLength="1" stroke-dasharray="1" data-e="tick"')+
  say(118,404,label,24,ink,'start')+
  path('M118 414q163 -5 348 -2q-77 0 -174 5','none',red,1.8,'pathLength="1" stroke-dasharray="1" data-e="line"');
}
function pencil(){
 return path('M0 0L22 -9H167V9H22Z',red,ink,1.6)+path('M22 -8H154V-3H23Z','#e37445','none')+
  path('M22 4H154V8H22Z','#86251e','none')+rect(154,-9,14,18,'#d3bd99',ink,1.5)+
  path('M158 -8V8M163 -8V8','none','#9c805f',1.5)+path('M168 -9h11q6 0 6 9t-6 9h-11z','#f28b70',ink,1.5)+
  path('M0 0L22 -9 19 -4 23 0 19 4 22 9Z',warm,ink,1.1)+path('M0 0L7 -2V2Z',ink);
}
function doublePane(n,w=220,h=160){
 return rect(0,0,w,h,ice,ink,2)+rect(7,7,w-14,h-14,'none',blue,1.4)+
  path('M23 74l49 -51m-44 57 24 -25m-20 34 37 -38m79 78 43 -45m-37 50 17 -17','none',paper,3)+
  rect(w/2-6,0,12,h,'#72939a')+rect(0,h-2,w,5,blue,ink,1);
}
function windowPlan(n){
 const wood=ref(n,'wood');
 const side=rect(-29,-16,15,236,wood)+rect(-14,54,14,166,wood)+
  path('M-18 2v119m9 -39v31m-13 38v55','none',brown,1.5)+
  path('M-29 31h15v20h-15z',ref(n,'hatch'),'none')+
  path('M-42 -50V-9M-35 -39H13M-49 -31L-35 -46','none',blue,1.2);
 const still=rect(88,54,424,16,wood)+rect(88,290,424,18,wood)+
  [96,127,457,488].map(x=>rect(x,70,15,220,wood)).join('')+
  g(rect(89,72,422,216,ref(n,'hatch'),'none')+rect(195,123,210,145,paper,red,1.4,dash),'','','opacity=".55"')+
  rect(192,70,216,54,'none',blue,1.6,dash)+
  path('M183 70v220M417 70v220M190 70v220M410 70v220M186 264h229M311 70V29M67 70H542M67 290H542','none',blue,1.3,dash)+
  path('M71 54V308M62 54h18m-17 254h18M64 61l14 -14M64 315l14 -14','none',blue,1.2)+
  reg(95,32)+reg(507,32)+reg(109,329)+reg(491,329);
 const span=rect(-115,0,230,53,wood)+rect(-115,43,230,10,ref(n,'hatch'),ink,1.3)+
  path('M-115 21H115','none',ink,1.4)+rect(-115,194,230,16,wood)+
  g(doublePane(n,220,132),tr(-110,57))+
  path('M-155 261H155M-38 261l21 -6v12zM38 261l-21 -6v12z','none',red,2.2)+
  path('M-115 255l-11 12m241 -12l-11 12M-110 270v-39m220 39v-39','none',red,1.8);
 return still+g(span,tr(300,70),'span')+
  g(side,tr(185,70),'west')+g(side,tr(415,70)+' scale(-1 1)','east')+
  g(pencil(),tr(429,123)+' rotate(-35)','pencil')+ledger(n,'Расчёт и проработка узла');
}
function materials(n){
 const wood=ref(n,'wood');
 // A small axonometric wall panel. Projected plane basis (1,-.31), (0,1).
 const plane=(f,d,edge,inner)=>g(
  path(`M0 0l${d} ${d*.60}v213l${-d} ${-d*.6}Z`,edge)+
  path(`M0 0h131l${d} ${d*.60}h-131Z`,warm)+
  rect(d,d*.6,131,213,f)+g(inner,tr(d,d*.6)),'skewY(-17)');
 const layers=[
  g(many(3,i=>g(path('M0 10l8 6v193l-8 -6Z',brown)+rect(8,16,14,193,wood)+
    path('M12 28v88m6 16v66','none',brown,1.5),tr(i*55,0)))+
   path('M0 0h124l9 6H9L0 0v13l9 6V6Z',warm)+rect(9,6,124,13,wood)+
   path('M0 195h124l9 6H9L0 195v13l9 6v-13Z',warm)+rect(9,201,124,13,wood),'skewY(-17)'),
  plane(ref(n,'osb'),9,brown,path('M14 0V212M106 0V212','none',ink,1.3,dash)),
  plane(ref(n,'mesh'),3,'#c1b9a6',path('M0 110h131','none',blue,1.6,dash)),
  g(rect(0,97,135,28,sage)+path('M3 103H132M3 119H132','none','#99bc96',1.3)+many(7,i=>path(`M${7+i*18} 108l6 3 -6 3`,'none',paper,1.7)),'skewY(-17)'),
  g(many(4,i=>g(path('M0 0l45 16 -19 -14z','#7b8181',ink,1.5)+path('M4 0l4 -8 12 4 -6 9z','#acb5b2',ink,1.2)+dot(3,0,6,'#bbc0bc',ink,1.5)+path('M-1 -3l7 6M4 -4L1 4M20 1l-3 4m8 -2l-3 4m9 -2l-3 4m9 -1l-3 4','none',ink,1),tr(60,43+i*43))))];
 const rows=[['Доска','м³'],['ОСП','лист'],['Мембрана','м²'],['Лента','м'],['Крепёж','шт.']];
 return path('M34 292l132 -40 123 32 -137 41z','#8a684b','none',0,'opacity=".12"')+
  path('M24 78l261 67M24 294l260 66M156 36l146 34','none',blue,1.3,dash)+
  layers.map((layer,i)=>g(layer,tr(60+i*8,80+i*2),'mat'+i)).join('')+
  rows.map(([label,unit],i)=>g(
   path('M0 12H242','none',blue,1.2,'opacity=".5"')+dot(-10,-6,4,red)+
   say(6,0,label,22,ink,'start')+say(239,0,unit,21,blue,'end'),
   tr(330,93+i*52),'row'+i)).join('')+
  ledger(n,'Материалы по ведомости');
}
function stock(n){
 const wood=ref(n,'wood');
 const pack=many(6,i=>rect(0,i*30,305,30,wood,ink,1.6))+
  many(9,i=>path('M-6 -6h315','none',ink,.75,'opacity=".25" transform="translate(0 '+i*22+')"'))+
  many(6,i=>g(rect(305,0,48,30,warm,ink,1.6)+path('M308 29q8 -39 42 -18M312 28q9 -33 36 -13M318 28q5 -20 29 -9M325 28q6 -19 22 -5','none',brown,1),tr(0,30*i)));
 const band=rect(0,-9,17,199,sage)+rect(0,-9,17,199,ref(n,'hatch'),'none')+path('M3 -5v189','none',paper,1.3,dash)+
  rect(-6,74,30,26,ice,ink,1.8)+rect(-2,79,22,16,sage,ink,1.4)+rect(-2,85,22,4,ice,ink,1.3);
 const cover=path('M0 0H348L330 15V189L34 200 13 188 9 33Z','#8aa2a0')+
  path('M0 0h348l-18 15L13 28ZM10 32l23 33 1 135 -21 -12Z','#648885')+
  path('M22 22Q76 16 136 28L221 22 290 19M54 185l109 -4 160 -2M284 21l-9 32 -20 23M59 28l6 13 57 7','none','#c1dad3',3.2)+
  path('M8 9h329M23 30l9 148m15 14 275 -10','none',ink,1.2,dash)+
  many(8,i=>dot(37+40*i,15,3,paper,ink,1.2))+path('M289 19l5 116 -12 47M35 49l-5 28 3 53','none',ink,1.4);
 return path('M70 306H523M129 318H447','none',blue,1.2,dash)+reg(63,39)+reg(533,39)+
  g(rect(9,10,360,182,'#885a34','none',0,'opacity=".14"')+rect(25,-16,34,222,brown)+rect(244,-16,34,222,brown)+pack+
   g(band,tr(53,0),'strapA')+g(band,tr(237,0),'strapB')+g(cover,tr(0,0),'cover'),
    'translate(110 112) rotate(-9)')+
   g(many(54,i=>path('M'+(51+(i*83)%504)+' '+(5+(i*89)%249)+'l-8 19','none',blue,1.4)),tr(),'drops')+
   ['Разгрузка','Сортировка','Укрытие'].map((s,i)=>g(say(0,0,s,22)+path('M-39 8l81 1','none',red,2.2,'stroke-dasharray="1" pathLength="1" data-e="sl'+i+'"'),tr([113,300,486][i],348))).join('')+
  ledger(n,'Подготовка древесины');
}
function craft(n){
 const wood=ref(n,'wood'), hatch=ref(n,'hatch');
 const square=path('M0 0H-184L0 184Z','#86a2a4')+
  path('M-28 27H-115L-28 113Z',wood,ink,2.2)+
  rect(-198,-13,225,14,'#425658')+rect(-4,0,4,183,'#c2cfce',ink,1.3)+
  many(17,i=>path(`M-5 ${5+i*9}h${i%5===0?-16:-9}`,'none',ink,1.3))+
  many(15,i=>path(`M${-18-i*10} 0v${i%5===0?14:9}`,'none',ink,1.4))+
  dot(-13,148,5,wood,ink,1.4);
 const blade=dot(0,0,60,'#ccd3cd')+
  many(25,i=>path('M-9 -59L7 -70 5 -58','#ccd3cd',ink,1.6,'transform="rotate('+14.4*i+')"'))+
  dot(0,0,53,'none',blue,1.1)+dot(0,0,19,paper,ink,2)+
  dot(0,0,11,'#adb9b9',ink,1.5)+dot(0,0,4,ink)+
  many(6,i=>g(dot(0,-38,5,'#425658')+path('M0 -38Q6 -41 4 -51','none',ink,1.5),'rotate('+i*60+')'));
 const cowl=path('M-67 -23C-44 -100 47 -97 71 -22L69 -11H47C23 -47 -29 -45 -49 -10L-70 -10Z',red)+
   path('M-35 -62L-33 -79Q-30 -88 -21 -88H39L54 -62L39 -57L30 -71H-17L-18 -63Z',ink)+
   path('M-58 -22C-36 -87 37 -87 61 -20','none','#ffb875',2.8)+
   many(4,i=>path('M'+(-8+7*i)+' -60l-3 14','none',ink,2))+
   path('M-68 -19h21M43 -19h25','none',ink,3);
 const left=path('M42 117H327L258 265H42Z',wood)+rect(42,265,216,15,brown)+
   rect(42,265,216,15,hatch,'none')+
   path('M120 195q25 -5 51 4t47 -3q-21 16 -57 5t-34 -4M203 135l95 3M49 251q58 -3 125 -1M85 208q-15 4 -32 1M207 224l50 -4','none',brown,1.6)+
   path('M114 194q-25 2 -46 -1M169 227q38 -1 69 3M184 154l55 -4','none',warm,1.5);
 const right=path('M327 117H542V265H258Z',wood)+rect(258,265,284,15,brown)+rect(258,265,284,15,hatch,'none')+
   path('M333 120l-66 141','none',warm,2)+path('M370 173l62 -2M460 160q47 -7 73 1M310 243q31 3 56 -1M432 223l65 -4','none',brown,1.7);
 const rule=many(32,i=>path(`M${79+14*i} 313v${i%8===0?17:7}`,'none',ink,1.4))+
  path('M60 313H536','none',ink,1.7)+path('M60 313H536','none',red,4,'data-e="hours" pathLength="1" stroke-dasharray="1"');
 return reg(44,56)+reg(558,56)+path('M28 117H563M27 265H567','none',blue,1.3,dash)+
  left+g(right,'','right')+
  path('M326 117L259 265','none',red,3.3,'data-e="stroke" pathLength="1" stroke-dasharray="1"')+
  g(square,tr(327,117)+' rotate(25)','square')+
  g(pencil(),tr(327,117)+' rotate(-30)','lead')+
  g(blade,tr(327,117),'blade')+g(cowl,tr(327,117),'cowl')+
  many(17,i=>g(path('M0 0q3 -6 10 -5q-7 2 -8 9Z',warm,brown,.9),'','chip'+i))+
  rule+ledger(n,'Разметка, рез и подгонка');
}
function photos(n){
 const wood=ref(n,'wood');
 const plan=rect(78,50,456,261,'none',blue,1.7)+rect(88,60,436,241,'none',blue,1.4)+path('M80 45H530M119 54v258M60 316H552M91 23V336M509 24V340M366 37v287','none',blue,1,dash)+
  path('M167 49V32h144v17M266 300v-66h66a66 66 0 0 0 -66 -66M391 50V158H315M203 61v91h25M288 160h164M413 183V294','none',blue,1.7)+
  reg(33,179)+reg(572,179)+dot(278,49,9,paper,red,2)+dot(278,49,3,red)+path('M270 41l-8 -8m22 7 8 -7','none',red,1.9);
 const print=(after)=>{
  const c=after?sage:red;
  return rect(4,6,232,236,'#392714','none',0,'opacity=".1"')+rect(0,0,232,236,paper,ink,1.4)+
   rect(13,13,206,169,wood,ink,1.7)+
   rect(13,13,142,118,ice,ink,2)+
   path('M13 29Q102 22 155 63V13H13Z','#a4bec0','none')+
   path('M24 76l36 -36m-31 43 13 -13M64 66l41 -41m-47 57 63 -64','none',paper,3)+
   path('M13 117H134V13H163V145H13Z',ink)+path('M142 13v112H13M151 13v120H13','none','#758989',2)+
   path('M26 173h180V22','none',brown,1.6)+
   (after?
    path('M13 133H151V13H180V161H13Z',sage,ink,1.3)+path('M13 140H157V13M13 155H173V13','none','#94b794',1.8,dash)+path('M150 133l30 28','none',ink,1.4):
    path('M13 133H122V161H13ZM151 13H180V90H151Z',sage,ink,1.3)+path('M13 140H122M158 13V90M13 155H122M172 13V90','none','#94b794',1.7,dash))+
   rect(13,13,206,169,'none',ink,1.9)+
   path('M162 90C220 84 225 163 164 172C94 182 93 89 178 95','none',c,3.5,'data-e="'+(after?'positive':'negative')+'" pathLength="1" stroke-dasharray="1"')+
   say(116,217,after?'После':'До',24,c);
 };
 return plan+g(print(false),tr(90,79)+' rotate(-6 116 116)','before')+
  g(print(true),tr(338,72)+' rotate(5 116 116)','after')+
  ledger(n,'Проверка и фотоотчёт');
}
function contract(n){
 const wood=ref(n,'wood');
 const tree=(x,y,s)=>g(path('M0 -146L-16 -98 -10 -101 -30 -61 -22 -65 -41 -24 -34 -28 -49 0H51L34 -30 43 -24 22 -65 30 -59 10 -104 17 -99Z','#688680',blue,1.5)+
  path('M0 -145l-15 43 16 -11 14 10ZM-10 -100l-16 33 20 -8 10 -8 18 12 -12 -26M-21 -62l-15 31 23 -9 6 -10 10 9 27 4 -12 -22',paper,'none'),size(s,x,y));
 const winter=rect(36,62,283,230,'#9eb9c6')+
   path('M41 133q59 -61 123 -28t149 0V80H41Z','#b9cdd3','none')+
   tree(111,248,.96)+tree(230,255,1.15)+tree(165,259,.77)+
   path('M38 242Q83 219 153 238T315 235V295H38Z',paper,'none')+
   rect(38,65,277,215,ref(n,'snow'),'none',0,'data-e="flakes"')+
   rect(33,60,287,236,'none',ink,11)+rect(166,61,13,233,ink)+rect(32,129,287,10,ink)+
   rect(24,42,307,15,wood)+rect(25,60,8,235,wood)+
   rect(33,297,301,15,wood)+path('M26 313L15 325h294l23 -12Z',warm)+rect(15,325,294,7,brown)+
   path('M53 228L103 175m-26 44 26 -26M208 125l45 -52M229 116l34 -37','none',paper,2.4);
 const sheet=rect(6,7,258,294,'#442f16','none',0,'opacity=".16"')+
  path('M0 0H258V256L220 294H0Z',paper,ink,1.9)+
  path('M220 294V256H258Z','#dfcfab',ink,1.5)+
  say(126,42,'Договор',25,ink)+path('M19 55h220M19 218h220','none',blue,1.2)+
  path('M24 87H163M24 166H196','none','#e5b763',19,'opacity=".6" pathLength="1" stroke-dasharray="1" data-e="highlight"')+
  say(24,92,'Включено',22,ink,'start')+say(24,171,'Отдельно',22,ink,'start')+
  many(2,j=>many(3,i=>path('M25 '+(107+80*j+i*11)+'h'+[159,207,122][i],'none',ink,1.5)))+
  path('M23 258H181','none',blue,1.4)+
  path('M54 259Q91 202 65 254L112 232Q96 265 129 243Q109 265 151 237L142 248L177 242M54 267L164 250','none',blue,2.2,'data-e="signature" pathLength="1" stroke-dasharray="1"');
 return winter+g(sheet,tr(267,36)+' rotate(-4 127 150)','paper')+
  ledger(n,'Обязательства по договору');
}
const drawings=[windowPlan,materials,stock,craft,photos,contract];
const descriptions=['Перемычка и стойки подстраиваются под ширину проёма','Материалы стены и единицы измерения','Штабель досок под укрытием','Разметка, рез и подгонка деревянной детали','Снимки стыка до и после герметизации','Зимнее окно и перечень работ по договору'];
export function estimate(n){
 const draw=drawings[n-20];
 if(!draw)return '';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="100%" height="100%" role="img" aria-label="${descriptions[n-20]}" stroke-linejoin="round" stroke-linecap="round">${defs(n)}${draw(n)}</svg>`;
}
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>x*x*(3-2*x);
export function moveEstimate(root,n,p){
 if(!root||n<20||n>25)return;
 const stage=(a,b)=>ease(clamp((p-a)/(b-a)));
 const put=(k,a,v)=>root.querySelector('[data-e="'+k+'"]')?.setAttribute(a,String(v));
 const pose=(k,t,o)=>{put(k,'transform',t);if(o!==undefined)put(k,'opacity',o)};
 const draw=(k,a,b)=>put(k,'stroke-dashoffset',1-stage(a,b));
 draw('tick',.68,.84);draw('line',.48,.98);
 if(n===20){
  const q=stage(.08,.84),w=.85+.37*q;
  pose('span',tr(300,70)+' scale('+w+' 1)');
  pose('west',tr(300-115*w,70));
  pose('east',tr(300+115*w,70)+' scale(-1 1)');
  pose('pencil',tr(300+115*w,122+30*stage(.84,1))+' rotate(-31) scale(.86)');
 }else if(n===21){
  for(let i=0;i<5;i++){
   const a=stage(.05,.81),r=stage(i*.13,.28+i*.13);
   pose('mat'+i,tr(63-38*a+i*(7+28*a),80+i*(3+7*a)));
   pose('row'+i,tr(330+15*(1-r),93+i*52),.38+.62*r);
  }
 }else if(n===22){
  const f=stage(.11,.36),c=stage(.50,.82),d=stage(.81,1);
  pose('strapA',tr(53-77*f,-45*f)+' rotate('+(-15*f)+')',1-f);
  pose('strapB',tr(237+105*f,25*f)+' rotate('+(16*f)+')',1-f);
  pose('cover',tr(-32,-14)+' scale(1.2 '+(.01+c*1.04)+')',c);
  pose('drops',tr(12-15*d,30*d),d*.8);
  for(let i=0;i<3;i++)draw('sl'+i,i*.29,.22+i*.29);
 }else if(n===23){
  const a=stage(0,.22),b=stage(.22,.45),c=stage(.45,.77),d=stage(.78,.93);
  pose('square',tr(245+82*a,117)+' rotate(25)',1-stage(.4,.49));
  draw('stroke',.22,.45);
  pose('lead',tr(245+82*a-b*67,117+148*b)+' rotate(-25)',1-stage(.42,.49));
  pose('blade',tr(327-69*c,117+148*c)+' rotate('+(c*540)+')',stage(.42,.50)*(1-stage(.76,.84)));
  pose('cowl',tr(327-69*c,117+148*c)+' rotate(-12)',stage(.42,.50)*(1-stage(.76,.84)));
  pose('right',tr(30*(stage(.66,.84)-stage(.89,1)),8*(stage(.66,.84)-stage(.89,1))));
  for(let i=0;i<17;i++){
   const s=.45+.29*i/17,k=stage(s,s+.22);
   pose('chip'+i,tr(327-69*c+Math.cos(i)*(48+k*71),117+148*c+Math.sin(i)*(45+k*50))+' rotate('+i*83*k+')',4*k*(1-k));
  }
  put('hours','stroke-dashoffset',1-(a+b+c+d)*.25);
 }else if(n===24){
  const q=stage(.36,.84);
  pose('before',tr(134-79*q,79)+' rotate(-6 116 116)');
  pose('after',tr(341-24*q,69)+' rotate(5 116 116)',q);
  draw('negative',.04,.41);draw('positive',.62,.92);
 }else if(n===25){
  const f=stage(.02,.7);
  pose('paper',tr(174+122*f,38)+' rotate('+(-6+10*f)+' 127 150)');
  draw('highlight',.27,.81);draw('signature',.57,.98);
  pose('flakes',tr(0,15*clamp(p)));
 }
}
