(()=>{
 'use strict';
 const $=(s,root=document)=>root.querySelector(s);
 const all=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const selected=s=>s?.options[s.selectedIndex]?.textContent||'';
 const config=$('.workfront'),topic=config?.dataset.title;
 const region=$('#region5'),scope=$('#scope5'),slots=$('.kb-months'),inquiry=$('#askMonth');
 const dialog=$('#lead-dialog'),form=$('form',dialog),files=form.elements.files;
 const typeLabel=()=>topic||selected(scope);
 function updateComparison(range){
    const wrap=range.parentElement;
    wrap.style.setProperty('--cut',range.value+'%');
    range.setAttribute('aria-valuetext',t('Исходный фасад занимает ','Original facade occupies ')+range.value+'%');
    $('.kb-origin',wrap).hidden=range.value<15;
    $('.kb-made',wrap).hidden=range.value>85;
 }
 all('.kb-divider').forEach(range=>{range.oninput=()=>updateComparison(range);updateComparison(range)});
 all('[data-choose]').forEach(btn=>btn.onclick=()=>{
    all('[data-choose]').forEach(el=>{
      const on=el===btn;
      el.setAttribute('aria-expanded',String(on));
      document.getElementById(el.getAttribute('aria-controls')).hidden=!on;
    });
    all('[data-preview]').forEach(pic=>{
      pic.hidden=pic.dataset.preview!==btn.dataset.choose;
      if(!pic.hidden&&!reduced.matches)pic.animate([{opacity:.35,transform:'scale(1.035)'},{opacity:1,transform:'none'}],{duration:460,easing:'ease-out'});
    });
    if(scope)scope.value=String(Number(btn.dataset.choose)+1);
    if(innerWidth<800&&$('.more-image').getBoundingClientRect().bottom<110)$('#extensions').scrollIntoView({block:'start'});
 });
 let chosen=false;
 const choice=()=>chosen ? $('#chosenName')?.textContent : '';
 $('#briefNext')?.addEventListener('click',()=>{if(scope)scope.value='0'});
 for(const action of all('.hero-actions a')){
   action.addEventListener('click',()=>{
     if(scope&&['#brief','#extensions'].includes(action.hash))scope.value=({'#brief':'0','#extensions':String(Number($('[data-choose][aria-expanded="true"]')?.dataset.choose||0)+1)})[action.hash]||'0';
   });
 }
 all('[data-idea]').forEach(btn=>btn.onclick=()=>{
   chosen=true;
   all('[data-idea]').forEach(el=>el.setAttribute('aria-pressed',String(btn===el)));
   $('#chosenName').textContent=btn.textContent;
   $('#chosenText').textContent=btn.dataset.text;
   if(!reduced.matches)$('#chosenText').animate([{opacity:.3},{opacity:1}],{duration:270});
 });
 const details=document.createElement('div');
 details.className='detail-rack';
 details.innerHTML='<label>'+t('Регион','Region')+'<select id="formRegion">'+region.innerHTML+'</select></label>'+
  '<label>'+t('Начало работ','Start month')+'<select id="formMonth"><option value="">'+t('Срок гибкий','Flexible')+'</option></select></label>'+
  '<label>'+t('Ваш бюджет, если уже определились','Budget, if known')+'<input id="formBudget" autocomplete="off" maxlength="60" placeholder="'+t('Например, до 600 000 ₽','For example, up to ₽600,000')+'"></label>';
 $('.file-field',form).before(details);
 const contactMonth=$('#formMonth'),contactRegion=$('#formRegion'),budget=$('#formBudget');
 const summary=document.createElement('details');
 summary.className='payloadNote';summary.hidden=true;
 const caption=document.createElement('summary'),body=document.createElement('div');
 caption.style.cursor='pointer';body.style.whiteSpace='pre-line';
 summary.append(caption,body);
 form.elements.message.closest('.field').before(summary);
 const extra=document.createElement('div');
 extra.className='payloadNote';extra.hidden=true;
 $('.file-field',form).after(extra);
 // Keep the first contact short. On a service page the photo stays visible.
 const more=document.createElement('details'),moreTitle=document.createElement('summary');
 more.className='extra12';more.append(moreTitle);
 details.before(more);more.append(details);
 if(!config)more.append($('.file-field',form),extra);
 moreTitle.textContent=config?t('Регион, сроки и бюджет','Location, timing and budget'):t('Регион, сроки и бюджет','Location, timing and budget');
 let preferred='',monthNames={},active=null,pendingFiles=null,editor=null,attachmentMsg='';
 const budgets=new Map();
 const pad=n=>String(n).padStart(2,'0');
 const toISO=d=>d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate());
 function confirmMonth(key){
   preferred=key||'';contactMonth.value=preferred;
   all('button',slots).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.month===preferred)));
   $('#calLive').textContent=preferred?monthNames[key]+t(' · Запрос на начало работ. Дату согласуем лично.',' · A request only. We’ll confirm the date in person.'):t('Можно оставить заявку и без точной даты.','You can also enquire without a date.');
 }
 function refreshRegion(){
   contactRegion.value=region.value;
   const help=$('#rNote');help.hidden=!region.value;
   help.textContent=({ul:t('Согласуем встречу на участке или на текущей стройке.','We can meet on your plot or on a current build.'),msk:t('Сначала обсудим задачу по фото. Отдельно оценим проезд и проживание бригады.','We’ll review photos first, then estimate crew travel and accommodation separately.'),other:t('В сообщении укажите населённый пункт. Я проверю возможность выезда.','Please include your town in the message so I can check travel options.')})[region.value]||'';
 }
 region.onchange=refreshRegion;
 contactMonth.onchange=()=>{confirmMonth(contactMonth.value);KBHome.update({month:preferred})};
 contactRegion.onchange=()=>{
   region.value=contactRegion.value;
   refreshRegion();
   KBHome.update({region:region.value});
   refreshLead();
 };
 function fillCalendar(data){
   const isDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&toISO(new Date(x))===x;
   const {start,end,busy,updated}=data;
   if(![start,end,updated].every(isDate)||end<start||Date.parse(end)-Date.parse(start)>3*366*86400000||!Array.isArray(busy)||busy.some(b=>!Array.isArray(b)||b.length!==2||!b.every(isDate)||b[1]<b[0]))throw Error('invalid calendar');
   const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Ulyanovsk',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());
   let open=0,partial=0;
   for(const d=new Date(start.slice(0,7)+'-01');toISO(d)<=end;d.setUTCMonth(d.getUTCMonth()+1)){
     const ym=toISO(d).slice(0,7),y=d.getUTCFullYear(),m=d.getUTCMonth();
     const days=new Date(Date.UTC(y,m+1,0)).getUTCDate();
     let free=0;
     for(let day=1;day<=days;day++){
       const key=ym+'-'+pad(day);
       if(key>=start&&key<=end&&key>=today&&!busy.some(([a,b])=>a<=key&&key<=b))free++;
     }
     const text=d.toLocaleString(en?'en-US':'ru-RU',{month:'long',timeZone:'UTC'});
     const month=text.slice(0,1).toUpperCase()+text.slice(1),label=month+' '+y;
     const btn=document.createElement('button');
     btn.textContent=start.slice(0,4)===end.slice(0,4)?month:label;
     const dot=document.createElement('i');btn.prepend(dot);
     btn.dataset.month=ym;btn.disabled=!free;
     btn.setAttribute('aria-pressed','false');
     const availability=free===days?t('свободно','available'):free?t('частично свободно','partly available'):t('недоступно','unavailable');
     btn.setAttribute('aria-label',label+', '+availability);btn.title=availability;
     if(free&&free<days){btn.className='partial';partial++}
     if(free){
       open++;monthNames[ym]=label;
       const opt=document.createElement('option');opt.value=ym;opt.textContent=label;contactMonth.append(opt);
       btn.onclick=()=>{confirmMonth(ym===preferred?'':ym);KBHome.update({month:preferred})};
     }
     slots.append(btn);
   }
   const yr=start.slice(0,4),ey=end.slice(0,4);
   $('#calYear').textContent=ey===yr?yr:yr+'–'+ey;
   $('#calInfo').textContent=(open===0?t('Уточните даты','Check dates'):partial?t('Зелёный — свободно, охра — частично','Green · open, ochre · partial'):t('Свободно','Available'))+' · '+new Date(updated).toLocaleDateString(en?'en-GB':'ru-RU',{timeZone:'UTC'});
   if(open===slots.children.length&&!partial)$('#calInfo').textContent=t('Все месяцы свободны на ','All months open as of ')+new Date(updated).toLocaleDateString(en?'en-GB':'ru-RU',{timeZone:'UTC'});
   const k=new URLSearchParams(location.search).get('start')||KBHome.get().month;
   confirmMonth(monthNames[k]?k:'');
   if(k)KBHome.update({month:preferred});
   addEventListener('kb:refresh',()=>{const m=KBHome.get().month;confirmMonth(monthNames[m]?m:'')});
 }
 refreshRegion();confirmMonth('');
 fetch('/workshop/availability.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('calendar');return r.json()}).then(fillCalendar).catch(()=>{
    $('#calInfo').textContent=t('Уточните свободные даты у Александра','Ask Alexander for availability');
    $('#calLive').textContent=t('Можно указать пожелания по срокам в заявке.','Tell us your preferred dates in the enquiry.');
 });
 // A month or region alone also creates a saved plan. It is not a quote request.
 function selectedEstimate(d){
   try{if(sessionStorage.getItem('kb:estimate:12')==='yes')return true}catch{}
   return d.area!==71||d.terrace!==21||d.kit!=='finish'||d.floors!==1||
     d.foundation!=='screw'||d.roofing!=='seam'||d.sauna||d.distance>0||
     Object.keys(d.upgrades).length>0||!!d.game;
 }
 function refreshLead(){
   if(!active)return;
   const d=KBHome.get();
   const lang=en?'en':'ru';
   let text=active.text, title='', calc='';
   if(active.estimate){
     const plan={...d,scope:0};
     const estimate=LadnyCalc.calculate(plan,lang);
     text=KBHome.summary(plan,false);
     calc=JSON.stringify(estimate.params);
     title=t('Дом ','House ')+plan.area+t(' м²',' m²')+' · ≈ '+KBHome.money(estimate.total);
   }else if(active.brief){
     text=$('#sendBrief')?.dataset.briefMessage||KBHome.traits(d);
     title=t('Ваши пожелания','Your preferences');
   }
   // Both the estimate and the reviewed brief already contain delivery details.
   const delivery=LadnyCalc.deliverySummary(d,lang);
   const regionText=contactRegion.value&&(!delivery||!text.split('\n').includes(delivery))?selected(contactRegion):'';
   const header=[regionText,contactMonth.value?t('Начало работ — ','Start — ')+selected(contactMonth):'',
     budget.value.trim()?t('Бюджет — ','Budget — ')+budget.value.trim():''].filter(Boolean).join(' · ');
   summary.hidden=!title||!text;
   caption.textContent=title;
   body.textContent=text;
   form.dataset.calc=calc;
   return [header,text,files.files.length&&attachmentMsg].filter(Boolean).join('\n');
 }
 function showNote(){
   extra.replaceChildren();extra.hidden=!files.files.length;
   if(!files.files.length)return;
   extra.append(t('Приложите файлы в почте','Attach these files in your email app')+' · '+[...files.files].map(f=>f.name).join(', '));
   const remove=document.createElement('button');remove.type='button';
   remove.textContent=t('Убрать вложения','Remove attachments');
   remove.onclick=()=>{files.value='';showNote();files.focus()};
   extra.append(remove);
 }
 files.addEventListener('change',showNote);
 form.addEventListener('reset',()=>{
   if(active)budgets.delete(active.key);
   attachmentMsg='';
   queueMicrotask(()=>{showNote();contactMonth.value=preferred;contactRegion.value=region.value;});
 });

 form.addEventListener('kb:lead-open',ev=>{
   const lead=ev.detail,open=lead.opener;
   if(active)budgets.set(active.key,budget.value);
   active=null;
   summary.open=false;summary.hidden=true;
   details.hidden=!open.matches('[data-startwork],#askMonth,#sendBrief,.kb-call,#callBack,.warm,#kbMaster6,#careAsk7,#quoteAsk12,[data-context="house"]');
   more.hidden=details.hidden&&!pendingFiles;
   moreTitle.textContent=details.hidden?t('Фото и эскиз можно приложить в почте','Attach a photo or drawing in your mail app'):
     config?t('Регион, сроки и бюджет','Location, timing and budget'):t('Регион, сроки и бюджет','Location, timing and budget');
   more.open=open===inquiry||!!pendingFiles;
   if(details.hidden)return;

   const houseButton=open.matches('[data-context="house"],#quoteAsk12,#sendBrief,#kbMaster6,#callBack');
   if(houseButton&&!topic){
     if(scope)scope.value='0';
     if(KBHome.get().scope)KBHome.update({scope:0});
   }
   const d=KBHome.get(),care=open.id==='careAsk7';
   const house=!topic&&!care&&(houseButton||scope?.value==='0');
   const estimate=house&&open.id!=='sendBrief'&&
     (open.matches('#quoteAsk12,#kbMaster6,#callBack')||selectedEstimate(d));
   const brief=house&&!estimate&&!!$('#sendBrief')?.dataset.briefMessage;
   const key=care?lead.source:house?'house':typeLabel();
   if(!pendingFiles&&open.closest('.kb-proposal'))chosen=true;
   const text=care?lead.message:house?KBHome.traits(d):[typeLabel(),choice()].filter(Boolean).join('\n');
   active={key,estimate,brief,text};
   budget.value=budgets.get(key)||'';
   if(budget.value || d.month || (d.region && estimate))more.open=true;
   contactMonth.value=care?'':preferred;
   region.value=d.region;refreshRegion();
   if(!care){
     lead.title=estimate?t('Обсудить смету','Discuss the estimate'):
       brief?t('Обсудить пожелания','Discuss my preferences'):
       house&&open.matches('.kb-call')?t('Обсудить проект','Discuss a project'):typeLabel();
     // Keep the entry point for analytics, but let an active service name win.
     if(!house||!open.dataset.leadSource||open===inquiry){
       lead.source=(estimate?t('Расчёт дома','Home estimate'):typeLabel())+
         (open===inquiry?t(' · Календарь',' · Calendar'):'');
     }
   }
   // Keep user input separate so a recalculation can never replace it.
   lead.message=open.id==='callBack'?($('#needs')?.value.trim()||''):'';
   lead.draftKey=open.id==='callBack'?'callback:'+lead.message:key;
   if(pendingFiles){
      files.files=pendingFiles;
      pendingFiles=null;
   }
   refreshLead();
   lead.calc=form.dataset.calc;
   showNote();
 });
 function clearAttachments(){
    files.value='';
    attachmentMsg='';pendingFiles=null;
    showNote();
 }
 // The native close event can arrive after a quick reopen. Clear as soon as open changes.
 dialog.addEventListener('beforetoggle',event=>{if(event.newState==='closed')clearAttachments()});
 new MutationObserver(()=>{if(!dialog.open)clearAttachments()}).observe(dialog,{attributes:true,attributeFilter:['open']});
 form.addEventListener('formdata',e=>{
    if(!active)return;
    const fd=e.formData;
    fd.set('message',[refreshLead(),fd.get('message')].filter(Boolean).join('\n'));
 });
 const host=$('#localFinish');
 if(host&&window.mountFinish){
    const attach=$('#encloseDraft'),info=$('#draftInfo');
    editor=window.mountFinish(host,{lang:en?'en':'ru',onChange(s){
      $('#photoHand').hidden=!s.file||s.demo;info.textContent='';pendingFiles=null;attachmentMsg='';
    }});
    attach.onclick=async()=>{
       const state=editor.getState();
       if(!state.file||state.demo)return;
       attach.disabled=true;
       info.textContent=t('Готовим эскиз на устройстве…','Preparing the sketch locally…');
       try{
         const rendered=await editor.exportFile();
         if(!rendered||dialog.open||state.file!==editor.getState().file||state.finish!==editor.getState().finish)throw Error('photo unavailable');
         const items=new DataTransfer();items.items.add(state.file);items.items.add(rendered);
         pendingFiles=items.files;
         attachmentMsg=t('Примерка отделки — ','Cladding study — ')+state.finish+'.';
         info.textContent=t('Сохраните эскиз и приложите его в почте.','Save the drawing and attach it in your email app.');
         $('[data-startwork]', $('.kb-proposal')).click();
       }catch{
         info.textContent=t('Сохраните JPG и приложите его к заявке через «Получить оценку».','Save the JPG and attach it via Request an estimate.');
       }finally{attach.disabled=false}
    };
 }
})();
