;(function(){
'use strict'
const el=id=>document.getElementById(id)
const all=(s,root=document)=>Array.from(root.querySelectorAll(s))
const {day,wishes,read,save,questions}=window.PlanAnswers
const {variants,compute,area}=window.Planner
const storeKey='nowitsky.plan.1'
const signature=a=>JSON.stringify([a.w,a.t])
const press=(node,active)=>node.setAttribute('aria-pressed',String(active))
let answers,options,view,model,dirty=false,scale=1
function initialize(){
 answers=read()
 let last={}
 try{last=JSON.parse(localStorage.getItem(storeKey))||{}}catch{}
 const kept=last.base===signature(answers)
 options={alternate:!!last.alternate,beds:[0,1,2].includes(last.beds)?last.beds:1,variant:kept&&variants.some(v=>v.id===last.variant)?last.variant:'auto'}
 view={floor:0,flip:!!last.flip,furniture:true,labels:true,route:false,highlight:''}
 dirty=false
 el('source').textContent=answers.w.some(Boolean)||answers.t.some(n=>n>=0)?
  'Ваши ответы из первой главы уже на плане. Меняйте их и сравнивайте варианты. Сохранить можно тот, который подойдёт семье.':
  'Для начала мы расставили мебель для двоих взрослых и ребёнка. Выберите, что важно вашей семье, и следите за изменениями на плане.'
 if(kept)el('source').textContent='Открыта ваша сохранённая планировка. Попробуйте другие варианты с теми же пожеланиями.'
 el('furniture').checked=el('labels').checked=true
}
el('variants').innerHTML=variants.map(v=>`<button data-variant="${v.id}">${v.name}</button>`).join('')
el('wishes').innerHTML=wishes.map((name,i)=>`<button data-wish="${i}"><img src="/dom/art/purpose/wish-${i+1}.webp?v=3" alt="" width="62" height="62">${name}</button>`).join('')
el('routine').innerHTML=day.map(({time,title,options},i)=>`<label><b>${time}</b><span>${title}</span><select data-hour="${i}" aria-label="${time} · ${title}"><option value="-1">Пока не выбрано</option>${options.map((name,n)=>`<option value="${n}">${name}</option>`).join('')}</select></label>`).join('')
const notices=[
 'Вторая спальня наверху. К лестнице ведёт свой проход из холла.',
 'Вариант с верхним уровнем занимает на 27 м² больше. Выберите другое место для работы, чтобы убрать лестницу.'
]
function displayRoom(id,target='roomNote'){
 const r=model.rooms.find(o=>o.id===id)
 const node=el(target)
 if(!r&&id!=='yard'){
  node.textContent=view.floor?'Наверху спальня и холл. Нажмите на них, чтобы узнать подробности.':'Нажмите на комнату, чтобы узнать её площадь и посмотреть, что в ней поместилось.'
  return
 }
 const heading=r?r.name+' · '+area(r.area):model.deck?'Терраса · '+area(model.deckArea):'Двор'
 node.innerHTML=`<strong>${heading}</strong>${r?r.info:model.yardText}`
}
function paint(){
 if(!model.loft)view.floor=0
 const active=document.activeElement?.dataset.floor
 el('floors').innerHTML=model.loft?[0,1].map(i=>`<button data-floor="${i}" aria-label="${i+1} этаж" aria-pressed="${view.floor===i}">${i+1} эт<span class="suffix">аж</span></button>`).join(''):'1 этаж'
 if(active!==undefined)el('floors').querySelector('[data-floor="'+active+'"]')?.focus({preventScroll:true})
 el('route').hidden=view.floor!==0
 press(el('mirror'),view.flip);press(el('route'),view.route)
 el('sketch').innerHTML=window.drawHouse(model,view)
 el('size').textContent=area(model.total)+(model.deck?' + '+area(model.deckArea):'')
 el('size').title='Дом'+(model.deck?' и терраса':'')
 displayRoom(view.highlight)
}
function compare(){
 el('choices').innerHTML=variants.map((v,i)=>{
  const m=compute(answers,{...options,variant:v.id})
  const current=v.id===model.v.id
  const metrics=[['Кухня-гостиная',m.common],['Две спальни',m.privateArea],[m.flex,m.flexArea]]
  return `<article class="pick"><div class="varihead"><h3>${v.name}</h3><small>${current?'На плане':m.pick===v.id?'По пожеланиям':''}</small></div>
   <div class="mini">${window.drawHouse(m,{mini:true,flip:view.flip,uid:'mini'+i})}</div>
   ${metrics.map(([name,size])=>`<div class="metric"><span>${name}</span><b>${area(size)}</b></div>`).join('')}
   <p>${v.trade}</p><button class="btn ${current?'ink':''}" data-pick="${v.id}" aria-label="${current?'К плану':'Выбрать'} «${v.name}»">${current?'К моему плану':'Выбрать этот вариант'}</button></article>`
 }).join('')
}
function explain(){
 const m=model
 const heading=m.v.name
 el('whyIntro').textContent=m.v.trade+(m.swapped?' Спальню родителей перенесли на сторону сада.':'')+(m.alternate?' Диван поставили вдоль стены, а кровать развернули на четверть оборота.':'')+(m.split?' Для верстака и кабинета отвели две смежные комнаты. В мастерскую можно попасть и со двора.':'')
 el('reasons').innerHTML=m.decisions.length?m.decisions.map(d=>`<button class="why" data-spot="${d.room}"><b>${d.tag}</b><span>${d.body}</span></button>`).join(''):
  '<p>Отметьте, например, «Своё место» и «Все за одним столом». Здесь появятся решения для каждого пожелания.</p><a href="#plan" class="quiet">Выбрать пожелания</a>'
 el('areaHeadline').textContent=m.loft?'108 + 27 м²':'108 м²'
 const row=(id,name,size)=>`<button data-spot="${id}" class="summaryrow"><span>${name}</span><b>${area(size)}</b></button>`
 el('areas').innerHTML=[0,1].filter(i=>!i||m.loft).map(i=>
  (m.loft?`<div class="floorlabel">${i?'Верхний уровень':'Первый этаж'}</div>`:'')+
  m.rooms.filter(r=>r.floor===i).map(r=>row(r.id,r.name,r.area)).join('')).join('')+
  (m.deck?row('yard','Терраса сверх площади дома',m.deckArea):'')+
  (m.loft?'<p class="hint">В площадь верхнего холла включён лестничный проём.</p>':'')
 el('briefText').textContent='Вариант «'+heading+'». '+(m.loft?'Два уровня, ':'Один этаж, ')+area(m.total)+(m.deck?' и терраса '+area(m.deckArea):'')+'. '+m.rooms[0].info
 const list=el('familyNotes')
 const qs=questions.filter((_,i)=>answers.q[i])
 list.replaceChildren()
 if(qs.length||answers.note.trim()){
  const details=document.createElement('details')
  details.innerHTML='<summary>Заметки и вопросы из первой главы</summary>'+(qs.length?'<ul>'+qs.map(q=>'<li>'+q+'</li>').join('')+'</ul>':'')
  if(answers.note.trim()){const p=document.createElement('p');p.textContent=answers.note;details.append(p)}
  list.append(details)
 }
 el('exportState').textContent=''
}
function refresh(changed=false,spot=''){
 model=compute(answers,options)
 const m=model
 if(changed){
  dirty=true
  el('stored').textContent='Изменения видны на эскизе. Сохраните их, чтобы обновить пожелания в обеих главах.'
 }
 view.highlight=spot
 if(spot)view.floor=m.rooms.find(r=>r.id===spot)?.floor||0
 all('[data-variant]').forEach(b=>press(b,b.dataset.variant===m.v.id))
 all('[data-wish]').forEach(b=>press(b,answers.w[+b.dataset.wish]))
 all('[data-hour]').forEach(s=>s.value=answers.t[+s.dataset.hour])
 press(el('automatic'),options.variant==='auto')
 el('arrangement').value=m.alternate?'wall':'center'
 el('beds').value=m.children
 el('beds').options[0].disabled=answers.t[5]===1
 el('bedNote').hidden=answers.t[5]!==1
 el('guide').textContent=m.v.short+'. Кухня-гостиная '+area(m.common)+', '+m.flex.toLowerCase()+' '+area(m.flexArea)+'.'+(m.loft?' '+notices[m.t[5]===1?0:1]:'')
 paint();compare();explain()
}
function focusPlan(){
 document.querySelector('.studio').scrollIntoView({block:'start'})
}
function focusRoom(id){
 view.floor=model.rooms.find(r=>r.id===id)?.floor||0
 view.highlight=id
 view.labels=el('labels').checked=true
 paint()
 document.querySelector('.studio').scrollIntoView({block:'start'})
}
function zoom(){
 const box=el('zoomScroll')
 const fit=Math.min(box.clientWidth,window.innerHeight*.71)
 el('large').style.width=Math.round(fit*scale)+'px'
 el('smaller').disabled=scale<=1
 el('bigger').disabled=scale>=3
}
function openLarge(){
 scale=1
 el('large').innerHTML=window.drawHouse(model,{...view,uid:'large'})
 el('zoomTitle').textContent='«'+model.v.name+'» · '+(view.floor?'2':'1')+' этаж'
 el('gallery').showModal()
 displayRoom(view.highlight,'zoomNote')
 zoom()
}
function saveCurrent(){
 if(!save(answers)){
  el('stored').textContent='Браузер не разрешил сохранить ответы. Вы можете скачать эскиз в конце главы.'
  return
 }
 try{
  localStorage.setItem(storeKey,JSON.stringify({...options,flip:view.flip,base:signature(answers)}))
  el('stored').textContent='План сохранён в этом браузере. Пожелания в первой главе обновлены.'
  el('source').textContent='Вы сохранили эту планировку. Теперь можно примерить другой вариант с теми же пожеланиями.'
  dirty=false
 }catch{el('stored').textContent='Пожелания сохранены, но браузер не запомнил вариант плана.'}
}
function selectRoom(hit){
 const id=hit.dataset.room
 const active=document.activeElement===hit
 view.highlight=view.highlight===id?'':id
 const dialog=el('gallery').open
 paint()
 if(dialog){
  el('large').innerHTML=window.drawHouse(model,{...view,uid:'large'})
  displayRoom(view.highlight,'zoomNote')
 }
 if(active)el(dialog?'large':'sketch').querySelector('[data-room="'+id+'"]')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const hit=e.target.closest('[data-room]')
 if(hit)return selectRoom(hit)
 const b=e.target.closest('button,a')
 if(!b)return
 const d=b.dataset
 if(b.closest('dialog')&&('close'in d||b.tagName==='A'))b.closest('dialog').close()
 if(d.panel){
  all('[data-panel]').forEach(node=>press(node,node===b))
  el('wishes').hidden=d.panel!=='wishes';el('routine').hidden=d.panel!=='routine'
 }
 if(d.variant||d.pick||b.id==='automatic'){
  options.variant=d.variant||d.pick||'auto'
  view.floor=0
  refresh(true)
  if(d.pick)focusPlan()
 }
 if('wish'in d){
  const i=+d.wish
  answers.w[i]=!answers.w[i]
  view.floor=0
  refresh(true,answers.w[i]?['yard','yard','flex','common','hall','yard'][i]:'')
 }
 if('floor'in d){view.floor=Number(d.floor);view.highlight='';paint()}
 if(d.spot)focusRoom(d.spot)
 switch(b.id){
  case 'route':view.route=!view.route;view.highlight='';paint();break
  case 'mirror':view.flip=!view.flip;refresh(true);break
  case 'contentsButton':el('contents').showModal();break
  case 'zoom':openLarge();break
  case 'smaller':scale=Math.max(1,scale-.5);zoom();break
  case 'bigger':scale=Math.min(3,scale+.5);zoom();break
  case 'savePlan':saveCurrent();break
  case 'restore':initialize();refresh();el('stored').textContent='Вернули последние сохранённые ответы и вариант.';break
  case 'print':window.PlanExport.print(model,answers,view);break
  case 'download':
   window.PlanExport.download(model,answers,view)
   el('exportState').textContent='Эскиз в формате SVG можно открыть в браузере. Личные заметки в него не входят.'
   break
 }
})
document.addEventListener('keydown',e=>{
 const hit=e.target.closest('[data-room]')
 if(hit&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectRoom(hit)}
})
document.addEventListener('change',e=>{
 const input=e.target
 if('hour'in input.dataset){
  const i=Number(input.dataset.hour)
  answers.t[i]=Number(input.value)
  const next=compute(answers,options)
  const focus=next.decisions.find(d=>d.tag.startsWith(day[i].time))
  view.floor=0;refresh(true,focus?.room||'')
 }
 if(input.id==='arrangement'){options.alternate=input.value==='wall';view.floor=0;refresh(true,'common')}
 if(input.id==='beds'){options.beds=+input.value;refresh(true,'second')}
 if(input.id==='furniture'||input.id==='labels'){view[input.id]=input.checked;paint()}
})
all('dialog').forEach(d=>d.addEventListener('click',e=>{
 if(e.target!==d)return
 const r=d.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
}))
function reloadAnswers(){
 if(dirty){
  el('stored').textContent='Ответы изменились в другой вкладке. Нажмите «Вернуть как было», чтобы загрузить их, или сохраните свой вариант.'
  return
 }
 initialize();refresh()
}
window.addEventListener('storage',e=>{if(['nowitsky.purpose.1',storeKey,null].includes(e.key))reloadAnswers()})
window.addEventListener('pageshow',e=>{if(e.persisted&&!dirty)reloadAnswers()})
function progress(){
 el('progress').style.transform='scaleX('+Math.max(0,Math.min(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight),1))+')'
}
window.addEventListener('scroll',progress,{passive:true})
window.addEventListener('resize',()=>{if(el('gallery').open)zoom();progress()})
initialize();refresh();progress()
})()
