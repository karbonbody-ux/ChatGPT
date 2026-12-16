;(function(){
'use strict'
// Coordinates are in 1/50 m. All measurements are between zoning axes,
// before accounting for the thickness of finishes and partitions.
const variants=[
 {id:'together',name:'Вместе',short:'Больше места за общим столом',trade:'Кухня и гостиная занимают больше места. В спальнях остаётся меньше свободного пола.'},
 {id:'calm',name:'Тише',short:'Спальни за отдельной дверью',trade:'Дверь разделяет общую и спальную части. Спальни занимают больше места, кухня становится компактнее.'},
 {id:'studio',name:'За делом',short:'Мастерская со своим входом',trade:'Мастерская шире, у неё свой выход во двор. На кухню и прихожую остаётся меньше места.'}
]
function recommend({w,t}){
 const score=[1+2*w[0]+w[1]+3*w[3]+(t[1]===0)+(t[4]===0)+(t[0]===2),
  4*w[4]+w[5]+3*(t[5]===0)+2*(t[5]===2)+(t[0]===1),
  5*w[2]+4*(t[4]===2)+2*(t[2]===0&&(w[2]||t[4]===2))]
 return variants[score.indexOf(Math.max(...score))].id
}
const area=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1}).format(n)+' м²'
function compute({w,t},opts={}){
 const pick=recommend({w,t})
 const v=variants.find(o=>o.id===opts.variant)||variants.find(o=>o.id===pick)
 const quiet=v.id==='calm'||w[4]||t[5]===0
 const kitchenDoor=t[5]===2
 const loft=t[5]===1||t[2]===1
 const swapped=v.id==='calm'&&!loft
 const alternate=!!opts.alternate
 const children=Math.max(t[5]===1?1:0,[0,1,2].includes(opts.beds)?opts.beds:1)
 const shop=w[2]||t[4]===2||v.id==='studio'
 const office=t[2]===0
 const split=shop&&office&&!loft
 const deck=w[0]||t[0]===2,large=w[3]||t[1]===0
 const seats=w[3]?8:t[1]===0||children===2?6:4
 const round=t[4]===0,stove=t[0]===1||t[4]===1
 const bar=t[0]===0, chair=w[4]||t[0]===1
 const index=variants.indexOf(v)
 // Movable dividers respond to priorities within the same 12 x 9 footprint.
 const Y=[220,196,190][index]+(large?6:0)-(shop?4:0)
 const B=Y+64
 const F=[144,154,180][index]+(shop?9:0)+(split?7:0)
 const E=F+98+(t[1]===1?12:0)
 const A=Math.max(E+108,[410,365,395][index]+(large?4:0)-(w[4]?4:0))
 const H=(A+E)/2, M=Y+103, U=loft?1:0
 const roomName=children===0?'Гостевая':'Детская'
 const flex=shop?'Мастерская':office&&!loft?'Кабинет':w[4]||v.id==='calm'?'Библиотека':w[1]?'Игровая':'Гостиная'
 const secondary=office?'Кабинет':w[1]?'Игровая':'Библиотека'
 const rooms=[]
 function room(id,name,x,y,width,height,info,floor=0){
  rooms.push({id,name,x,y,width,height,info,floor,area:width*height/2500})
 }
 const bedText=children===2?'Две отдельные кровати и два рабочих места рядом.':children===1?'Кровать, письменный стол и свободный уголок для игр.':'Диван для гостей и шкаф для их вещей.'
 const tableText=(round?'Круглый стол':'Обеденный стол')+' на '+seats+(seats===4?' места.':' мест.')
 const focusText=shop?(split?'Перегородка отделяет верстак от кабинета. У мастерской есть дверь во двор.':'Верстак и шкаф для инструментов. Через отдельный вход удобно заносить материалы.'):
  flex==='Кабинет'?'Стол стоит в отдельной комнате. Можно закрыть дверь на время разговора.':
  flex==='Библиотека'?'Кресло у книг, подальше от кухни.':flex==='Игровая'?'Для игр выделена комната с диваном и ящиком для игрушек.':'Диван и книжный шкаф. Здесь можно принимать гостей, пока на кухне готовят.'
 const entryText=['У двери стоит сушильный шкаф для мокрых курток.','На скамье удобно разуться. Обувь остаётся под сиденьем.','У входа есть мойка для грязных сапог и лап.'][t[3]]||'Рядом с дверью есть место для обуви и верхней одежды.'
 room('common','Кухня-гостиная',0,0,A,Y,tableText+(bar?' Утром можно выпить кофе за стойкой.':'')+(stove?' Около дивана стоит печь.':'')+(deck?' На террасу ведёт отдельная дверь.':'')+(t[2]===2?' У дальней стены стоит рабочий стол.':''))
 if(loft){
  room('landing',secondary+' и лестница',A,0,600-A,Y,(office?'Рабочее место отделено от кухни.':w[1]?'Игрушки можно оставить здесь до завтра.':'Книги и кресло у лестницы.')+(t[2]===1?' Под маршем расположена ниша для ноутбука.':'')+' Лестница ведёт на верхний уровень.')
  room('second',roomName,300,0,175,225,bedText,1)
  room('upper','Холл и лестница',475,0,125,225,'Между лестницей и спальней оставлен холл. Площадь включает лестничный проём.',1)
 } else room('second',roomName,A,swapped?B:0,600-A,swapped?450-B:Y,bedText)
 room('main','Спальня',A,swapped?0:B,600-A,swapped?Y:450-B,(swapped?'Спальня родителей выходит в сад. ':'')+(alternate?'Изголовье у торцевой стены.':'Двуспальная кровать и шкаф вдоль боковых стен.')+(quiet?' Дверь в холле отделяет спальню от общей комнаты.':' Из спальни удобно пройти в ванную через холл.'))
 room('hall','Холл',F,Y,600-F,64,quiet?'Дополнительная дверь отделяет спальни от кухни и входа.':'Из прихожей можно пройти к спальням, в ванную и в общую комнату.')
 room('entry','Прихожая',E,B,A-E,450-B,entryText+(t[1]===2?' Для каждого предусмотрена своя секция шкафа.':''))
 room('bath','Ванная',F,B,E-F,450-B,t[1]===1?'Рядом две раковины, чтобы собираться одновременно.':'Дверь в ванную выходит в холл между прихожей и спальнями.')
 if(split)room('office','Кабинет',0,Y,F,103,'Кабинет с дверью в холл. За перегородкой мастерская, поэтому звукоизоляцию стоит обсудить отдельно.')
 room('flex',flex,0,split?M:Y,F,450-(split?M:Y),focusText)
 const deckWidth=w[0]?250:175
 const yardText=[deck?(t[0]===2?'Крытая терраса для утреннего кофе.':'С кухни можно выйти на террасу с подносом.'):'Из кухни есть выход в сад.',w[1]?'Шалаш и велосипед видны из дома.':'',w[5]?'Место для яблони оставлено в стороне от прохода.':''].filter(Boolean).join(' ')
 const decisions=[]
 function why(tag,body,room){decisions.push({tag,body,room})}
 if(w[0])why('Больше свободы','У кухни появилась терраса шириной 5 м. За столом можно остаться и после завтрака.','yard')
 if(w[1])why('Детство во дворе','Шалаш и место для велосипеда видны со стороны кухни.','yard')
 if(w[2])why('Своё место',focusText,'flex')
 if(w[3])why('Все за одним столом','За столом восемь мест. Для него сдвинули границу кухни и холла.','common')
 if(w[4])why('Тишина','Добавили кресло для чтения и отделили спальную часть дверью.','hall')
 if(w[5])why('Свои корни','В саду отвели место под яблоню, в стороне от дорожки.','yard')
 const changes=[
  [['У кухонной стойки появились два высоких стула.','common'],['Кресло и печь образуют уголок для первого кофе.','common'],['Терраса под крышей примыкает к столовой. Можно выйти из кухни прямо на настил.','yard']],
  [[tableText+' Оставили место и для завтрака всей семьёй.','common'],['Ванная стала шире на 24 см. Теперь раковин две.','bath'],['В прихожей появились отдельные секции для одежды.','entry']],
  [[split?'Для звонков отделили кабинет от мастерской.':loft?'Стол перенесли из кухни в комнату у лестницы.':'Для работы выделили отдельную комнату с письменным столом.',split?'office':loft?'landing':'flex'],['Стол занял нишу под лестницей. Ради неё показан вариант с верхним уровнем.','landing'],['В гостиной у дальней стены стоит стол с ноутбуком. Во время звонков будет слышна кухня.','common']],
  [[entryText,'entry'],[entryText,'entry'],[entryText,'entry']],
  [['Стол стал круглым. Мест за ним — '+seats+'.','common'],['Диван обращён к печи. До стола можно пройти сбоку.','common'],['У верстака два места, чтобы мастерить вместе. Вход с улицы отдельный.','flex']],
  [['У входа в спальную часть появилась дверь.'+(loft?' Вторая спальня наверху, рядом с лестницей.':''),'hall'],['Детская перенесена наверх. Внизу на её месте теперь '+secondary.toLowerCase()+' и лестница.','second'],['Между кухней и холлом установлена сдвижная дверь.','common']]
 ]
 t.forEach((n,i)=>{if(n>=0)why(window.PlanAnswers.day[i].time+' · '+window.PlanAnswers.day[i].options[n],...changes[i][n])})
 return {v,pick,w,t,swapped,alternate,children,shop,office,split,loft,quiet,kitchenDoor,deck,deckWidth,deckArea:deck?deckWidth*100/2500:0,large,seats,round,stove,chair,bar,rooms,flex,secondary,Y,B,F,E,A,H,M,decisions,yardText,total:108+27*U,
  common:A*Y/2500, privateArea:rooms.filter(r=>['main','second'].includes(r.id)).reduce((a,r)=>a+r.area,0),flexArea:rooms.find(r=>r.id==='flex').area}
}
window.Planner={variants,area,recommend,compute}
})()
