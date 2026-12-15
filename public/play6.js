(()=>{
'use strict';
const en=document.documentElement.lang==='en', t=(a,b)=>en?b:a, $=s=>document.getElementById(s);
const {kinds,levels,unit,hit,route,rect,circ,group,label,symbols:defs,background,itemGraphic,outline,trail,encode}=window.KBDeckParts;
const rate=window.LadnyCalc.RATES.terracePerM2;
const format=n=>n.toLocaleString(en?'en-US':'ru-RU')+(en?' RUB':' ₽');
const board=$('deck'),state=levels.map(()=>({width:10,items:[],history:[],cleared:false}));
let index=0,active=0,rot=false,showHint=false,hold=null,cursor=null,win=false;
const level=()=>levels[index],stateNow=()=>state[index],width=()=>stateNow().width,area=()=>width()*1.5;
const task=()=>level()[3],kind=i=>task()[i][0],piece=i=>stateNow().items[i];
function dims(i,turned=false){const [a,b]=kinds[kind(i)];return turned?[b,a]:[a,b]}
function box(i,x,y,turn){const [w,h]=dims(i,turn);return {x,y,w,h,turn}}
function clear(a,i){return a.x>=0&&a.y>=0&&a.x+a.w<=width()&&a.y+a.h<=6&&!stateNow().items.some((b,k)=>k!==i&&b&&hit(a,b))}
function solution(){return task().map(([,x,y,r],i)=>box(i,x,y,!!r))}
function valid(){const done=task().every((a,i)=>piece(i));return done&&area()<=level()[2]&&route(index,width(),stateNow().items)!==null}
function firstFree(){return task().findIndex((a,i)=>!piece(i))}
function mark(b,value){b.setAttribute('aria-pressed',String(!!value))}
function say(msg,error=false){$('status').textContent=msg;$('status').className=error?'error':win?'ok':''}
function remember(){const s=stateNow();s.history.push([s.width,s.items.slice(),active,rot]);if(s.history.length>80)s.history.shift()}
function pick(i){active=i;rot=!!piece(i)?.turn;cursor=null}
function fit(x,y){
 const [w,h]=dims(active,rot);
 return box(active,Math.max(0,Math.min(width()-w,Math.round(x-w/2))),Math.max(0,Math.min(6-h,Math.round(y-h/2))),rot)
}
function put(a){
 if(!clear(a,active)){say(t('Здесь тесно. Выберите свободное место.','No room here. Try an open spot.'),true);return}
 remember();const i=active;stateNow().items[i]=a;
 const next=firstFree();if(next!==-1)pick(next);else cursor=null;
 draw(i);
}
function selectLevel(n){index=n;showHint=false;pick(Math.max(0,firstFree()));draw()}
function resize(w){
 if(w===width())return;
 remember();const s=stateNow(),dx=(w-s.width)/2;
 s.width=w;s.items=s.items.map(b=>b&&b.x+dx>=0&&b.x+dx+b.w<=w?{...b,x:b.x+dx}:null);
 pick(Math.max(0,firstFree()));draw()
}
function turn(){
 if(dims(active)[0]===dims(active)[1])return;
 const b=piece(active);rot=!rot;
 if(!b){cursor=cursor?fit(cursor.x+cursor.w/2,cursor.y+cursor.h/2):null;draw();return}
 const other=fit(b.x+b.w/2,b.y+b.h/2);
 if(clear(other,active)){rot=!rot;remember();rot=!rot;stateNow().items[active]=other;cursor=null;draw(active)}
 else{rot=!rot;say(t('Сдвиньте предмет перед поворотом.','Move it away from neighbouring pieces first.'),true)}
}
function undo(){const s=stateNow();if(!s.history.length)return;[s.width,s.items,active,rot]=s.history.pop();cursor=null;draw()}
function symbols(){
 board.innerHTML='<defs>'+defs()+'</defs><g id="terrain"></g><g id="trail"></g><g id="marks"></g><g id="objects"></g><g id="ghost" pointer-events="none"></g>';
}
let cache='';
function paintDeck(){
 const code=index+'-'+width();
 if(cache===code)return;cache=code;
 board.setAttribute('viewBox',[-65,-77,width()*unit+130,6*unit+167].join(' '));
 $('terrain').innerHTML=background(index,width(),en)
}
function object(i,b,ghost=false){return itemGraphic(kind(i),b,ghost)}
function trace(path){return trail(index,width(),path)}
function preview(b){
 const p=$('ghost');
 if(!b){p.innerHTML='';return}
 const ok=clear(b,active),x=b.x*unit,y=b.y*unit;
 p.innerHTML=rect(x,y,b.w*unit,b.h*unit,ok?'#224b3c45':'#96280f55',6)+'<g opacity=".75">'+object(active,b,true)+'</g>'+outline(b,ok?'#fff':'#af3012')
}
function draw(land=-1){
 const s=stateNow(),path=route(index,s.width,s.items);
 win=valid();if(win)s.cleared=true;
 $('round').textContent=t('Задача ','Challenge ')+(index+1)+t(' из ',' of ')+levels.length;
 $('levelName').textContent=level()[0];$('goal').textContent=level()[1];
 for(const [i,btn] of [...$('chapters').children].entries()){mark(btn,i===index);btn.classList.toggle('cleared',state[i].cleared)}
 mark($('short'),s.width===10);mark($('long'),s.width===14);
 const over=area()>level()[2];
 $('sum').textContent=format(area()*rate);$('sum').className=over?'error':'';
 $('budget').textContent=t('Лимит ','Budget ')+format(level()[2]*rate);
 $('path').textContent=path?t('Проход свободен','Path clear'):t('Проход закрыт','Path blocked');
 $('path').className=path?'ok':'error';
 $('count').textContent=t('На месте ','Placed ')+s.items.filter(Boolean).length+' / '+task().length;
 $('count').className=firstFree()<0?'ok':'';
 $('undo').disabled=!s.history.length;
 $('turn').disabled=dims(active)[0]===dims(active)[1];
 mark($('hint'),showHint);
 paintDeck();
 $('trail').innerHTML=trace(path);
 $('objects').innerHTML=s.items.map((b,i)=>!b?'':'<g class="placed'+(i===land?' drop':'')+'">'+object(i,b)+(active===i&&!win?outline(b):'')+'</g>').join('');
 $('marks').innerHTML=showHint&&area()===level()[2]?solution().map((b,i)=>outline(b,'#182a21',true)+group((b.x+b.w/2)*unit,(b.y+b.h/2)*unit,circ(0,0,18,'#17251f')+label(0,7,i+1))).join(''):'';
 preview(cursor);
 $('pieces').hidden=win;$('done').hidden=!win;
 if(win){
  $('praise').textContent=t('Место нашлось для всех!','Room for everyone!');
  $('lesson').textContent=index===0&&area()===15?level()[4]:index===0?t('Путь в сад свободен.','The path is clear.'):level()[4];
  $('next').textContent=index===levels.length-1?t('Сыграть ещё раз','Play again'):t('Следующая задача','Next challenge');
  say(t('Готово! Терраса ','Success! A ')+area()+t(' м², бюджет соблюдён.',' m² deck within budget.'))
 }else{
  if($('pieces').dataset.level!==String(index)){
   $('pieces').dataset.level=String(index);
   $('pieces').innerHTML=task().map(([k],i)=>{
    const [w,h,name]=kinds[k];
    return '<button type="button" data-piece="'+i+'" class="tile"><svg viewBox="-5 -5 '+(w*60+10)+' '+(h*60+10)+'" aria-hidden="true"><use href="#f-'+k+'"/></svg><span>'+name+'</span><small></small></button>'
   }).join('');
   [...$('pieces').children].forEach((el,i)=>{
    el.onclick=e=>{if(!e.detail){pick(i);draw();board.focus({preventScroll:true})}};
    el.onpointerdown=e=>begin(e,i,true)
   })
  }
  [...$('pieces').children].forEach((el,i)=>{
   mark(el,active===i);el.classList.toggle('in',!!piece(i));
   const [w,h]=dims(i,i===active?rot:piece(i)?.turn);
   const str=[w,h].map(a=>(a/2).toLocaleString(en?'en':'ru')).join('×')+t(' м',' m');
   el.querySelector('small').textContent=str;
   el.querySelector('span').textContent=(showHint?(i+1)+'. ':'')+kinds[kind(i)][2];
   el.setAttribute('aria-label',kinds[kind(i)][2]+', '+str+(piece(i)?t(', на месте',', placed'):''));
  });
  if(showHint)say(area()!==level()[2]?t('Для этой схемы выберите ','For this layout choose ')+(level()[2]===15?'5 × 3':'7 × 3')+t(' м.',' m.'):t('Совместите предметы с контурами по номерам.','Match the pieces to the numbered outlines.'));
  else if(over)say(t('Бюджет превышен. Выберите 5 × 3 м.','Over budget. Choose 5 × 3 m.'),true);
  else if(!path)say(t('Освободите проход в две клетки от кухни к саду.','Make a path two squares wide from kitchen to garden.'),true);
  else {const name=kinds[kind(active)][2];say(t('Выбор — '+name.toLowerCase()+'. Нажмите на террасу или перетащите предмет.',name+' selected. Tap the deck or drag the piece.'))}
 }
}

function point(e){
 const matrix=board.getScreenCTM();
 if(!matrix)return null;
 const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()),x=q.x/unit,y=q.y/unit;
 if(x<0||y<0||x>=width()||y>=6)return null;
 return [x,y]
}
function begin(e,i,tile=false){
 if(e.button!==0||hold)return;
 if(i>=0)pick(i);
 hold={startX:e.clientX,startY:e.clientY,pointer:e.pointerId,tile,picking:i>=0};
 e.currentTarget.setPointerCapture(e.pointerId);
 board.classList.add('holding');
 if(i>=0)draw()
}
function clearHold(){
 hold=null;board.classList.remove('holding');preview(null)
}
board.onpointermove=e=>{
 if(hold||e.pointerType!=='mouse'||win||cursor)return;
 const q=point(e);
 if(!q||stateNow().items.some(b=>b&&q[0]>=b.x&&q[0]<b.x+b.w&&q[1]>=b.y&&q[1]<b.y+b.h)){preview(null);return}
 preview(fit(...q))
};
board.onpointerleave=()=>{if(!hold&&!cursor)preview(null)};
board.onpointerdown=e=>{
 const q=point(e);if(!q)return;
 const [x,y]=q;
 const i=stateNow().items.findIndex(b=>b&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
 begin(e,i)
};
document.addEventListener('pointermove',e=>{
 if(!hold||hold.pointer!==e.pointerId)return;
 const q=point(e);
 if(!hold.moved&&Math.hypot(hold.startX-e.clientX,hold.startY-e.clientY)<5)return;
 hold.moved=true;
 if(q)preview(fit(...q));else preview(null)
});
document.addEventListener('pointerup',e=>{
 if(!hold||hold.pointer!==e.pointerId)return;
 const q=point(e),tapPick=hold.picking&&!hold.moved;
 clearHold();if(q&&!tapPick)put(fit(...q))
});
document.addEventListener('pointercancel',clearHold);
window.addEventListener('blur',clearHold);
board.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
 e.preventDefault();
 const [w,h]=dims(active,rot);
 if(!cursor)cursor=piece(active)||fit(width()/2,3);
 if(e.key==='Enter'||e.key===' '){put(cursor);return}
 let dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
 cursor=fit(cursor.x+w/2+dx,cursor.y+h/2+dy);preview(cursor);
 say(t('Столбец ','Column ')+(cursor.x+1)+t(', ряд ',', row ')+(cursor.y+1)+(clear(cursor,active)?t('. Enter для установки.','. Enter to place.'):t('. Уже занято.','. Occupied.')))
};
board.onblur=()=>{cursor=null;preview(null)};
document.addEventListener('keydown',e=>{
 if($('guide').open||hold||e.altKey)return;
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();undo()}
 else if(!e.ctrlKey&&!e.metaKey&&e.code==='KeyR'){e.preventDefault();turn()}
});
$('rules').onclick=()=>$('guide').showModal();
$('close').onclick=$('resume').onclick=()=>$('guide').close();
$('short').onclick=()=>resize(10);$('long').onclick=()=>resize(14);
$('turn').onclick=turn;$('undo').onclick=undo;
$('reset').onclick=()=>{remember();stateNow().items=[];stateNow().width=10;selectLevel(index)};
$('hint').onclick=()=>{showHint=!showHint;draw()};
$('next').onclick=()=>{
 if(index===levels.length-1){for(const s of state)Object.assign(s,{width:10,items:[],history:[],cleared:false});selectLevel(0)}
 else selectLevel(index+1);
 board.focus({preventScroll:true})
};
$('keep').onclick=()=>{
 if(!valid())return;
 if(!window.KBHome){say(t('Черновик недоступен. Перезагрузите страницу.','Draft unavailable. Please reload.'),true);return}
 window.KBHome.update({terrace:area(),game:level()[0],layout:encode(index,width(),stateNow().items)});
 if(typeof window.KBHome.stored==='function'&&!window.KBHome.stored()){
   say(t('Черновик не сохранился. Разрешите сохранение в браузере и повторите попытку.','The draft could not be saved. Allow browser storage and try again.'),true);return
 }
 location.href='./#my-home'
};
levels.forEach((l,i)=>{
 const btn=document.createElement('button');btn.textContent=i+1;
 btn.setAttribute('aria-label',t('Задача ','Challenge ')+(i+1)+'. '+l[0]);
 btn.onclick=()=>selectLevel(i);$('chapters').appendChild(btn)
});
symbols();selectLevel(0);
})();

