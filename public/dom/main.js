import {setupContact} from './contact.js'
import {questions,archivedIds} from './story.js'
const find=(s,root=document)=>root.querySelector(s)
const all=(s,root=document)=>[...root.querySelectorAll(s)]
const key='nowitsky.questions.v1'
const read=()=>{try{const list=JSON.parse(localStorage.getItem(key));return new Set(Array.isArray(list)?list.filter(i=>questions[i-1]?.id===i):[])}catch{return new Set()}}
let saved=read()
const byId=n=>questions[n-1]
const items=()=>[...saved].map(byId)
const icon=id=>`<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`
const drawer=find('#questions'),contact=find('#contact'),viewer=find('#viewer')
setupContact(contact,()=>items().map(o=>o.ask))
function redraw(){
 const count=find('#count')
 count.hidden=!saved.size
 count.textContent=saved.size
 for(const button of all('[data-save]')){
  const on=saved.has(Number(button.dataset.save))
  button.setAttribute('aria-pressed',String(on))
  find('span',button).textContent=on?'В моих вопросах':'Сохранить вопрос'
  button.title=on?'Убрать из списка':'Добавить в «Мои вопросы»'
 }
}
function toggle(n){
 if(!byId(n))return
 saved.has(n)?saved.delete(n):saved.add(n)
 let message=saved.has(n)?'Вопрос сохранён':'Вопрос убран из списка'
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{message+=' на время работы с этой страницей'}
 redraw()
 find('#announce').textContent=message
}
redraw()
function drawList(){
 find('#copyState').replaceChildren()
 find('#copyList').hidden=!saved.size
 find('#savedList').innerHTML=saved.size?items().map(q=>`<div class="saved">${archivedIds.has(q.id)?`<span>${q.ask}</span>`:`<a href="#detal-${q.id}">${q.ask}</a>`}<button class="round" data-remove="${q.id}" aria-label="Убрать вопрос «${q.title}»">${icon('close')}</button></div>`).join(''):
 `<p>Сюда можно собрать вопросы для встречи с подрядчиком. Откройте интересующую тему и нажмите «Сохранить вопрос».</p>
 <button type="button" class="link" data-preset>Добавить пять вопросов для первой встречи ${icon('plus')}</button>
 <a href="#ustroystvo" class="link">Выбрать вопросы по главам ${icon('down')}</a>`
}
function openDrawer(id){
 find('dialog[open]')?.close()
 if(id==='questions')drawList()
 const dlg=document.getElementById(id)
 dlg.showModal()
 dlg.scrollTop=0
}
async function copy(){
 const text=items().map((o,i)=>(i+1)+'. '+o.ask).join('\n\n')
 const note=find('#copyState')
 try{await navigator.clipboard.writeText(text);note.textContent='Вопросы скопированы'}
 catch{
  const el=document.createElement('textarea')
  el.value=text;el.style.width='100%';el.rows=6;el.setAttribute('aria-label','Вопросы для копирования')
  note.replaceChildren(el)
  el.select()
 }
}
const extras=all('[data-extra]')
function calc(){
 const checked=extras.filter(e=>e.checked)
 const sum=240000+checked.reduce((a,e)=>a+Number(e.dataset.extra),0)
 const money=n=>n.toLocaleString('ru-RU')+' ₽'
 find('#amount').textContent=money(sum)
 find('#result').textContent=checked.length===2?'При одинаковом составе работ смета Б дешевле на 5 000 ₽.':('Разница '+money(265000-sum)+'. '+(!checked.length?'В смете А пока нет доставки и ступеней.':extras[0].checked?'В смете А ещё нет ступеней.':'В смете А ещё нет доставки.'))
}
extras.forEach(e=>e.addEventListener('change',calc))
calc()
// Only this viewer handles panning. Native scroll, browser history, find-in-page
// and keyboard navigation work normally in the guide.
const canvas=find('.viewStage'),drawing=find('img',canvas)
let size=1,drag=null
function scaleTo(level){
 size=Math.max(1,Math.min(5,level))
 const cx=(canvas.scrollLeft+canvas.clientWidth/2)/canvas.scrollWidth
 const cy=(canvas.scrollTop+canvas.clientHeight/2)/canvas.scrollHeight
 const w=Math.min(canvas.clientWidth,canvas.clientHeight*10/7)
 drawing.style.width=Math.round(w*size)+'px'
 canvas.scrollLeft=cx*canvas.scrollWidth-canvas.clientWidth/2
 canvas.scrollTop=cy*canvas.scrollHeight-canvas.clientHeight/2
 canvas.classList.toggle('free',size>1)
 find('#actual').textContent=size*100+'%'
 for(const btn of all('[data-scale]'))btn.disabled=Number(btn.dataset.scale)<0?size<=1:size>=5
}
function inspect(button){
 const sheet=button.closest('.sheet')
 find('#viewTitle').textContent=find('h4',sheet).textContent
 const img=find('img',sheet)
 drawing.src=img.src
 drawing.alt=img.alt
 const info=find('.info')
 info.replaceChildren(...all('.legend,.meta',sheet).map(el=>el.cloneNode(true)))
 viewer.showModal()
 info.scrollTop=0
 scaleTo(1)
}
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||e.button!==0)return
 drag={x:e.clientX,y:e.clientY,l:canvas.scrollLeft,t:canvas.scrollTop}
 canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('pointermove',e=>{
 if(!drag||size===1)return
 canvas.classList.add('dragging')
 canvas.scrollTo(drag.l+drag.x-e.clientX,drag.t+drag.y-e.clientY)
})
canvas.addEventListener('pointerup',e=>{
 if(drag&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<5)scaleTo(size===1?2:1)
})
canvas.addEventListener('lostpointercapture',()=>{drag=null;canvas.classList.remove('dragging')})
canvas.addEventListener('keydown',e=>{
 if(['+','=','-','0'].includes(e.key)){e.preventDefault();scaleTo(e.key==='0'?1:size+(e.key==='-'?-.5:.5))}
})
addEventListener('resize',()=>{if(viewer.open)scaleTo(size)})
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a')
 if(!el)return
 const d=el.dataset
 if(d.dialog)openDrawer(d.dialog)
 if('close'in d)el.closest('dialog').close()
 if('zoom'in d)inspect(el)
 if(d.scale)scaleTo(size+.5*Number(d.scale))
 if(el.id==='actual')scaleTo(1)
 if(el.id==='copyList')copy()
 if('openall'in d){
  const group=all('.item',el.closest('.faq')), expand=group.some(det=>!det.open)
  group.forEach(det=>det.open=expand)
 }
 if(d.save)toggle(+d.save)
 if(d.remove){
  const index=all('[data-remove]').indexOf(el)
  toggle(+d.remove);drawList()
  const btns=all('[data-remove]')
  ;(btns[Math.min(index,btns.length-1)]||find('[data-preset]'))?.focus({preventScroll:true})
 }
 if('preset'in d){[1,7,12,22,29].forEach(n=>toggle(n));drawList()}
 if(el.tagName==='A'&&el.hash&&el.origin===location.origin){
  const node=document.getElementById(el.hash.slice(1))
  if(node){
   el.closest('dialog')?.close()
   if(node.matches('details'))node.open=true
   if(el.hash===location.hash)node.scrollIntoView()
  }
 }
})
for(const dialog of all('dialog'))dialog.addEventListener('click',e=>{
 const r=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
})
for(const det of all('.item'))det.addEventListener('toggle',()=>{
 const root=det.closest('.faq')
 find('[data-openall]',root).textContent=find('details:not([open])',root)?'Раскрыть все':'Свернуть все'
})
const oldLinks={okna:'smeta','list-1':'ustroystvo','list-4':'smeta',otdelka:'ustroystvo','detal-34':'master','detal-35':'master','detal-36':'master','detal-33':'master',semya:'master'}
for(const n of archivedIds)oldLinks['detal-'+n]=n===2?'ustroystvo':'smeta'
// Links from the earlier site and shared plans still need its configurator.
// Only redirect known section identifiers from the root, leaving the guide intact.
const previousSections=new Set('craft14 quote12 renovate capital season brief studio principles built xray my-home ownership homeStory11 care about facade9 growth11 extensions years7teaser game6call packages check10 challenge10 process12 ideas6'.split(' '))
function restoreAnchor(){
 const id=location.hash.slice(1)
 if(location.pathname==='/'&&(previousSections.has(id)||/^family=[a-zA-Z0-9+/]{2,1600}$/.test(id))){
  location.replace('/index.html'+location.search+location.hash)
  return
 }
 const node=document.getElementById(oldLinks[id]||id)
 if(!node)return
 if(node.matches('details'))node.open=true
 if(oldLinks[id]||node.matches('details'))requestAnimationFrame(()=>node.scrollIntoView())
}
restoreAnchor()
addEventListener('hashchange',restoreAnchor)
function progress(){
 const full=document.documentElement.scrollHeight-innerHeight
 find('#readbar').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/full))+')'
}
addEventListener('scroll',progress,{passive:true})
new ResizeObserver(progress).observe(document.body)
addEventListener('storage',e=>{if(e.key===key){saved=read();redraw();if(drawer.open)drawList()}})
let closed=[]
addEventListener('beforeprint',()=>{closed=all('.item:not([open])');closed.forEach(el=>el.open=true)})
addEventListener('afterprint',()=>closed.forEach(el=>el.open=false))

