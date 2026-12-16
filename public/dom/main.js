import {chapters,topics} from './story.js'
import {structure,moveStructure} from './structure.js'
import {compare,moveCompare} from './compare.js'
import {estimate,moveEstimate} from './estimate.js'
import {saving,moveSaving} from './saving.js'
import {setupContact} from './contact.js'
const $=q=>document.querySelector(q)
const stage=$('#stage'),scene=$('#scene'),bar=$('#bar'),track=$('#track')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>'
const clamp=x=>Math.max(0,Math.min(1,x))
const rub=x=>x*x*(3-2*x)
const idOf=n=>'detal-'+n
const slides=[
 {kind:'start',img:'home',id:'nachalo',title:'Дом для жизни. С расчётом на годы.'},
 {kind:'talk',img:'pencil',id:'chertezh',title:'За чертежом',line:'Прежде чем чертить,<br>я спрашиваю, <em>как вы</em><br>хотите жить.'},
 {kind:'talk',img:'master',id:'alexander',title:'Знакомство',line:'Я Александр <em>Новицкий.</em><br>Строю каркасные дома.'},
 {kind:'talk',img:'master',id:'otdelka',title:'Что за отделкой',line:'Давайте покажу, что<br>скрыто <em>за отделкой.</em>'}
]
chapters.slice(0,4).forEach((c,i)=>{
 slides.push({kind:'cover',id:c.slug,title:c.name,chapter:i,img:c.img,line:c.line})
 topics.filter(t=>t.chapter===i).forEach(t=>slides.push({...t,kind:'page',img:'desk',id:idOf(t.n)}))
 if (i===2)slides.push({kind:'cost',chapter:2,id:'okna',img:'desk',title:'Какое окно дешевле?'})
})
const finish=[
 ['master','О бюджете','Я тоже хочу, чтобы ваш<br>дом обошёлся <em>дешевле.</em>'],
 ['pencil','Как устроен ваш дом','Покажите мне свой план.<br>Разберём <em>ваш дом</em><br>от окна до угла.'],
 ['model','До зашивки','Пока стены открыты,<br>проверим, что останется<br><em>за отделкой.</em>'],
 ['patio','Ваши приоритеты','Террасу можно отложить.<br>А стык у двери проверим<br><em>уже сейчас.</em>']
]
finish.forEach(([img,title,line],i)=>slides.push({kind:'talk',id:i?idOf(33+i):'master',chapter:4,n:33+i,img,title,line}))
slides.push({kind:'end',id:'semya',title:'Дом для жизни. С расчётом на годы.',img:'family',chapter:4,n:37})
const last=slides.length-1
const find=id=>slides.findIndex(s=>s.id===id)
const images={pencil:'Александр чертит дом за верстаком.',master:'Александр откладывает карандаш и смотрит прямо на вас.',model:'Мастер пододвигает к вам деревянный макет дома.',saw:'Карандаш оставляет тонкую риску по угольнику.',patio:'Мастер раскладывает настил у двери дома.',desk:'',family:'Ребёнок с игрушечным лисёнком стоит у косяка. Родитель отмечает карандашом рост дочери.'}
const home=$('#pic-home'), coverHTML=scene.innerHTML, openingNav=bar.innerHTML
const imageNodes={home}
for(const [id,alt] of Object.entries(images)){
 const el=new Image()
 el.id='pic-'+id;el.alt=alt;el.decoding='async';el.setAttribute('aria-hidden','true');el.fetchPriority=(id==='pencil'||id==='master')?'auto':'low'
 el.src='./dom/art/'+id+'.webp';$('#cinema').append(el);imageNodes[id]=el
}
$('#atmos').innerHTML=Array.from({length:42},(_,i)=>'<i style="left:'+((i*43.31)%92)+'%;top:'+((i*77.74)%78+10)+'%;width:'+(i%3+1)+'px;height:'+(i%3+1)+'px;--delay:-'+i*.71+'s;--d:'+(i%5+4)+'s"></i>').join('')
const read=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const key='nowitsky.questions.v1'
const initial=read(key)
const saved=new Set(Array.isArray(initial)?initial.filter(n=>topics[n-1]):[])
const savedTopics=()=>topics.filter(o=>saved.has(o.n))
function changed(){
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{}
 $('.amount').hidden=!saved.size;$('.amount').textContent=saved.size
 const btn=$('.save')
 if(btn){
  const on=saved.has(+btn.dataset.save)
  btn.setAttribute('aria-pressed',on)
  btn.innerHTML=icon('save')+(on?'Вопрос сохранён':'Сохранить вопрос')
  btn.title=topics[+btn.dataset.save-1].question
 }
}
changed()
setupContact($('#contact'),()=>savedTopics().map(t=>t.question))
const dc=$('#contents'),dq=$('#questions')
const closeIcon='<button class="close" data-close aria-label="Закрыть">'+icon('close')+'</button>'
function contents(){
 let menu='<div class="sheet"><div class="rows"><h2 id="contentsTitle">Главы</h2>'+closeIcon+'</div>'
 const line=(id,name,img,kids='',active=false)=>'<div class="menuLine" '+(active?'aria-current="true"':'')+'><button data-to="'+id+'"><img src="./dom/art/'+img+'.webp" alt="">'+name+'</button>'+(kids?'<button class="expand" aria-expanded="false" aria-label="Темы главы «'+name+'»">'+icon('plus')+'</button>':'')+'</div>'+(kids?'<div class="subchap" hidden>'+kids+'</div>':'')
 menu+=line('nachalo','Знакомство','home',null,current<4)
 for(const [i,c] of chapters.entries()){
  const kids=slides.filter(o=>o.chapter===i&&o.kind!=='cover').map(o=>'<button data-to="'+o.id+'" '+(slides[current]===o?'aria-current="true"':'')+'>'+o.title+'</button>').join('')
  menu+=line(c.slug,c.name,c.img,kids,slides[current].chapter===i)
 }
 dc.innerHTML=menu+'<button class="link" data-dialog="questions">'+icon('save')+'Мои вопросы'+(saved.size?' ('+saved.size+')':'')+'</button><button class="pill rust" data-dialog="contact">Обсудить дом</button></div>'
}
function questions(){
 const items=savedTopics()
 dq.innerHTML='<div class="sheet"><div class="rows"><h2 id="qTitle">Мои вопросы</h2>'+closeIcon+'</div>'+(!items.length?
 '<p>На страницах с чертежами нажмите «Сохранить вопрос». Здесь соберётся ваш список для разговора с подрядчиком.</p><button class="pill rust" data-to="detal-1">К первому чертежу</button><button class="link" data-preset>Добавить пять основных вопросов</button>':
 '<p>Список для встречи с подрядчиком. Нажмите на вопрос, чтобы вернуться к чертежу.</p><ul class="list">'+items.map(t=>'<li><button data-to="'+idOf(t.n)+'"><small>'+t.title+'</small>'+t.question+'</button><button class="remove" data-remove="'+t.n+'" aria-label="Убрать вопрос «'+t.title+'»">'+icon('close')+'</button></li>').join('')+'</ul><button class="pill rust" data-dialog="contact">Обсудить с Александром</button><button class="link" data-copy>'+icon('copy')+'Скопировать вопросы</button><p class="status" role="status"></p>')+'</div>'
}
function closeDialog(){document.querySelector('dialog[open]')?.close()}
function dialog(id){
 closeDialog();if(id==='contents')contents();if(id==='questions')questions()
 const el=document.getElementById(id);el.showModal();el.scrollTop=0
}
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left)d.close()})
const tail='<svg class="paper deskPaper" viewBox="0 0 550 224" preserveAspectRatio="none" aria-hidden="true"><path d="M8 106C9 30 107 7 245 6C397 2 495 29 494 111Q494 135 478 154Q493 173 543 183Q488 194 454 177C411 204 339 217 239 217C94 218 3 184 8 106Z"/></svg><svg class="paper mobilePaper" viewBox="0 0 500 260" preserveAspectRatio="none" aria-hidden="true"><path d="M3 140C3 67 104 32 239 32Q275 32 304 34Q339 22 352 0Q349 21 341 38C445 47 498 86 498 145C498 219 410 253 249 254C103 255 3 224 3 140Z"/></svg>'
const line='<svg class="brush" viewBox="0 0 160 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 10Q72 0 158 5M136 7Q98 5 26 11"/></svg>'
const speech=s=>'<div class="bubble '+(s.line.split('<br>').length>2?'long':'')+'">'+tail+'<p>'+s.line.replace('</em>',line+'</em>')+'</p></div>'
const atlas=[[structure,moveStructure],[compare,moveCompare],[estimate,moveEstimate],[saving,moveSaving]]
const replay='<button aria-label="Повторить анимацию чертежа" title="Повторить" class="replay" data-repeat><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button>'
function page(s){
 return '<article class="book"><div class="copy"><span class="kicker">'+chapters[s.chapter].short+'</span><h2>'+s.title+'</h2><p>'+s.description+'</p><p class="ask">'+s.question+'</p><button class="save" data-save="'+s.n+'"></button></div><div class="drawing" role="group" aria-label="Схема. '+s.title+'">'+atlas[s.chapter][0](s.n)+replay+'</div></article>'
}
const costs='<article class="book"><div class="copy"><span class="kicker">Учебный пример</span><h2>Какое окно дешевле?</h2><p>В смете Б доставка и отделка откосов уже входят в 265 000 ₽. В смете А их считают отдельно. Добавьте обе работы и сравните полную стоимость.</p><p class="ask">Сравнивайте одинаковый объём работ.</p></div><div class="bill"><div class="rows">Смета А · окно<strong>240 000 ₽</strong></div><label><input id="delivery" type="checkbox"><span>Доставка</span>10 000 ₽</label><label><input id="finish" type="checkbox"><span>Откосы</span>20 000 ₽</label><div class="rows">Итого А<strong id="total">240 000 ₽</strong></div><div class="rows">Итого Б<strong>265 000 ₽</strong></div><div class="result" role="status"></div></div></article>'
let extras=[false,false]
function updateBill(){
 const sum=240000+10000*extras[0]+20000*extras[1]
 $('#total').textContent=sum.toLocaleString('ru-RU')+' ₽'
 $('.result').textContent=extras.every(Boolean)?'При равном составе Б дешевле на 5 000 ₽.':extras[0]?'Осталось добавить откосы.':extras[1]?'Осталось добавить доставку.':'Разница 25 000 ₽. Состав работ разный.'
}
function footer(s,i){
 if(!i)return openingNav
 const c=chapters[s.chapter],pos=s.n&&c?' <span class="extra">·</span> '+(s.n-c.from+1)+' / '+(c.to-c.from+1):''
 return '<button class="minor" data-dialog="contents">'+icon('open')+'<span>'+(c?c.short:'Знакомство')+'</span>'+pos+'</button><div class="pageNav"><button class="quiet" data-go="prev">Назад</button><button class="cream pill" data-go="'+(i===last?'start':'next')+'">'+(i===last?'Сначала':s.kind==='cover'?'Открыть главу':'Дальше')+'</button></div>'
}
let current=-1,step=1,activeDraw,anim=0,lastP=-1,fromButton=false
function draw(p){
 if(!activeDraw)return
 lastP=p
 const s=slides[current]
 atlas[s.chapter][1](activeDraw,s.n,reduced.matches?1:clamp(p))
}
function play(){
 cancelAnimationFrame(anim);if(!activeDraw)return
 const start=performance.now()
 function tick(now){const p=clamp((now-start)/1550);draw(p);if(p<1&&!reduced.matches)anim=requestAnimationFrame(tick)}
 anim=requestAnimationFrame(tick)
}
function show(i,animate=false){
 if(current===i){if(animate&&activeDraw)play();return}
 cancelAnimationFrame(anim);current=i;activeDraw=null;lastP=-1
 const s=slides[i]
 stage.dataset.kind=s.kind;stage.dataset.photo=s.img
 Object.entries(imageNodes).forEach(([id,im])=>{im.classList.toggle('visible',id===s.img);im.setAttribute('aria-hidden',String(id!==s.img))})
 $('#atmos').hidden=s.kind==='page'||s.kind==='cost'
 const c=chapters[s.chapter]
 if(s.kind==='start')scene.innerHTML=coverHTML
 if(s.kind==='cover')scene.innerHTML='<div class="caption chap"><span class="kicker">Глава '+['первая','вторая','третья','четвёртая'][s.chapter]+'</span><h2>'+s.title+'</h2><p>'+s.line+'</p></div>'
 if(s.kind==='talk')scene.innerHTML=speech(s)
 if(s.kind==='page'){
   scene.innerHTML=page(s);activeDraw=$('.drawing');changed()
   draw(animate?0:.1);if(animate)play()
 }
 if(s.kind==='cost'){
  scene.innerHTML=costs
  document.querySelectorAll('.bill input').forEach((e,k)=>{e.checked=extras[k];e.onchange=()=>{extras[k]=e.checked;updateBill()}})
  updateBill()
 }
 if(s.kind==='end')scene.innerHTML='<div class="caption final"><span class="kicker">Александр Новицкий</span><h2>Дом для жизни.<br>С расчётом на годы.</h2><p>Вы должны понимать, за что платите. Давайте разберём ваш план и решим, что сделать сейчас, а что оставить на потом.</p><button class="pill cream" data-dialog="contact">Обсудить свой дом</button></div>'
 const focusKey=bar.contains(document.activeElement)?document.activeElement.dataset.go:null
 bar.innerHTML=footer(s,i)
 if(focusKey)bar.querySelector('[data-go="'+focusKey+'"]')?.focus({preventScroll:true})
 $('#read').textContent=s.kind==='talk'?$('.bubble p').innerText:s.title
 try{history.replaceState(null,'','#'+s.id)}catch{}
}
let xprev=-1
function render(){
 const x=Math.max(0,Math.min(last,scrollY/step))
 if(Math.abs(xprev-x)<.00001)return
 const i=Math.min(last,Math.floor(x+.00001)),t=clamp(x-i)
 const program=fromButton;fromButton=false
 xprev=x
 show(i,program)
 const s=slides[i]
 if(activeDraw&&!program){cancelAnimationFrame(anim);draw(.08+.92*clamp(t/.84))}
 $('.progress div').style.transform='scaleX('+(x/last)+')'
 if(!reduced.matches&&i===0){
   const k=rub(clamp((t-.12)/.88))
   home.style.transform='scale('+(1+1.2*k)+')'
   $('.opening').style.opacity=1-clamp(t*1.9)
   $('.opening').style.translate='0 '+(-t*55)+'px'
 }
 if(i!==0)home.style.transform=''
}
function go(i){
 if(i<0||i>last)return
 closeDialog();const viaMath=Math.ceil((i+(slides[i].kind==='page'?.85:.0001))*step)
 fromButton=true;xprev=-1;window.scrollTo({top:i?viaMath:0,behavior:'instant'});render()
}
function layout(){
 const old=current
 step=Math.max(270,Math.round(window.innerHeight*.72))
 track.style.height=(step*last+innerHeight+3)+'px'
 if(old>=0){const frac=xprev-old;window.scrollTo(0,Math.round(step*(old+frac)))}
 xprev=-1;render()
}
let queued=false
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;render()})}},{passive:true})
addEventListener('resize',layout)
document.addEventListener('click',async e=>{
 const el=e.target.closest('button,a');if(!el)return
 const d=el.dataset
 if(el.classList.contains('logo')){e.preventDefault();go(0)}
 if(d.go)go(d.go==='start'?0:current+(d.go==='next'?1:-1))
 if(d.to)go(find(d.to))
 if(d.dialog)dialog(d.dialog)
 if('close'in d)closeDialog()
 if('repeat'in d)play()
 if(el.classList.contains('expand')){
   const sub=el.parentElement.nextElementSibling;sub.hidden=!sub.hidden;el.setAttribute('aria-expanded',String(!sub.hidden))
 }
 if(d.save){let n=+d.save;saved.has(n)?saved.delete(n):saved.add(n);changed();$('#read').textContent=el.textContent}
 if(d.remove){saved.delete(+d.remove);changed();questions()}
 if('preset'in d){[1,7,12,17,24].forEach(n=>saved.add(n));changed();questions()}
 if('copy'in d){
  const all=savedTopics().map((o,i)=>(i+1)+'. '+o.question).join('\n')
  try{await navigator.clipboard.writeText(all);$('.status').textContent='Вопросы скопированы'}
  catch{const t=document.createElement('textarea');t.value=all;t.readOnly=true;$('.status').replaceChildren(t);t.focus();t.select()}
 }
})
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||$('dialog[open]')||e.target.matches('input,textarea,select')||e.key===' '&&e.target.matches('button'))return
 const to={ArrowLeft:current-1,ArrowUp:current-1,ArrowDown:current+1,ArrowRight:current+1,PageDown:current+1,PageUp:current-1,' ':current+(e.shiftKey?-1:1),Home:0,End:last}[e.key]
 if(Number.isInteger(to)){e.preventDefault();go(to)}
})
history.scrollRestoration='manual'
const entry=find(location.hash.slice(1))
layout();if(entry>0)go(entry)
addEventListener('hashchange',()=>{const n=find(location.hash.slice(1));if(n>=0)go(n)})
