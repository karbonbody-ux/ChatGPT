(()=>{
'use strict';
const unit=60,t=(ru,en)=>typeof document!=='undefined'&&document.documentElement.lang==='en'?en:ru;
const kinds={
 table:[4,4,t('Стол','Table')], lounge:[4,3,t('Диван','Sofa')], tree:[2,2,t('Кашпо','Planter')],
 bench:[3,1,t('Скамья','Bench')], duo:[3,2,t('Кресла','Chairs')], herbs:[3,1,t('Травы','Herbs')]
};
const levels=[
 [t('Семейный ужин','Family dinner'),t('Разместите стол на шестерых, скамью и кашпо. Оставьте проход в сад.','Seat six, fit the bench and the planter. Leave a path to the garden.'),15,
 [['table',0,1],['bench',6,1],['tree',7,3]],t('Стол поместился на 15 м². Между кухней и садом остался проход шириной в две клетки.','Six places on 15 m², with a two-square path between the kitchen and garden.')],
 [t('Гости на закате','Sunset gathering'),t('Найдите место для ужина и отдыха. Калитка справа, выход из кухни ближе к левому краю.','Fit a dining area and a spot to relax. The garden gate is to the right of the kitchen door.'),21,
 [['lounge',9,0],['table',0,1],['duo',10,4],['tree',6,0]],t('Обе зоны поместились. Проход можно повернуть, если каждый его участок остаётся достаточно широким.','Both areas fit. A path can turn a corner as long as it stays wide enough.')],
 [t('Утро в саду','Morning in the garden'),t('Вернитесь к 15 м². Совместите отдых и мини-сад, сохранив извилистый путь к калитке.','Back to 15 m². Make room for a reading nook, herbs and a winding garden path.'),15,
 [['lounge',6,0],['duo',0,4],['herbs',4,5],['tree',4,0]],t('Отдельный уголок для отдыха и небольшой сад уместились на компактной площадке.','A quiet reading corner and a small garden fit on one compact deck.')]
];
function gates(n,w){return n===0?[w/2-1,w/2-1]:n===1?[w/2-3,w/2+1]:[1,w-3]}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
// Breadth first search for a continuous two-cell-wide route with right-angle turns.
function route(n,w,items){
 const [a,b]=gates(n,w),queue=[[[a,0]]],seen=new Set();
 while(queue.length){
  const path=queue.shift(),[x,y]=path.at(-1),key=x+','+y;
  if(x<0||y<0||x>w-2||y>4||seen.has(key))continue;
  seen.add(key);
  if(items.some(o=>o&&hit({x,y,w:2,h:2},o)))continue;
  if(x===b&&y===4)return path;
  for(const [i,j] of [[x,y+1],[x-1,y],[x+1,y],[x,y-1]])queue.push([...path,[i,j]]);
 }
 return null
}
// Architectural symbols share the same scale as the drawn boards.
const rect=(x,y,w,h,f,r=0,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+extra+'/>';
const circ=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const line=(d,c,w=1,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
const group=(x,y,c,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+c+'</g>';
const label=(x,y,s)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#fffefa" font-size="22" font-family="Onest, sans-serif" font-weight="530">'+s+'</text>';
const grad=(name,a,b)=>'<linearGradient id="'+name+'" x2=".25" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
const paint=s=>'url(#'+s+')';
const timber=['#bd8456','#ca9163','#ca976a','#cc9768','#c98e61','#cf9c70','#c58c5e'];
function plant(r){return '<use href="#foliage" transform="scale('+r/20+')"/>'}
function foliage(r){
 let s=circ(0,3,r*.86,'#663e2a')+circ(0,0,r*.83,'#d89664')+circ(0,0,r*.70,'#57402b');
 for(let i=0;i<23;i++){
  const size=r*(1.04-i*.023)*(1-.12*Math.sin(i*22));
  s+=group(0,0,'<path d="M0 0 Q'+(-size*.43)+' '+(-size*.32)+' 0 '+(-size)+' Q'+(size*.46)+' '+(-size*.68)+' 0 0" fill="'+['#425b36','#2f553f','#6d8543','#657c4b','#819c4a','#a1b35c'][i%6]+'"/>'+line('M0 0V'+(-size*.84),'#ccdd9a77',1),i*137)
 }
 return s
}
function cushion(x,y,w,h){
 return rect(x,y+3,w,h,'#7f6e57',6)+rect(x,y,w,h,paint('linen'),6,'stroke="#b7a58b" stroke-width="1.5"')+rect(x+3,y+3,w-6,h-6,'none',5,'stroke="#b9a992" stroke-width="1"')
}
function pillow(x,y,a){
 return group(x,y,rect(-13,-12,29,30,'#5138254d',5)+rect(-15,-15,29,29,paint('olive'),5)+line('M-8 -14v27M-4 -14v27M3 -14v27M7 -14v27','#ead9a6aa',1.3),a)
}
function art(k){
 if(k==='tree')return group(60,60,plant(52));
 if(k==='herbs')return rect(2,3,176,54,'#453227',5,'stroke="#a76a45" stroke-width="4"')+[30,69,109,149].map((x,i)=>group(x,30,plant(27),i*31)).join('');
 if(k==='bench')return rect(6,4,168,52,'#67442b',4)+[0,1,2,3].map(j=>rect(5,5+j*13,170,11,paint('oak'),2)).join('')+cushion(13,8,72,42)+pillow(64,29,-10);
 if(k==='duo'){
  const seat=rect(-37,-45,74,88,'#6d4830',8)+rect(-35,-44,70,86,paint('oak'),8)+cushion(-28,-34,56,69)+cushion(-31,-39,62,19);
  return group(48,60,seat,-10)+group(132,60,seat,10)
 }
 if(k==='lounge'){
  const base=rect(9,8,222,90,'#704627',7)+rect(10,5,220,90,paint('oak'),8)+[0,1,2].map(j=>cushion(19+68*j,16,66,70)).join('')+cushion(13,9,214,24)+pillow(45,39,-13)+pillow(194,37,14);
  return base+circ(120,140,36,'#674633')+circ(120,137,35,paint('oak'))+circ(116,135,16,'#f0e2be')+circ(131,149,7,'#faf8e9')+circ(131,149,5,'#733d27')+group(111,126,plant(12))
 }
 const chair=rect(-25,-28,50,59,'#724c33',7)+cushion(-22,-23,44,48)+rect(-26,-28,52,8,paint('oak'),4);
 let s='';
 for(const x of [49,120,191])s+=group(x,44,chair)+group(x,196,chair,180);
 s+=rect(9,62,222,120,'#70492f',9)+rect(9,58,222,120,paint('walnut'),9);
 for(let i=1;i<8;i++)s+=line('M'+(9+i*27.75)+' 60v116','#4f342c44',1);
 for(const x of [49,120,191])for(const y of [84,152]){
  s+=rect(x-27,y-21,54,42,'#a98459',2)+circ(x+1,y+2,17,'#65472e')+circ(x,y,17,'#f6edd9')+circ(x,y,12,'#e4dac1')+circ(x,y,10.5,'#f0e8d6')+line('M'+(x-21)+' '+(y-10)+'v20m42-20v20','#f9e7c4',2);
 }
 return s+group(120,118,plant(17))+circ(88,118,11,'#49634d')+circ(88,118,5,'#233926')+circ(161,119,8,'#deb476')
}
function symbols(){
 return grad('linen','#fbf6e9','#d3c2a9')+grad('walnut','#a06f49','#795234')+grad('oak','#e5b980','#ad7547')+grad('olive','#718161','#354932')+grad('glass','#3b565b','#1f302e')+
 '<g id="foliage">'+foliage(20)+'</g>'+Object.entries(kinds).map(([k])=>'<g id="f-'+k+'">'+art(k)+'</g>').join('');
}
function background(index,w,en){
 const W=w*unit,H=6*unit,[a,b]=gates(index,w),door=(a+1)*unit,gate=(b+1)*unit;
 let seed=97;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 let f=rect(-8,-12,W+18,H+29,'#0f1c1699',9)+rect(-4,0,W+8,H+8,'#6b482e',4);
 for(let i=0;i<30;i++){
  const y=i*12,split=Math.round((.21+rand()*.57)*W);
  for(const [left,right] of [[0,split],[split,W]]){
   f+=rect(left+.6,y+.4,right-left-1.2,11.2,timber[Math.floor(rand()*timber.length)],.6);
   f+=line('M'+left+' '+(y+.8)+'H'+right,'#ffdb9c88',1);
   for(let z=0;z<3;z++){
    const x=left+rand()*(right-left)*.57;
    f+=line('M'+x+' '+(y+4+rand()*5)+'q34 '+(rand()*3-1.5)+' '+(right-x)*.75+' 0','#573e212b',.4+rand()*.74);
   }
   f+=circ(left+4,y+6,1,'#49362599')+circ(right-4,y+6,1,'#49362599')
  }
 }
 f+=rect(-3,-41,W+6,41,'#28302d',2)+rect(-4,-2,W+8,9,'#2c1b1155');
 for(let x=3;x<W;x+=30)f+=rect(x,-39,28,35,paint('glass'),1)+line('M'+x+' -3h28','#e2c89999',1);
 f+=rect(door-65,-52,130,52,'#131a17',3)+rect(door-60,-47,120,47,paint('glass'),3)+rect(door-60,-6,120,6,'#ecce9a')+label(door,-17,en?'Kitchen':'Кухня');
 for(let i=0;i<3;i++)f+=rect(gate-64,363+14*i,128,12,paint('oak'),1);
 f+=label(gate,436,en?'Garden':'В сад');
 for(let j=1;j<w;j++)f+=line('M'+j*unit+' 0v360','#fff2d57d',1.35,'stroke-dasharray="5 5"');
 for(let j=1;j<6;j++)f+=line('M0 '+j*unit+'h'+W,'#fff2d58e',1.35,'stroke-dasharray="5 5"');
 for(let n=0;n<2;n++){
  let leaves='';
  for(let j=0;j<27;j++){
   const x=10+rand()*W*.21,y=rand()*363;
   if(x>57)continue;
   leaves+=group(-x+4,y,plant(12+rand()*14),rand()*360);
  }
  f+='<g opacity=".8" transform="'+(n?'translate('+W+' 0) scale(-1 1)':'translate(0 0)')+'">'+leaves+'</g>'
 }
 f+=rect(0,0,W,H,'none',2,'stroke="#eed4ae" stroke-width="2"');
 return f
}
function itemGraphic(type,b,ghost=false){
 const item='<use href="#f-'+type+'"/>';
 return group(b.x*60+(b.turn?b.w*60:0),b.y*60,ghost?item:'<g style="filter:drop-shadow(5px 9px 5px rgba(49,28,13,.43))">'+item+'</g>',b.turn?90:0)
}
function outline(b,color='#fff',dash=false){
 return rect(b.x*unit+2,b.y*unit+2,b.w*unit-4,b.h*unit-4,'none',6,'stroke="'+color+'" stroke-width="4" '+(dash?'stroke-dasharray="9 6"':''));
}
function trail(index,w,path){
 const [a,b]=gates(index,w),u=(a+1)*unit,d=(b+1)*unit;
 if(!path)return line('M'+u+' 7v20m'+(d-u)+' 300v28','#a13713',7)+label(u,35,'×')+label(d,350,'×');
 const D='M'+u+' 4 L'+path.map(([x,y])=>[(x+1)*unit,(y+1)*unit].join(' ')).join(' L')+' L'+d+' 360';
 return line(D,'#244b3c2e',119,'stroke-linejoin="miter"')+line(D,'#4c3e2866',5)+line(D,'#fffbe3',4,'class="trace" stroke-linecap="round" stroke-dasharray="3 15"')+circ(u,10,7,'#fffbe3')+circ(d,355,7,'#fffbe3')
}

// K + level number + board width code, then three characters per piece.
// x is hexadecimal. y is a row 0–5, the final bit is quarter-turn rotation.
function encode(n,w,items){
 return 'K'+n+(w===10?'s':'l')+items.map(b=>b.x.toString(16)+b.y+(b.turn?'1':'0')).join('')
}
function decode(layout,terrace){
 if(typeof layout!=='string'||layout.length>15||!/^K[012][sl](?:[0-9a-d][0-5][01]){3,4}$/.test(layout))return null;
 const n=Number(layout[1]),w=layout[2]==='s'?10:14,sqm=w*1.5,task=levels[n][3];
 if((terrace!==sqm&&terrace!==String(sqm))||sqm>levels[n][2]||layout.length!==3+task.length*3)return null;
 const items=[];
 for(let i=0;i<task.length;i++){
  const offset=3+i*3,x=parseInt(layout[offset],16),y=Number(layout[offset+1]),turn=layout[offset+2]==='1';
  const [a,b]=kinds[task[i][0]],o={x,y,w:turn?b:a,h:turn?a:b,turn};
  if((turn&&a===b)||x+o.w>w||y+o.h>6||items.some(p=>hit(p,o)))return null;
  items.push(o)
 }
 const path=route(n,w,items);
 if(!path)return null;
 return {n,w,items,path}
}
let serial=0;
window.kbDeckView=(layout,terrace,en=false)=>{
 const data=decode(layout,terrace);
 if(!data)return '';
 const {n,w,items,path}=data;
 const prefix='kbdeck'+(++serial)+'-';
 const label=en?'Deck layout with a clear garden path':'План террасы со свободным проходом в сад';
 const parts='<defs>'+symbols()+'</defs>'+background(n,w,en)+trail(n,w,path)+items.map((b,i)=>itemGraphic(levels[n][3][i][0],b)).join('');
 // Scope definitions per drawing so several family previews can be open at once.
 const markup=parts.replace(/(\.\d{2})\d+/g,'$1').replace(/(id="|href="#|url\(#)([a-z-]+)/g,(_,attr,id)=>attr+prefix+id);
 return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+label+'" viewBox="-75 -64 '+(w*unit+150)+' 522" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:auto;max-height:320px">'+markup+'</svg>'
};
window.KBDeckParts=Object.freeze({kinds,levels,unit,hit,route,rect,circ,group,label,symbols,background,itemGraphic,outline,trail,encode});
})();
