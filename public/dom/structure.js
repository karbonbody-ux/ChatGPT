// Animated ink drawings on a page. Geometry lives in paper coordinates; there are no timers.
const ink='#392f2b', red='#b43b24', blue='#256381', cream='#fffbec', grey='#806f59', steel='#aebbbd', green='#486856', darkWood='#a56439'
const grain='url(#ns-grain)', wood='url(#ns-wood)', felt='url(#ns-felt)', hatch='url(#ns-hatch)', osb='url(#ns-osb)', glass='url(#ns-glass)', metal='url(#ns-metal)', film='url(#ns-film)'
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const attr=x=>Object.entries(x).map(([k,v])=>' '+k+'="'+v+'"').join('')
const path=(d,f='none',s=ink,w=2.1,more='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" '+more+'/>'
const rect=(x,y,w,h,f=wood,s=ink,r=0,sw=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>'
const dot=(x,y,r,f=cream,s=ink,w=1.7)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const text=(s,x,y,sz=21,f=ink,a='middle',b=700)=>'<text x="'+x+'" y="'+y+'" fill="'+f+'" font-size="'+sz+'" font-weight="'+b+'" text-anchor="'+a+'" stroke="none">'+s+'</text>'
const sketch=d=>path(d,'none',grey,1,'stroke-dasharray="6 5" opacity=".66"')
const group=(s,t='',o=1)=>'<g transform="'+t+'" opacity="'+o+'">'+s+'</g>'
const pos=(x,y,s=1)=>'translate('+x+' '+y+') scale('+s+')'
const cut=(x,a=0,b=1)=>Math.min(1,Math.max(0,(x-a)/(b-a)))
const ramp=(x,a,b)=>{let u=cut(x,a,b);return u*u*(3-2*u)}
const shift=(x,y)=>'translate('+x+' '+y+')'
const scaleAt=(x,y,a,b=a)=>shift(x,y)+' scale('+a+' '+b+') '+shift(-x,-y)
const turn=(d,x,y)=>'rotate('+d+' '+x+' '+y+')'
const renderers=[]
let active=[]
function motion(s,fn){
 const i=active.push(fn)-1
 return '<g data-ns="'+i+'"'+attr(fn(0))+'>'+s+'</g>'
}
function trace(d,col=red,w=4,a=.02,b=.95){
 // Absolute lengths supplied by the SVG pathLength attribute.
 return motion(path(d,'none',col,w,'pathLength="1" stroke-dasharray="1 2"'),p=>({'stroke-dashoffset':(1-ramp(p,a,b)).toFixed(4),opacity:p<=a?0:1}))
}
const pop=(s,a,b,x=0,y=0)=>motion(s,p=>{let u=ramp(p,a,b);return {opacity:u,transform:shift((1-u)*x,(1-u)*y)}})
const frame=(x,y,w,h,f=wood)=>rect(x+4,y+5,w,h,'#74513133','none')+rect(x,y,w,h,f)+path('M'+(x+2)+' '+(y+h-2)+'v-'+(h-4)+'h'+(w-4),'none','#ffefc6',1.3)
const v=(x,y,w,h)=>frame(x,y,w,h,grain)
function defs(drawing){
 const pat=(id,w,h,s)=>!drawing.includes('#ns-'+id)?'':'<pattern id="ns-'+id+'" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'">'+s+'</pattern>'
 const grad=(id,cols)=>!drawing.includes('#ns-'+id)?'':'<linearGradient id="ns-'+id+'" x1="0" x2="1" y1="0" y2=".35">'+cols.map((c,i)=>'<stop offset="'+i/(cols.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 const pine=rect(0,0,132,46,'#edbd7d','none')+
  times(11,i=>path('M0 '+(i*4+2)+'q26 '+Math.sin(i)*4+' 61 0t71 0','none',i%2?'#cf8c50':'#ffdaa1',.9))+
  path('M10 18Q36 19 48 15C72 4 79 24 111 18Q87 17 71 22C53 28 46 17 10 18','#dfa261','#b5743c',1)+
  path('M45 18Q61 11 75 18Q61 24 45 18','#aa6635','none')+
  path('M3 36h27m39-4h26m14-22h13','none','#b27741',1)
 const shardColors=['#ddb378','#def0df','#cd985b','#926735','#fbe6b5','#c59561','#a3784e']
 return '<defs>'+
 pat('wood',132,46,pine)+pat('grain',46,132,group(pine,'translate(46 0) rotate(90)'))+
 pat('hatch',9,9,path('M0 9L9 0M-4 4l8-8M5 13l8-8','none','#665740',.8,'opacity=".65"'))+
 pat('felt',60,48,rect(0,0,60,48,'#dda858','none')+times(13,i=>path('M-1 '+(i*4)+'q7 '+(i%2?9:-6)+' 15 0t15 0t15 0t16 0','none',i%2?'#f8d68a':'#b17a40',i%2?2:1))+times(12,i=>path('M'+((i*19)%61)+' '+((i*17)%48)+'l6 -5','none','#ffe4ac',1.5)))+
 pat('osb',71,67,rect(0,0,71,67,'#d0a16a','none')+times(65,i=>group(path('M-11 0L5 -3L13 1L-3 3Z',shardColors[i%7],'#886240',.48),
   shift((i*17)%71,(i*23)%67)+' rotate('+((i*i*41)%180)+')')))+
 pat('film',8,8,rect(0,0,8,8,'#edece2','none')+path('M0 0L8 8M8 0L0 8','none','#aebcbb',.6,'opacity=".5"'))+
 grad('glass',['#9dbfcb','#cee0db','#f6f3db'])+grad('metal',['#859597','#dce4df','#9cabb1','#f3f1df'])+
 '</defs>'
}
const tree=(x,y,k=1)=>group(path('M0 0V-142','none',green,3)+times(5,i=>{let w=15+i*5,h=-163+25*i;return path('M0 '+h+'q-'+(w*.48)+' 23 -'+w+' 38l9 -3 -4 8 18 -6 3 3 10 -4 '+(w-6)+' 5 -7 -9 6 4Q9 '+(h+25)+' 0 '+h, i%2?'#92a383':'#73896e',green,1.7)})+path('M0 -18v-117M-20 -41l20 10 19 -9M-13 -78l13 11 12 -8','none','#485d4a',2),pos(x,y,k),.85)
const sprig=(x,y,s=1)=>group(path('M0 0q-2 -9 -10 -17M0 -1q3 -5 16 -9M2 0l2 -22M8 0l8 -4','none',green,2),pos(x,y,s))
const nail=(x,y,r=6)=>dot(x+1,y+1,r,'#55504a')+dot(x,y,r-1,metal,ink,1)+path('M'+(x-r*.5)+' '+y+'h'+r,'none',ink,1.4)
const arrow=(x,y,deg=0,col=red)=>group(path('M-7 -10L0 0L7 -10','none',col,3.5),shift(x,y)+' '+turn(deg,0,0))
const gable=()=>rect(130,160,340,145,'#f7e7c9')+
  path('M130 160L300 55L470 160Z','#fbf4df')+
  rect(200,191,200,114,glass)+path('M208 257l50 -59M208 283l72 -85M333 267l57 -66','none','#fffbed',4,'opacity=".6"')+
  [130,159,184,403,429,458].map(x=>v(x,161,12,145)).join('')+
  [173,217,260,295,328,371,415].map(x=>{const y=65+Math.abs(300-(x+5))*.60;return v(x,y,10,157-y)}).join('')+
  frame(131,149,338,13)+frame(195,164,209,26)+v(196,190,10,115)+v(393,190,10,115)+
  path('M207 236H393M300 193V304M253 193V304M347 193V304','none','#463e36',5)+
  path('M101 155L300 34L499 155L492 168L300 54L108 168Z',wood)+
  path('M95 151L300 27L505 151','none',ink,7)+
  frame(119,304,362,16)+path('M109 170L300 55L491 170','none','#ab663a',1.2)
function foundation(){
 const fill=path('M59 332L139 327H441L542 332L528 383L507 392L459 389L405 402L355 391L302 401L246 390L176 395L79 384Z','#d4b184','#796346',1.4)+
  path('M59 332L139 327H441L542 332L537 351L401 345L260 356L135 345L65 347Z',hatch,grey,1)+
  times(42,i=>path('M'+(78+(i*89)%439)+' '+(352+(i*17)%32)+'q4 -3 9 0l-5 3Z',i%3?'#af8b64':'#f6d6ab',grey,.8))+
  [141,300,459].map(x=>rect(x-16,320,32,61,metal)+rect(x-30,373,60,14,'#a6a7a0')+rect(x-15,334,30,38,hatch,'none')).join('')
 const supports=[141,300,459].map((x,i)=>trace(i===1?'M300 310V384':'M300 57L'+x+' 155V384',red,3.8,i===1?.54:0,.76)+
  [-1,1].map(dir=>trace('M'+x+' 383l'+dir*39+' 32',red,3,.68,.99)+pop(arrow(x+dir*39,415,-dir*48),.85,1)).join('')).join('')
 return sketch('M84 320H522M300 12V432M137 120V411M461 120V411')+
 tree(84,330,.94)+tree(534,330,1.16)+tree(493,330,.57)+sprig(106,330,.72)+sprig(568,332,.6)+
 motion(fill,p=>({transform:scaleAt(300,321,1,.4+.6*ramp(p,.00,.35))}))+gable()+
 path('M300 56L141 155V318M300 56L459 155V318','none',red,1.8,'stroke-dasharray="5 7"')+supports+
 path('M35 332L108 329M490 329L560 332','none',green,2.6)+
 text('Грунт',52,421,21,grey,'middle',400)
}
function header(){
 const cap=path('M90 147Q85 132 110 124L150 99Q157 88 164 91L211 62Q215 52 223 54L272 23Q300 4 317 16L382 57Q398 53 402 71L477 117Q504 120 512 149L504 150L300 27L96 151Z','#fcfffc','#628392',1.5)
 const weights=[213,300,386].map(x=>{let y=33+Math.abs(x-300)*.6;return trace('M'+x+' '+y+'V145',red,3,.18,.47)+pop(arrow(x,145),.33,.5)}).join('')
 const distribute=[201,398].map(x=>trace('M300 177H'+x+'V296',red,4,.36,.82)+pop(arrow(x,296),.67,.87)).join('')
 const fall=times(18,i=>motion(dot(92+i*23,25+(i*23)%26,i%2?2:3,'#fff','#7ba1b4',1),p=>({transform:shift(-7*p,cut(p*2)*32+9*Math.sin(i+9*p)),opacity:Math.max(0,1-2*p)})))
 return motion(gable()+motion(cap,p=>({opacity:.24+.76*ramp(p,0,.36),transform:shift(0,-4*(1-p))}))+fall+weights+
  rect(196,164,208,26,'#ca4d2540',red,2,2.6)+distribute,
  p=>({transform:shift(0,25+21*p)+' '+scaleAt(300,180,1+0.26*ramp(p,.25,1))}))+
  motion(path('M303 217L466 112H562','none',ink,1.6)+dot(303,217,4,red,cream,1)+text('Перемычка',571,102,21,ink,'end'),p=>({transform:shift(0,21*(p-.82))}))
}
function braces(){
 const panel=v(0,0,18,196)+v(166,0,18,196)+frame(-5,-5,194,20)+frame(-5,182,194,20)+
 [9,175].map(x=>[5,191].map(y=>nail(x,y,6)).join('')).join('')
 const breeze=times(3,i=>motion(path('M14 '+(120+i*29)+'q22 -5 68 0m-10 -7l11 7 -11 6','none',blue,2.5),p=>({transform:shift(16*Math.sin(6*p+i*.6),0)})))
 const diagonal=path('M6 178L165 14H180V28L20 192Z',wood)
 const wind=p=>Math.sin(2*Math.PI*p)*Math.pow(1-p,2)+.23
 return path('M25 320H563','none',grey,2)+path('M40 320H559L553 335H34Z',hatch,'none')+
  sketch('M102 109H286V317H102ZM321 109H505V317H321ZM61 316H556')+
  motion(group(panel,pos(102,116)),p=>({transform:'translate(0 317) skewX('+(-5.5-5.8*wind(p))+') translate(0 -317)'}))+
  breeze+group(pop(diagonal,.23,.57,-12,-10)+panel,pos(330,116))+
  trace('M345 299L506 132',red,3,.35,.85)+pop(path('M505 132v12m0 -12h-12','none',red,3),.72,.85)+
  times(6,i=>motion(group(sprig(0,0,.75+i%3*.16),shift(0,0)),p=>({transform:pos(i<3?35+i*17:467+i*16,319)+' skewX('+(-20-15*wind(p))+')'})))+
  text('Под ветром',210,375)+text('Со связью',427,375)+
  path('M316 85q26 -22 68 0t62 -1q23 -8 8 -20q-10 -7 -16 6','none',blue,2.4)
}
function joint(){
 const timber=path('M78 149L122 122L548 122L504 149Z','#f6cd90')+
 path('M504 149L548 122V238L504 265Z',grain)+frame(78,149,426,116)+
 path('M218 149V48L256 27H389V124L355 149Z',grain)+
 path('M218 48L256 27H389L355 48Z','#ffdaa2')+v(218,48,137,101)+
 path('M355 48L389 27V124L355 149Z',darkWood)+v(218,266,137,113)+
 path('M355 266H389V359L355 379Z',darkWood)
 const plate=path('M156 157H244V85H329V157H418V248H329V326H244V248H156Z',metal)+
 path('M162 164H250V92H323V163H411V242H322V320H250V242H162Z','none','#faf9f1',2.5)
 const points=[[267,107],[305,107],[267,136],[305,136],[181,183],[216,183],[181,220],[216,220],[355,183],[394,183],[355,220],[394,220],[267,271],[305,271],[267,301],[305,301]]
 return sketch('M60 149H534M286 8V400M59 266H543')+timber+
 motion(plate+points.map(([x,y])=>dot(x,y,5,'#5a5349','#38342f',1)).join(''),p=>({transform:shift(-14*(1-ramp(p,0,.22)),0),opacity:.34+.66*ramp(p,0,.2)}))+
 points.map(([x,y],i)=>pop(nail(x,y,9),.18+i*.036,.29+i*.036,-5,-15)).join('')+
 motion(dot(286,201,52,'none','#fff8c7',5),p=>({opacity:Math.sin(cut(p,.74,.99)*Math.PI)*.9,transform:scaleAt(286,201,.3+2.6*cut(p,.74,.99))}))+
 path('M349 205H477L521 287V335','none',ink,1.7)+dot(349,205,4.2,red,cream,1.2)+text('Пластина',553,363,21,ink,'end')
}
function warmth(){
 const seam=motion(rect(374,78,31,290,blue,'none')+times(6,i=>path('M379 '+(98+46*i)+'l21 17 -21 17','none','#a0d8e3',1.7)),p=>({transform:scaleAt(405,78,1-ramp(p,.1,.89),1)}))
 return sketch('M28 73H534M28 373H534M132 21V411M407 21V411')+rect(82,61,373,323,osb)+
 rect(130,71,276,296,'#765332')+seam+
 motion(rect(130,77,245,292,felt,'#936534')+times(9,i=>path('M141 '+(91+31*i)+'q45 9 112 0t104 1','none','#ffefbf',1.1,'opacity=".5"')),p=>({transform:scaleAt(130,77,1+.126*ramp(p,.1,.89),1)}))+
 v(89,42,42,364)+v(405,42,42,364)+frame(81,42,374,34)+frame(81,369,374,34)+
 path('M128 76v291m279 -291v291','none','#644220',3.4)+
 motion(path('M388 111q-9 56 0 136t0 101','none',blue,2.5),p=>({opacity:1-ramp(p,.36,.9)}))+
 times(3,i=>motion(path('M337 '+(166+i*53)+'h45m-8 -7l8 7 -8 7','none',red,3),p=>({transform:shift(ramp(p,.1,.79)*18,0),opacity:1-ramp(p,.65,.88)})))+
 path('M399 135l91 -38h78','none',ink,1.7)+dot(399,135,4,red,cream,1)+text('Стык',568,86,21,ink,'end')+
 pop(path('M488 137l10 11 24 -28','none',green,4),.73,1)+
 pop(frame(72,246,389,23)+frame(72,369,389,23),.52,.79,18,9)+
 pop(group(rect(0,0,100,373,felt,'#996134'),shift(453,269)+' rotate(90)')+
     path('M80 270H452M80 369H452','none','#875831',2),.69,.92,-24,12)+
 pop(path('M397 312H555','none',ink,1.7)+dot(397,312,4,red,cream,1)+text('Второй',562,297,21,ink,'end')+text('слой',562,339,21,ink,'end'),.78,.98)
}
function vapor(){
 const teacup=path('M53 322Q116 349 207 322H53Z',metal)+
 path('M155 261c77 -33 42 49 -6 38v-10c41 1 47 -36 6 -18Z','#eacfa3')+
 path('M67 243Q66 300 92 321H141Q168 299 166 243Z','#718986')+
 path('M67 243C66 225 167 225 166 243S67 261 67 243Z','#efd9aa')+
 path('M74 248Q116 232 159 248Q116 256 74 248Z','#714226')+
 path('M77 263Q80 303 98 314','none','#cfddc7',4)
 const steam=times(3,i=>motion(path('M'+(95+i*22)+' 225q-14 -21 2 -42t1 -48','none','#779398',3.3,'stroke-dasharray="30 10"'),p=>({'stroke-dashoffset':-150*p,transform:shift(4*Math.sin(9*p+i),-p*16),opacity:.7})))
 const signal=times(10,i=>motion(dot(0,0,3+(i%3),blue,'none'),p=>{
 const k=(i*.1+p*1.6)%1
 return {transform:pos(150+260*k,145+Math.sin(k*9+i)*28),opacity:(k>.62?1-.9*ramp(p,.2,.54):.88)*Math.sin(k*Math.PI)}
 }))
 const cloth=group(text('Tyvek',0,0,22,red)+text('AirGuard SD5',0,27,21,blue),shift(386,199)+' rotate(-90)')
 const roller=rect(291,217,170,24,metal,ink,12)+dot(300,229,11,cream)+dot(300,229,5,grey)
 return path('M22 341H251','none',ink,2)+frame(29,335,189,15)+teacup+steam+
 rect(448,46,77,334,felt)+v(485,53,54,320)+rect(539,53,15,320,osb)+
 sketch('M227 46H566M226 380H566')+
 motion(rect(304,46,143,334,film),p=>({transform:scaleAt(304,46,1,.43+.57*ramp(p,.02,.8))}))+
 pop(cloth,.42,.64,0,-12)+
 motion(roller,p=>({transform:shift(0,-31+190*ramp(p,.02,.8))}))+signal+
 text('Внутри',124,389,22,ink)+text('Стена',500,413,21,ink)
}
function tape(){
 const seam=rect(32,65,536,312,film)+path('M33 232L567 231V241L33 245Z','#70685777','none')+
 path('M33 235L568 232','none',ink,2)+
 times(2,i=>group(text('Tyvek',120,129+i*216,25,red)+text('AirGuard SD5',250,129+i*216,22,blue),'',.73))+
 times(2,i=>path('M43 '+(80+i*280)+'H558','none',grey,1.2,'stroke-dasharray="3 7"'))+
 times(4,i=>nail(48+(i%2)*503,96+Math.floor(i/2)*245,4))
 const roll=path('M0 0q52 0 52 -34v-64h-104v64q0 34 52 34','#658a38')+
 path('M-52 -82v58q0 17 52 17Q52 -7 52 -24v-58Z','#6d9c45')+
 path('M-52 -98C-52 -131 52 -131 52 -98S-52 -65 -52 -98Z','#c3d789')+
 path('M-27 -98C-27 -114 27 -114 27 -98S-27 -82 -27 -98Z','#725f3f')+
 path('M-47 -95Q-43 -75 0 -76T47 -95','none','#848f4e',1.4)+
 path('M-49 -63l35 8 50 -2','none','#d2eb9d',2.8)
 const spool=group(roll,'translate(0 7) rotate(36)',1)
 const roller=path('M-31 262v14q0 8 11 8H6v29','none','#293d42',6)+
 path('M-31 262v14q0 8 11 8H6v29','none',steel,2)+
 rect(-41,200,32,68,'#323736',ink,6)+rect(-37,204,4,59,'#808887','none',2)+
 rect(-8,298,28,80,wood,ink,10)+dot(6,364,5,grey)
 const x=p=>97+462*ramp(p,.01,.88)
 return seam+
 times(7,i=>motion(path('M'+(74+i*73)+' 278q-10 -23 0 -39t0 -41l-7 8m7 -8l7 8','none',blue,2.6,'stroke-dasharray="8 5"'),p=>({'stroke-dashoffset':-60*p,opacity:1-ramp(x(p),73+i*73,130+i*73)})))+
 motion(rect(33,209,523,49,'#81ad49','#42642c',0,1.7)+path('M35 213H554M35 253H554','none','#b5d478',2.6),p=>({transform:scaleAt(33,234,(x(p)-33)/523,1)}))+
 times(3,i=>motion(text('SITKO FLEX',118+i*179,241,20,'#294621'),p=>({opacity:ramp(x(p),165+i*179,217+i*179)})))+
 motion(spool,p=>({transform:shift(x(p)-4,231),opacity:1-ramp(p,.58,.70)}))+
 motion(roller,p=>({transform:shift(x(p)-14+22*ramp(p,.9,1),0),opacity:ramp(p,.04,.17)*(1-ramp(p,.92,1))}))+
 text('Tectis Sitko Flex',299,421,23,green)
}
function drop(x,y,s=1){
 return group(path('M0 -15Q-17 5 -5 11Q8 18 10 3Q10 -3 0 -15Z','#6cadd0',blue,1.6)+path('M-4 0q-3 7 4 8','none',cream,2.6),pos(x,y,s))
}
function rainscreen(){
 const weather=times(20,i=>motion(path('M0 0l-11 20','none',blue,1.7),p=>{let t=(i*.29+p*1.1)%1;return {transform:shift(460+i*6-76*t,t*280+33),opacity:Math.sin(t*Math.PI)*.76}}))
 const skin=times(2,i=>group(text('Tyvek',214,136+i*150,23,red)+text('HouseWrap',321,136+i*150,20,blue),'',.8))+
 path('M158 183H392M158 205H392','none',grey,1.1,'stroke-dasharray="5 6"')+path('M158 313H392','none',grey,1.25)
 return tree(513,366,1.18)+tree(557,369,.78)+sprig(475,367)+
 path('M45 382L550 367H579','none',grey,2)+sketch('M39 54H443M56 396V22M390 397V33')+
 rect(56,75,81,281,felt)+v(76,57,47,322)+rect(123,57,271,322,osb)+
 motion(rect(155,62,239,314,film),p=>({transform:scaleAt(155,61,.66+.34*ramp(p,0,.54),1)}))+pop(skin,.23,.54,-8,0)+
 frame(391,57,17,323,grain)+
 weather+motion(drop(385,74,1.13),p=>({transform:shift(67*(1-ramp(p,0,.47)),295*ramp(p,0,.98))}))+
 trace('M411 119q-30 58 -29 116v123',blue,2.5,.15,.94)+
 text('С улицы',494,409,22,ink)
}
function facade(){
 const ribs=[94,250,411].map((x,i)=>pop(v(x,57,28,319),i*.073,.22+i*.06,-7,-13)).join('')
 const boards=[99,210,323].map((y,i)=>pop(frame(80,y,403,38),.22+i*.045,.43+i*.05,24,-5)).join('')
 const nails=times(3,i=>times(3,j=>nail(108+[0,156,317][j],118+i*112,5)))
 const siding=times(4,i=>pop(v(320+i*48,47,48,345)+path('M'+(365+i*48)+' 50V391','none','#8e592e',3),.48+i*.047,.69+i*.045,40,-14))
 const arrows=times(2,i=>motion(path('M'+(159+i*49)+' 316v-160m-8 9 8 -9 8 9','none',blue,2.8,'stroke-dasharray="8 8"'),p=>({'stroke-dashoffset':-110*p,opacity:.63+.37*p})))
 return rect(46,63,400,311,film)+motion(text('Tyvek',346,187,22,red)+text('HouseWrap',346,300,20,blue),p=>({opacity:1-ramp(p,.35,.55)}))+sketch('M33 57H536M33 377H536')+arrows+ribs+
  motion(drop(292,92,.96),p=>({transform:shift(0,319*ramp(p,.23,1))}))+boards+pop(nails,.39,.62)+siding+
  path('M261 124L227 39H123','none',ink,1.8)+dot(261,124,4,red,cream,1)+text('90 × 20 мм',117,34,21,ink,'end')+
  path('M132 389v9h103v-9','none',blue,1.9)+text('Зазор',182,424,21,blue)
}
function floorPlan(){
 const shell=rect(69,72,466,291,'#f7ecd6')+
  path('M69 72H535V363H69ZM290 72V196M290 253V363M412 72V164M412 210V363M463 233H535','none',ink,12)+
  path('M69 72H535V363H69ZM290 72V196M290 253V363M412 72V164M412 210V363M463 233H535','none','#eabe83',7)+
  path('M290 253h-56a56 56 0 0 1 56 -56M412 210h-46a46 46 0 0 1 46 -46','none',grey,1.35)+
  times(2,i=>rect(112+i*35,66+i*291,114,12,glass)+path('M'+(112+i*35)+' '+(72+i*291)+'h114','none',grey,1.2))
 const furnish=rect(92,109,50,171,'#d7c09c',grey,9)+times(3,i=>rect(103,118+i*51,41,49,'#f1d7b8',grey,6,1.3))+
  rect(179,124,72,136,'#e9d9b6',grey,4,1.6)+rect(190,143,48,96,wood,grey,8,1.5)+dot(211,164,9,'#67825e',green)+
  rect(311,86,80,44,wood,grey,0,1.5)+rect(323,90,56,31,cream,grey,4,1.7)+dot(347,101,3,grey)+
  rect(450,82,72,22,wood,grey)+rect(481,108,41,79,'#d4ded9',grey,5)+
  rect(314,277,84,67,'#e0c4a1',grey,3)+rect(320,319,74,21,'#fff9e6',grey,3)+
  rect(467,252,61,94,wood,grey)+rect(472,260,48,72,cream,grey,5)+times(4,i=>dot(486+i%2*22,279+Math.floor(i/2)*35,8,steel,grey))
 return sketch('M33 72H565M33 363H565M69 57V393M535 57V393')+shell+furnish
}
function ventilation(){
 function route(d,x,y,rot,c,a,b){
  return path(d,'none',c,2,'stroke-dasharray="3 7"')+trace(d,c,4,a,b)+
   pop(arrow(x,y,rot,c),b-.16,b)+motion(path(d,'none',cream,1.4,'stroke-dasharray="4 16"'),p=>({'stroke-dashoffset':-110*p,opacity:ramp(p,b-.06,b)}))
 }
 return floorPlan()+route('M163 49V106Q161 209 316 218',316,218,-90,blue,0,.48)+
  route('M201 394V325Q201 276 317 226',317,226,-110,blue,.05,.43)+
  route('M334 219Q426 212 458 143V54',458,54,180,red,.32,.93)+
  route('M334 227Q394 184 434 252Q454 299 566 301',566,301,-90,red,.36,.96)+text('Приток',162,35,22,blue)+text('Вытяжка',459,30,22,red)
}
function plumbing(){
 const key=(x,c,s)=>dot(x,395,6,c,'none')+text(s,x+14,403,20,ink,'start')
 const water='M31 331H267V271H342V248H448V93M342 271V113'
 const heating='M27 320H181V280H152V104H354V265H488'
 const power='M32 346H302V344H420V316H508V146H369V94H155'
 const tap=path('M347 101V64a14 14 0 0 0 -28 0v8h-8v-8a22 22 0 0 1 44 0v37Z',metal,ink,2)+rect(340,91,23,9,metal,ink,2)
 return floorPlan()+path(water,'none',blue,1.5,'stroke-dasharray="4 7"')+trace(water,blue,4,0,.47)+
  trace(heating,red,3.3,.26,.72)+trace(power,'#94701c',3,.47,.94)+
  pop(tap,.1,.26,0,-5)+motion(drop(315,87,.6),p=>({opacity:ramp(p,.18,.36),transform:shift(0,8+18*Math.sin(13*p))}))+
  key(70,blue,'Вода')+key(194,red,'Отопление')+key(390,'#94701c','Электрика')
}
const scenes=[null,foundation,header,braces,joint,warmth,vapor,tape,rainscreen,facade,ventilation,plumbing]
export function structure(n){
 if(!scenes[n])return ''
 active=[]
 const drawing=scenes[n]()
 renderers[n]=active
 return ('<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 600 450" fill="none" font-family="Manrope, N, sans-serif" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+defs(drawing)+drawing+'</svg>').replaceAll('#ns-','#ns'+n+'-').replaceAll('id="ns-', 'id="ns'+n+'-')
}
export function moveStructure(root,n,p){
 if(!renderers[n])return
 p=cut(Number(p)||0)
 root.querySelectorAll('[data-ns]').forEach(el=>{
  const fn=renderers[n][+el.getAttribute('data-ns')]
  if(fn)for(const [k,v] of Object.entries(fn(p)))el.setAttribute(k,v)
 })
}
