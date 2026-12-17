;(function(){
'use strict'
const {item,defs}=window.PlanObjects
const dark='#3a2c25', thin='#6a4b39', copper='#ae3c19', leaf='#627564'
const rect=(x,y,w,h,fill,r=0,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`
const line=(x,y,X,Y,color=dark,sw=1,more='')=>`<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${color}" stroke-width="${sw}" ${more}/>`
const dot=(x,y,r,color,more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${more}/>`
const txt=(x,y,text,size=13,color=dark,more='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-weight="700" font-size="${size}" fill="${color}" ${more}>${text}</text>`
const transform=(x,y,rot,child)=>`<g transform="translate(${x} ${y}) rotate(${rot})">${child}</g>`
const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const floorDefs=`<pattern id="boards" width="137" height="40" patternUnits="userSpaceOnUse">
<path d="M0 0H137 M0 10H137M0 20H137M0 30H137M0 40H137M19 0v10M69 10v10M12 20v10M104 30v10" fill="none" stroke="#bd7740" stroke-opacity=".32" stroke-width=".65"/>
<path d="M26 4h72M36 7h78M90 16h37M25 22h55M65 26h56M17 35h47" stroke="#dda858" opacity=".28" stroke-width=".6"/></pattern>
<pattern id="tiles" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#a9b1a8" stroke-width="1.2"/></pattern>
<pattern id="deck" width="9" height="100" patternUnits="userSpaceOnUse"><rect width="9" height="100" fill="#e5aa6d"/><path d="M1 0V100" stroke="#b8713b" stroke-width=".9"/></pattern>
<pattern id="lawn" width="36" height="27" patternUnits="userSpaceOnUse"><path d="M5 8l2 3 2-4M27 20l2 3 1-3" stroke="#77934e" stroke-width="1" fill="none" opacity=".54"/></pattern>`
function dinner(cx,cy,seats,round){
 let out=''
 const seat=(x,y,a)=>transform(x,y,a,
  rect(-10,-10,20,22,'#d38b45',5,'stroke="#844b2c"')+rect(-9,-6,18,18,'#ffedc0',4,'stroke="#ad693d"'))
 const wood='fill="url(#po-oak)" stroke="#975127" stroke-width="1.2"'
 if(round){
  const r=seats===8?40:seats===6?34:29
  out+=many(seats,i=>transform(0,0,i*360/seats,seat(0,-r-8,0)))+`<circle r="${r}" ${wood}/>`
  out+=many(seats,i=>transform(0,0,i*360/seats,dot(0,-r+10,6.4,'#fff9ea','stroke="#c9b696"')))
 }else{
  const w=seats===8?104:seats===6?82:66
  const n=seats===8?3:2
  const dx=i=>(i-(n-1)/2)*31
  out+=many(n,i=>seat(dx(i),-31,0)+seat(dx(i),31,180))
  if(seats>4)out+=seat(-w/2-7,0,-90)+seat(w/2+7,0,90)
  out+=`<rect x="${-w/2}" y="-24" width="${w}" height="48" rx="5" ${wood}/>`
  out+=many(n,i=>dot(dx(i),-14,6,'#fff9ea')+dot(dx(i),14,6,'#fff9ea'))
  if(seats>4)out+=dot(-w/2+10,0,6,'#fff9ea')+dot(w/2-10,0,6,'#fff9ea')
 }
 return transform(cx,cy,0,out+item('plant',-8,-8,16,16))
}
function stairs(yEnd,desk,show){
 const end=Math.min(215,yEnd-5), n=12
 let body=rect(535,58,57,end-58,'#f4e7cf',1,'stroke="#7a6a56" stroke-width="2"')
 body+=many(n,i=>line(535,58+i*(end-58)/n,592,58+i*(end-58)/n,'#947960',1.1))
 body+=line(563,end-10,563,70,thin,1.6)+line(563,70,558,80,thin,1.5)+line(563,70,568,80,thin,1.5)
 if(desk&&show)body+=rect(529,61,62,64,'#fff6e5',1,'stroke="#916748" stroke-dasharray="3 3"')+item('desk',530,62,60,62,90)
 return body
}
function draw(m,opts={}){
 const {A,Y,B,E,F,H,M,w,t,loft,quiet,split,shop,children}=m
 const {furniture=true,route=false,labels=true,mini=false,highlight='',flip=false}=opts
 const floor=loft&&opts.floor===1?1:0
 const list=m.rooms.filter(r=>r.floor===floor)
 const paint=[],fixed=[],furn=[],walls=[],tags=[],hits=[]
 const add=(...args)=>{if(furniture)furn.push(item(...args))}
 const wall=(x,y,X,T,thick=5)=>walls.push(line(x,y,X,T,dark,thick,'stroke-linecap="square"'))
 function open(x,y,len,rot=0,type='door',direction=1){
  const inner=type==='gap'||type==='slide'||type==='door'
  let ink=rect(0,inner?-3.2:-5.6,len,inner?6.4:11.2,inner?'#f9f2e4':'#fbf9f1')
  if(type==='glass') ink+=line(0,0,len,0,'#85a2a0',3)+line(0,-3.5,len,-3.5,thin,.8)+line(0,3.5,len,3.5,thin,.8)+line(len/2,-4,len/2,4,thin,1.6)
  if(type==='door'||type==='outside') ink+=`<path d="M${len} 0 A${len} ${len} 0 0 ${direction>0?1:0} 0 ${direction*len}" stroke="#96836e" stroke-width="1" fill="none"/>`+line(0,0,0,len*direction,thin,2.4)
  if(type==='slide'||type==='patio') ink+=line(0,-2,len*.56,-2,thin,1.8)+line(len*.44,2,len,2,thin,1.8)
  walls.push(transform(x,y,rot,ink))
 }
 function plate(x,y,text,key,small=false){
  if(!labels||mini)return
  const size=small?11.3:12.5, tw=text.length*size*.595+15
  const active=key===highlight
  tags.push(rect(flip?600-x-tw/2:x-tw/2,y-11,tw,21,active?copper:'#fffdf6',5,'opacity=".95"')+
   txt(flip?600-x:x,y+4,text,size,active?'white':dark))
 }
 for(const r of list){
  const {x,y,width:rw,height:rh,id}=r
  const tile=['bath','entry'].includes(id)
  paint.push(rect(x,y,rw,rh,id==='bath'?'#cde3e3':id==='entry'?'#ede1cc':id==='flex'&&shop?'#f4d3a0':id==='main'||id==='second'?'#f3e3c9':'#f9e3bc')+rect(x,y,rw,rh,tile?'url(#tiles)':'url(#boards)'))
  if(highlight===id)paint.push(rect(x+2,y+2,rw-4,rh-4,'#e6ae5d',0,'fill-opacity=".18" stroke="#b64b25" stroke-width="3"'))
  if(!mini)hits.push(`<g data-room="${id}" tabindex="0" role="button" aria-label="${r.name}, ${window.Planner.area(r.area)}">${rect(x+2,y+2,rw-4,rh-4,'#ffffff',0,'fill-opacity="0" pointer-events="all"')}</g>`)
 }
 function bedroom(x,y,width,height,isUp){
  const reverse=m.swapped
  function place(kind,X,T,W,D,turn=0){
   add(kind,X,reverse?2*y+height-T-D:T,W,D,reverse&&turn%180===0?(turn+180)%360:turn)
  }
  const end=x+width,bottom=y+height
  const area=list.find(r=>r.id==='second')
  place('rug',x+width*.33,y+65,width*.4,72)
  if(children){
   // Sleeping places stay on opposite sides of a common worktop.
   place('single',end-52,y+13,44,100)
   if(children===2)place('single',x+8,y+13,44,100)
   else if(!isUp)place('box',x+9,y+77,36,34)
   if(children===2){
    const part=(width-108)/2
    for(let i=0;i<2;i++)place('desk',x+54+part*i,y+7,part,51)
   }else place('desk',x+13,y+7,width-80,55)
   if(children===2)place('box',end-46,bottom-69,30,28)
  }else{
   place('sofa',end-55,y+18,46,102,90)
   place('coffee',end-102,y+65,30,42)
   place('plant',x+16,y+11,34,34)
   place('shelf',x+57,y+6,54,17)
  }
  place('wardrobe',isUp?x+7:x+91,bottom-33,isUp?width-24:width-99,26)
  plate(x+width/2,y+height*(reverse ? .34 : .66),area.name,'second')
 }
 const extent=floor?[300,0,300,225]:[0,0,600,450]
 let extra=''
 if(floor){
  bedroom(300,0,175,225,true)
  wall(475,0,475,225)
  open(475,54,46,90,'slide')
  fixed.push(stairs(Y,false,false))
  add('plant',561,10,31,31)
  add('bench',484,154,24,58,270)
  plate(536,34,'Холл','upper',true)
 }else{
  // The garden remains outside the measured footprint, even with a roof.
  paint.unshift(rect(-6,-116,612,119,'#d1dfaa',4)+rect(-6,-116,612,119,'url(#lawn)'))
  if(m.deck){
   const x=218-m.deckWidth*.58
   paint.push(rect(x,-106,m.deckWidth,104,'url(#deck)',1,'stroke="#ad855f" stroke-width="2"'))
   if(t[0]===2)fixed.push(rect(x+3,-103,m.deckWidth-6,96,'none',0,'stroke="#81644d" stroke-width="1.7" stroke-dasharray="6 4"')+rect(x+2,-105,7,7,dark)+rect(x+m.deckWidth-9,-105,7,7,dark))
   add('chair',x+10,-69,34,36,270)
   add('coffee',x+45,-64,21,22)
   add('chair',x+m.deckWidth-46,-69,34,36,90)
   plate(220,-85,t[0]===2?'Крытая терраса':'Терраса','yard',true)
  }else{
   paint.push(many(4,i=>rect(198,-111+27*i,43,21,'#f7f5ea',3,'stroke="#b8ae84"')))
   plate(144,-60,'В сад','yard',true)
  }
  if(w[1]){add('play',9,-105,62,59);add('bike',13,-41,60,31)}
  else {add('plant',14,-76,43,43);add('plant',48,-99,27,27)}
  if(w[5])add('tree',482,-114,110,109)
  else {add('plant',542,-73,43,43);add('plant',515,-57,30,30)}
  if(w[5])plate(437,-54,'Яблоня','yard',true)
  else if(w[1])plate(440,-54,'Двор','yard',true)
  if(highlight==='yard')paint.push(rect(-4,-114,608,108,'none',4,'stroke="#b64b25" stroke-width="3"'))
  if(!mini)hits.push(`<g data-room="yard" tabindex="0" role="button" aria-label="Двор и терраса">${rect(-6,-116,612,109,'#ffffff',0,'fill-opacity="0" pointer-events="all"')}</g>`)
  // Shared room. Keep the vertical path between the table and sofa unobstructed.
  add('kitchen',7,9,31,Y-55,270)
  add('fridge',7,Y-45,33,35)
  if(m.bar)add('island',64,7,88,43)
  if(furniture)furn.push(dinner(129,Y*.54+(m.bar?10:0),m.seats,m.round))
  add('rug',A-131,51,119,112)
  if(m.alternate){
   add('sofa',A-49,55,43,98,90)
   add('coffee',A-89,87,30,44)
   if(m.stove)add('stove',A-129,81,27,49,270)
   else add('shelf',A-125,69,19,68,270)
  }else{
   add('sofa',A-127,55,43,98,270)
   add('coffee',A-74,87,34,49)
   if(m.stove)add('stove',A-31,81,27,49,90)
   else add('shelf',A-24,69,19,68,90)
  }
  if(t[2]===2)add('desk',A-94,5,86,48)
  else add('plant',A-44,12,31,31)
  if(m.chair)add('chair',A-(m.alternate?98:53),Math.max(140,Y-49),43,40,180)
  if(w[1]&&!loft)add('box',A-132,9,26,28)
  const titleX=m.bar?142:121
  plate(titleX,m.bar?Y-15:24,'Кухня-гостиная','common')
  if(loft){
   fixed.push(stairs(Y,t[2]===1,furniture))
   if(m.office)add('desk',A+12,8,96,64)
   else{add('rug',A+13,28,87,81);add('chair',A+17,38,49,46);add(m.secondary==='Игровая'?'box':'shelf',A+9,6,82,23)}
   plate((A+535)/2,Y-52,m.secondary,'landing',true)
  }else bedroom(A,m.swapped?B:0,600-A,m.swapped?450-B:Y,false)
  // Separate room for a workshop, a study, or a quieter sitting area.
  const fy=split?M:Y
  if(split){
   add('desk',10,Y+8,F-76,58)
   plate(F/2,Y+82,'Кабинет','office')
  }
  if(shop){
   add('workbench',9,fy+7,F-(t[4]===2?64:80),62)
   add('shelf',6,fy+75,22,Math.max(20,(split?364:332)-fy),270)
   if(!split)add('wardrobe',8,413,F-79,29)
   else add('box',37,411,37,29)
  }else if(m.flex==='Кабинет'){
   add('desk',10,Y+8,F-68,62)
   add('shelf',6,Y+89,18,74,270)
   add('chair',F-60,385,47,45,180)
   add('plant',14,404,29,29)
  }else{
   add('rug',25,Y+63,F-45,112)
   add('shelf',7,Y+6,F-70,21)
   if(m.flex==='Библиотека'){add('chair',15,Y+46,52,50,270);add('coffee',74,Y+51,37,35);add('shelf',6,381,19,57,270)}
   else{add('sofa',8,Y+47,43,104,270);add('coffee',70,Y+70,36,46)}
   if(m.flex==='Игровая')add('box',12,401,50,42)
   else add('plant',F-48,401,37,37)
  }
  plate(F/2,shop?(split?fy+84:fy+109):Y+163,m.flex,'flex')
  // Service area and entrance.
  add('tub',F+6,403,E-F-12,40)
  add('toilet',F+6,361,35,25,270)
  const sinks=t[1]===1?2:1
  for(let i=0;i<sinks;i++)add('sink',E-31,B+10+i*39,26,38,90)
  plate((F+E)/2,B+65,'Ванная','bath',true)
  add('wardrobe',E+5,B+8,24,t[1]===2?130:76,270)
  if(t[1]===2)furn.push(furniture?many(3,i=>line(E+6,B+40+i*32,E+28,B+40+i*32,thin,1.8)):'')
  if(t[3]>=0)add(['dryer','bench','bootwash'][t[3]],A-32,369,26,63,90)
  else add('plant',A-31,409,24,24)
  plate(H,B+45,'Прихожая','entry',true)
  const main=list.find(room=>room.id==='main')
  const edge=main.y,depth=main.height
  add('rug',A+54,edge+22,525-A,122)
  if(m.alternate){
   add('double',500,m.swapped?edge+7:edge+depth-112,90,105,m.swapped?0:180)
   if(w[4])add('shelf',502,m.swapped?edge+depth-26:edge+7,77,19,m.swapped?180:0)
  }else{
   add('double',488,edge+(depth-90)/2,105,90,90)
   if(w[4])add('shelf',502,m.swapped?edge+7:edge+depth-27,77,19,m.swapped?0:180)
  }
  add('wardrobe',A+5,edge+(m.swapped?11:62),28,depth-73,270)
  plate(A+(600-A)*.4,edge+depth/2,'Спальня','main')
  if(!loft)add('shelf',570,Y+6,23,51,90)
  plate(A+45,Y+33,'Холл','hall',true)
  // Draw partitions and insert openings on their axes.
  wall(A,0,A,Y)
  wall(0,Y,600,Y)
  wall(F,Y,F,450)
  wall(F,B,600,B)
  wall(E,B,E,450)
  wall(A,B,A,450)
  if(split){wall(0,M,F,M);open(F-59,M,46,0,'slide')}
  open(F,Y+9,46,90,'door',1)
  const portal= Math.max(F+9,190)
  if(m.kitchenDoor||m.v.id==='calm')open(portal,Y,66,0,m.kitchenDoor?'slide':'gap')
  else open(F+4,Y,A-F-8,0,'gap')
  if(loft){
   wall(527,0,527,Y)
   open(A+17,Y,46,0,'door',-1)
   open(534,Y,58,0,'gap')
   
  }else open(A+17,Y,46,0,'door',-1)
  if(quiet){wall(A,Y,A,B);open(A,Y+9,46,90,'door',-1)}
  open(F+10,B,42)
  open(H-24,B,48,0,'gap')
  open(A+17,B,46)
  if(route){
   const axis=222
   const routeLine=`M${H} 471V${B-32}H${axis}V-52`
   extra=`<g stroke-linecap="round" stroke-linejoin="round"><path d="${routeLine}" fill="none" stroke="#fffaf1" stroke-width="6"/><path d="${routeLine}" fill="none" stroke="${copper}" stroke-width="3" stroke-dasharray="6 6"/>${dot(axis,-52,6,copper,'stroke="white" stroke-width="2"')}</g>`
  }
 }
 const [x0,y0,X,YH]=extent
 const endX=x0+X,endY=y0+YH
 wall(x0,y0,endX,y0,10);wall(endX,y0,endX,endY,10);wall(x0,endY,endX,endY,10);wall(x0,y0,x0,endY,10)
 if(floor){
  open(328,0,106,0,'glass')
  open(300,98,84,90,'glass')
  open(492,0,48,0,'glass')
 }else{
  open(53,0,96,0,'glass')
  open(181,0,76,0,'patio')
  open(297,0,57,0,'glass')
  open(A+16,0,91,0,'glass')
  open(600,Y+83,60,90,'glass')
  open(0,Y+16,61,90,'glass')
  open(0,77,57,90,'glass')
  open(26,450,shop?52:92,0,'glass')
  if(shop)open(F-58,450,46,0,'outside',1)
  open(E-64,450,47,0,'glass')
  open(A+45,450,96,0,'glass')
  open(H-23,450,46,0,'outside',1)
  fixed.push(rect(H-31,452,62,31,'#dad2bd',1)+line(H-31,480,H+31,480,thin))
  tags.push(txt(flip?600-H:H,512,'ВХОД',10.4,thin,'letter-spacing="1.4"'))
  if(shop)tags.push(txt(flip?600-(F-35):F-35,512,'ВО ДВОР',9.4,thin,'letter-spacing="1"'))
 }
 const mx=flip?600-x0-X:x0
 const dimY=endY+(floor?22:73)
 let dims=line(mx,dimY,mx+X,dimY,thin,.85)+line(mx-18,0,mx-18,endY,thin,.85)
 for(const k of [0,1]){
  dims+=line(mx+k*X-4,dimY+4,mx+k*X+4,dimY-4,thin)+line(mx-22,k*endY+4,mx-14,k*endY-4,thin)
 }
 dims+=rect(mx+X/2-24,dimY-9,48,18,'#f6f2e9')+txt(mx+X/2,dimY+4,floor?'6 м':'12 м',12,thin)
 dims+=transform(mx-18,endY/2,-90,rect(-23,-8,46,16,'#f6f2e9')+txt(0,4,floor?'4,5 м':'9 м',12,thin))
 const content=paint.join('')+fixed.join('')+furn.join('')+walls.join('')+extra+hits.join('')
 const vb=floor?[mx-42,-55,380,347]:[-45,-129,680,669]
 const uid=opts.uid||'live'
 // Prefix paint servers so a plan, a comparison and a print sheet can coexist.
 let body=`<defs>${defs+floorDefs}</defs><g ${flip?'transform="translate(600 0) scale(-1 1)"':''}>${content}</g><g pointer-events="none">${tags.join('')+(mini?'':dims)}</g>`
 body=body.replace(/(id="|url\(#)([a-z][\w-]*)/g,'$1'+uid+'-$2')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" role="${mini?'img':'group'}" aria-label="${floor?'Верхний уровень':'Первый этаж'}. ${m.v.name}" class="planSvg">${body}</svg>`
}
window.drawHouse=draw
})()
