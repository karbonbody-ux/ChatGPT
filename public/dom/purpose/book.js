'use strict'
const $=id=>document.getElementById(id)
const icon=id=>'<svg class="ico" aria-hidden="true"><use href="#'+id+'"/></svg>'
const make=(tag,cls,txt)=>{
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(txt)el.textContent=txt
  return el
}
const wishes=[
 ['Больше свободы','Выйти с чашкой кофе на террасу, пока пёс носится по мокрой траве.','Нарисуйте путь с кухни на террасу. Удобно ли пройти с подносом?'],
 ['Детство во дворе','Оставить велосипед у шалаша и прибежать домой, когда позовут ужинать.','Где будет детский уголок и откуда вы сможете за ним присматривать?'],
 ['Своё место','Вечером отложить недоделанную машинку, а завтра вернуться к работе.','Отметьте мастерскую. Что должно быть рядом и кому может помешать шум?'],
 ['Все за одним столом','Собирать родных у себя и больше не занимать стулья у соседей.','Расставьте стулья по числу гостей. Останется ли проход вокруг стола?'],
 ['Тишина','Сесть с книгой в любимое кресло и услышать, как за домом шумит лес.','Где можно спокойно читать, пока в гостиной смотрят кино?'],
 ['Свои корни','Посадить вместе с дочкой яблоню и через несколько лет снять первое яблоко.','Оставьте на плане место для дерева. Представьте его крону лет через десять.']
]
const questions=[
 'Сколько времени мы готовы тратить на дорогу каждый день?',
 'Кто отвезёт детей в школу и на занятия? Как они вернутся домой?',
 'Что нам хочется делать на участке своими руками, а что мы поручим другим?',
 'Кто будет обслуживать дом и его инженерные системы?',
 'Кто зимой расчистит выезд со двора и дорогу до трассы?',
 'До каких магазинов, врачей и служб нам важно добираться быстро?',
 'Сколько в год мы готовы тратить на содержание дома?'
]
const key='nowitsky.purpose.1'
let state
try{state=JSON.parse(localStorage.getItem(key))}catch{}
if(!state||typeof state!=='object'||Array.isArray(state))state={}
const times=['07:00','08:00','09:00','15:00','19:00','22:00']
const options=[]
function toggle(k,value=true){
  if(state[k]===value)delete state[k]
  else state[k]=value
  update()
}
function option(el,key,parent){
  el.type='button'
  el.addEventListener('click',()=>toggle(key))
  options.push([el,key])
  $(parent).append(el)
}
wishes.forEach(([name,desc],i)=>{
  const el=make('button','wish')
  el.innerHTML='<img loading="lazy" alt="" width="584" src="/dom/art/purpose/wish-'+(i+1)+'.webp?v=3"><span class="round"></span>'
  el.append(make('strong','',name),make('span','desc',desc))
  option(el,'w'+i,'wishes')
})
questions.forEach((q,i)=>{
  const el=make('button','switch')
  el.append(make('span','box'),make('span','',q))
  option(el,'q'+i,'questions')
})
const time=setupTime({read:i=>state['t'+i]||'',choose:(i,v)=>toggle('t'+i,v)})
const group=(title,items)=>({title,items:items.filter(([id])=>!!state[id])})
function lists(){
 return [
  group('Что мне важно',wishes.map(([name,text],i)=>['w'+i,text])),
  group('Мой вторник',times.map((hour,i)=>['t'+i,hour+' · '+state['t'+i]])),
  group('Обсудить с семьёй',questions.map((q,i)=>['q'+i,q]))
 ].filter(g=>g.items.length)
}
function storeAnswers(){
 try{localStorage.setItem(key,JSON.stringify(state))}
 catch{$('storage').textContent='Браузер не разрешил сохранить ответы. Скачайте список перед закрытием страницы.'}
}
function refreshTools(){
 const amount=lists().reduce((a,g)=>a+g.items.length,0)+(state.note?.trim()?1:0)
 $('counter').hidden=!amount
 $('counter').textContent=amount
 for(const id of ['copylist','download','reset'])$(id).disabled=!amount
 $('feedback').textContent=''
 $('manual').hidden=true
 $('manual').value=''
}
function update(persist=true){
 if(persist)storeAnswers()
 for(const [el,k] of options){
  el.setAttribute('aria-pressed',String(!!state[k]))
  el.querySelector('span').innerHTML=icon(state[k]?'check':'plus')
 }
 time.refresh()
 const n=wishes.filter((_,i)=>state['w'+i]).length
 $('wishcount').textContent=n?'Выбрано '+n+' из 6':'Можно выбрать несколько сцен'
 const summary=$('summary')
 summary.replaceChildren()
 const groups=lists()
 if(!groups.length){
  summary.append(make('p','','Здесь появятся ваши пожелания. Выберите сцену из рассказа или напишите, о чём мечтаете.'))
  const link=make('a','quiet','Выбрать сцены')
  link.href='#reasons'
  summary.append(link)
 }
 for(const g of groups){
  const section=make('section')
  section.append(make('h3','',g.title))
  for(const [k,text] of g.items){
   const row=make('div','saved')
   const remove=make('button','remove')
   remove.innerHTML=icon('close')
   remove.setAttribute('aria-label','Убрать из списка. '+text)
   remove.onclick=()=>{
    const i=[...summary.querySelectorAll('.remove')].indexOf(remove)
    delete state[k]
    update()
    const left=summary.querySelectorAll('.remove')
    ;(left[Math.min(i,left.length-1)]||$('extra')).focus({preventScroll:true})
   }
   row.append(make('span','',text),remove)
   section.append(row)
  }
  summary.append(section)
 }
 refreshTools()
}
if(typeof state.note!=='string')delete state.note
for(let i=0;i<6;i++)if(!time.answers[i].includes(state['t'+i]))delete state['t'+i]
$('extra').value=state.note||''
$('extra').oninput=()=>{state.note=$('extra').value;storeAnswers();refreshTools()}
function asText(){
 const chunks=lists().map(g=>[g.title,...g.items.map(row=>'• '+row[1])].join('\n'))
 if(state.note?.trim())chunks.push('Мои заметки\n'+state.note.trim())
 return ['Мой будущий дом',...chunks].join('\n\n')
}
$('copylist').onclick=async()=>{
 const text=asText()
 try{await navigator.clipboard.writeText(text);$('feedback').textContent='Список скопирован.'}
 catch{
  const manual=$('manual')
  manual.value=text;manual.hidden=false;manual.select()
  $('feedback').textContent='Текст выделен. Выберите «Копировать».'
 }
}
$('download').onclick=()=>{
 const link=make('a')
 link.href=URL.createObjectURL(new Blob(['\uFEFF'+asText()],{type:'text/plain;charset=utf-8'}))
 link.download='Мой-будущий-дом.txt';document.body.append(link);link.click()
 setTimeout(()=>{URL.revokeObjectURL(link.href);link.remove()},30000)
}
$('outline').onclick=()=>$('contents').showModal()
$('reset').onclick=()=>$('clear').showModal()
$('confirm').onclick=()=>{
 state={};$('extra').value='';$('clear').close();update()
 $('feedback').textContent='Список очищен.'
}
$('next').onclick=()=>{
 const prompts=wishes.filter((_,i)=>state['w'+i]).map(w=>w[2])
 const sketches=[
  ['Наметьте место за стойкой. Сможет ли другой человек пройти за спиной, пока вы пьёте кофе?', 'Поставьте на плане кресло и столик у печи. Останется ли место для дров?', 'Проведите путь с чашкой на террасу. Сколько дверей придётся открыть одной рукой?'],
  ['Расставьте вокруг кухонного стола всю семью. Можно ли встать со своего места, никого не потревожив?', 'Нарисуйте у раковин двух человек. Хватит ли обоим места для локтей и полотенец?', 'Отметьте, где каждый возьмёт пальто и рюкзак. Смогут ли двое открыть свои шкафы одновременно?'],
  ['Как далеко от кабинета будет кухня? Представьте видеозвонок во время завтрака.', 'Поставьте стол под лестницей. Можно ли встать из-за него в полный рост?', 'Отметьте рабочий стол в гостиной. Кто окажется в кадре во время звонка?'],
  ['Сколько шагов от входной двери до сушильного шкафа пройдёт ребёнок в мокрой куртке?', 'Поставьте у входа скамью. Откроется ли дверь, пока кто-то снимает ботинки?', 'Как дойти от входа до мойки для сапог, чтобы грязь осталась в прихожей?'],
  ['Наметьте круглый стол. Сколько места останется у стены, если отодвинуть стулья?', 'Нарисуйте диван у камина. Будет ли кто-нибудь проходить между ними по пути на кухню?', 'Нарисуйте верстак на двоих. С какой стороны встанет ребёнок, чтобы вам обоим было удобно?'],
  ['Проведите путь из гостиной в спальню. Где заканчивается шумная часть дома?', 'Отметьте лестницу и детскую. Будет ли слышно из комнаты, как кто-то поднимается наверх?', 'Покажите, куда откроется дверь из кухни. Останется ли свободным коридор?']
 ]
 time.answers.forEach((answers,i)=>{
  const n=answers.indexOf(state['t'+i])
  if(n>=0)prompts.push(sketches[i][n])
 })
 $('planLead').textContent=prompts.length?'Начните с того, что вы отметили в первой главе.':'Начните с одного привычного маршрута. Для первого наброска хватит листа бумаги.'
 $('planList').replaceChildren(...prompts.map(text=>make('li','',text)))
 $('plan').showModal()
}
document.querySelectorAll('dialog').forEach(dlg=>{
 dlg.addEventListener('click',e=>{
  if(e.target.closest('[data-close],a'))dlg.close()
  else if(e.target===dlg){
   const r=dlg.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
  }
 })
})
function progress(){
 const span=document.documentElement.scrollHeight-innerHeight
 $('progress').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(span||1)))+')'
}
addEventListener('scroll',progress,{passive:true})
addEventListener('resize',progress)
update(false)
progress()

// The planner can update these preferences while this page is in browser history.
function syncPlanAnswers(){
 let fresh
 try{fresh=JSON.parse(localStorage.getItem(key)||'{}')}catch{return}
 if(!fresh||typeof fresh!=='object'||Array.isArray(fresh))return
 for(let i=0;i<6;i++)if(!time.answers[i].includes(fresh['t'+i]))delete fresh['t'+i]
 if(typeof fresh.note!=='string')delete fresh.note
 state=fresh
 $('extra').value=state.note||''
 update(false)
}
addEventListener('pageshow',e=>{if(e.persisted)syncPlanAnswers()})
addEventListener('storage',e=>{if(e.key===key)syncPlanAnswers()})
