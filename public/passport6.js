(()=>{
'use strict';
const $=id=>document.getElementById(id), en=document.documentElement.lang==='en', t=(ru,gb)=>en?gb:ru;
const money=value=>value.toLocaleString(t('ru-RU','en-GB'),{maximumFractionDigits:2})+' ₽';
const categories={
 work:t('Этапы','Progress'), hidden:t('Скрытые работы','Concealed work'), electric:t('Электрика','Wiring'),
 material:t('Материалы','Materials'), service:t('Обслуживание','Maintenance'), warranty:t('Гарантия','Warranty'), payment:t('Платежи','Payments')
};
const prompts={
 work:t('Начали собирать каркас','Frame assembly started'), hidden:t('Утепление северной стены','North wall insulation'),
 electric:t('Кабели у окна в кухне','Wiring by the kitchen window'), material:t('Масло для террасы','Deck finish'),
 service:t('Обновили покрытие террасы','Renewed deck finish'),
 warranty:t('Гарантия на окна','Window warranty'), payment:t('Оплата за фундамент','Foundation invoice')
};
const kind='karbonbody.owner-journal.v1';
let db,rows=[],active='all',edit=null,photo='',busy=false,dirty=false,unsaved=false;
let home=null,revision=0,ready=false;
const offline=!!window.KBRead;
const maxBytes=12*1024*1024;
const profileUrl='/api/account?lang='+(en?'en':'ru'),journalUrl='/api/account/journal';
async function request(url,body){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),url===profileUrl?12000:45000);
 try{
  const response=await fetch(url,{credentials:'same-origin',cache:'no-store',mode:'same-origin',redirect:'error',signal:controller.signal,
   ...(body?{method:'POST',body,headers:{'Content-Type':'application/json'}}:{})});
  if(!response.ok)throw Error(String(response.status));
  return await response.json();
 }finally{clearTimeout(timer)}
}
const bytes=s=>new Blob([s]).size;
function snapshot(items){
 return JSON.stringify({id:home.id,revision,entries:items});
}
// A saved snapshot is private to the signed-in owner. It never enters IndexedDB.
async function saveOnline(items){
 if(items.length>5000)throw Error('full');
 const body=snapshot(items);
 if(bytes(body)>maxBytes)throw Error('413');
 const saved=await request(journalUrl,body);
 if(saved.id!==home.id||!Number.isSafeInteger(saved.revision)||saved.revision<=revision||saved.count!==items.length)throw Error('receipt');
 revision=saved.revision;rows=items;
}
const today=()=>{const now=new Date();return new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const nice=v=>new Date(v+'T12:00:00').toLocaleDateString(t('ru-RU','en-GB'),{day:'numeric',month:'long',year:'numeric'});
function say(id,text=''){$(id).textContent=text;$(id).hidden=!text}
function box(tag,cls,value=''){const el=document.createElement(tag);el.className=cls;el.textContent=value;return el}
function plan(){
 const app=window.KBHome,c=window.LadnyCalc;
 if(!app||!c||(!home&&!app.exists())){
  say('plan',t('Этапы стройки, материалы и фотографии работ','Milestones, materials and site photos'));say('estimate');return;
 }
 const d=home?.plan||app.get(),lang=en?'en':'ru';
 const month=d.month?new Date(d.month+'-01T12:00:00').toLocaleDateString(t('ru-RU','en-GB'),{month:'long',year:'numeric'}):'';
 const start=month?t('Желаемый старт — ','Preferred start · ')+month:'';
 const prefix=home?'':t('Текущий план · ','Current plan · ');
 if(d.scope>0){
  say('plan',prefix+app.names.scope[d.scope]);
  say('estimate',[c.regionLabel(d.region,lang),start].filter(Boolean).join(' · '));
  return;
 }
 if(home&&app.get().scope>0){
  say('plan',t('История сохранённого дома','Saved home history'));
  say('estimate',t('Выбранные на устройстве работы не меняют смету этого дома.','The work selected on this device leaves the saved home estimate unchanged.'));
  return;
 }
 const p=c.normalize(d);
 say('plan',prefix+[p.area+t(' м²',' m²'),c.label(c.RATES.kit[p.kit],lang),p.terrace?t('Терраса ','Terrace ')+p.terrace+t(' м²',' m²'):''].filter(Boolean).join(' · '));
 say('estimate',[t('Ориентир с фундаментом ','Estimate with foundation ')+money(c.calculate(p,lang).total),c.deliveryNote?.(p,lang)||'',start].filter(Boolean).join(' · '));
}
window.addEventListener('kb:refresh',()=>{if(ready&&!home)plan()});
function filter(){
 document.querySelectorAll('#filter button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.cat===active)));
 let shown=0;
 for(const el of $('entries').children){el.hidden=active!=='all'&&active!==el.dataset.cat;if(!el.hidden)shown++}
 $('empty').hidden=!ready||!!rows.length;$('noMatch').hidden=!!shown||!rows.length;
}
for(const [key,label] of Object.entries({all:t('Все','All'),...categories})){
 const btn=box('button','',label);btn.dataset.cat=key;
 btn.onclick=()=>{active=key;filter()};
 $('filter').append(btn);
 if(key!=='all')$('category').add(new Option(label,key));
}
// Only these categories and validated dates can go into the handover.
const guide={
 hidden:t('Где находятся скрытые узлы','Locations of concealed details'),
 electric:t('Как проходят кабели','Cable routes'),
 material:t('Какие материалы использованы','Materials used'),
 work:t('Когда закончены этапы','Completed milestones'),
 service:t('Что проверили или заменили','Checks and replacements'),
 warranty:t('Когда заканчиваются гарантии','Warranty expiry dates')
};
function checklist(){
 let filled=0;
 $('checklist').replaceChildren();
 for(const [key,hint] of Object.entries(guide)){
  const group=rows.filter(r=>r.cat===key);
  const item=box('li',group.length?'noted':'');
  const mark=box('span','tick',group.length?'✓':'');mark.setAttribute('aria-hidden','true');
  const info=box('div','');
  info.append(box('strong','',categories[key]),box('small','',group.length?t('Записей — ','Entries · ')+group.length+' / '+nice(group[0].date):hint));
  const action=box('button','',group.length?t('Открыть','View'):t('Добавить','Add'));
  action.type='button';
  action.setAttribute('aria-label',action.textContent+' · '+categories[key]);
  if(group.length){
   filled++;
   action.onclick=()=>{
    active=key;filter();
    const button=$('filter').querySelector('[data-cat="'+key+'"]');
    button.focus({preventScroll:true});$('history').scrollIntoView();
   };
  }else action.onclick=()=>open(null,key);
  item.append(mark,info,action);$('checklist').append(item);
 }
 const total=Object.keys(guide).length;
 $('completeness').textContent=t('Заполнено ','Recorded ')+filled+t(' из ',' of ')+total;
 $('summaryShow').disabled=$('toolsSummary').disabled=!filled;
 $('needEntry').hidden=!!filled;
}
let backTo=null;
$('includeCode').onchange=()=>say('summaryCode',home&&$('includeCode').checked?'KARBON ID · '+home.id:'');
function previewSummary(){
 const safe=[];
 for(const row of rows){
  if(!Object.hasOwn(guide,row.cat)||!isDate(row.date))continue;
  safe.push({category:categories[row.cat],date:row.date,until:row.cat==='warranty'&&isDate(row.until)?row.until:''});
 }
 if(!safe.length)return;
 backTo=$('tools').open?$('archive'):$('summaryShow');
 if($('tools').open)$('tools').close();
 $('madeOn').dateTime=today();$('madeOn').textContent=nice($('madeOn').dateTime);
 $('showHouseCode').hidden=!home;
 $('includeCode').checked=false;
 say('summaryCode');
 $('summaryLines').replaceChildren();
 for(const row of safe){
  const line=box('div','sheet-row'),stamp=box('time','',nice(row.date));
  stamp.dateTime=row.date;
  const label=box('div','');label.append(box('strong','',row.category));
  if(row.until)label.append(box('small','',t('Гарантия до ','Warranty until ')+nice(row.until)));
  line.append(stamp,label);$('summaryLines').append(line);
 }
 // Hide the entire personal journal for both the button and the browser print shortcut.
 document.querySelector('header').hidden=document.querySelector('main').hidden=true;
 document.body.classList.add('handover-only');
 $('handoverView').hidden=false;
 $('summaryTitle').focus({preventScroll:true});window.scrollTo(0,0);
}
function finishSummary(){
 $('handoverView').hidden=true;
 $('includeCode').checked=false;
 say('summaryCode');
 document.body.classList.remove('handover-only');
 document.querySelector('header').hidden=document.querySelector('main').hidden=false;
 $('summaryLines').replaceChildren();
 backTo?.focus();backTo=null;
}
$('summaryShow').onclick=$('toolsSummary').onclick=previewSummary;
$('summaryPrint').onclick=()=>{if(!$('handoverView').hidden)window.print()};
$('summaryReturn').onclick=finishSummary;
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('handoverView').hidden)finishSummary()});
function render(){
 if(home){
  const used=(bytes(snapshot(rows))/(1024*1024)).toLocaleString(t('ru-RU','en-GB'),{maximumFractionDigits:1});
  say('visibility',t('Записи и фото доступны в личном кабинете после входа. Занято ','Your entries and photos are saved to your account. Storage used · ')+used+t(' из 12 МБ.',' of 12 MB.'));
 }
 $('count').textContent=rows.length;$('pics').textContent=rows.filter(r=>r.photo).length;
 $('spent').textContent=money(rows.reduce((s,r)=>s+r.cents,0)/100);
 $('entries').replaceChildren();
 rows.sort((a,b)=>b.date.localeCompare(a.date)||b.rev-a.rev);
 for(const row of rows){
  const art=box('article','');art.dataset.cat=row.cat;
  const when=box('div',''),date=box('time','',nice(row.date));date.dateTime=row.date;
  when.append(box('div','kind',categories[row.cat]),date);
  const info=box('div','text');info.append(box('h3','',row.title));
  if(row.memo)info.append(box('p','',row.memo));
  if(row.until)info.append(box('strong','',t('Гарантия до ','Warranty until ')+nice(row.until)));
  if(row.cents)info.append(box('strong','',money(row.cents/100)));
  const change=box('button','edit',t('Изменить','Edit'));change.setAttribute('aria-label',change.textContent+' · '+row.title);change.onclick=()=>open(row);
  art.append(when,info);
  if(row.photo){
   const img=box('img','');img.alt=row.title;img.src=row.photo;
   const pic=box('button','thumb');pic.append(img);pic.setAttribute('aria-label',t('Увеличить фото','View full photo')+' · '+row.title);
   pic.onclick=()=>{$('large').src=row.photo;$('large').alt=row.title;$('viewer').showModal()};
   art.append(pic);
  }else art.append(box('span',''));
  art.append(change);$('entries').append(art);
 }
 filter();checklist();
 $('erase').hidden=$('export').disabled=rows.length===0;
}
function readDB(){
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open('karbonbody-logbook',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('records',{keyPath:'id'});
  r.onerror=r.onblocked=()=>reject(Error('offline'));
  r.onsuccess=()=>resolve(r.result);
 });
}
function all(connection=db){
 return new Promise((res,rej)=>{
   const q=connection.transaction('records').objectStore('records').getAll();
   q.onerror=()=>rej(q.error);q.onsuccess=()=>res(q.result);
 });
}
function operation(mode,records){
 // Commit only on transaction completion. Import is additive, and stale edits never overwrite newer records.
 function apply(items){
  const ids=new Set(items.map(r=>r.id));
  if(mode==='clear')return [];
  if(mode==='merge')return items.concat(records.filter(r=>!ids.has(r.id)));
  if(edit&&items.find(r=>r.id===edit.id)?.rev!==edit.rev)throw Error('conflict');
  return items.filter(r=>r.id!==edit?.id).concat(records);
 }
 if(home)return saveOnline(apply(rows));
 if(!db){rows=apply(rows);unsaved=!!rows.length;return Promise.resolve()}
 return new Promise((res,rej)=>{
  const tx=db.transaction('records','readwrite'),store=tx.objectStore('records'),req=store.getAll();
  let updated,error;
  req.onsuccess=()=>{
   try{
    const old=req.result;
    updated=apply(old);
    if(mode==='clear')store.clear();
    else if(mode==='merge')for(const item of updated.slice(old.length))store.add(item);
    else if(!records.length)store.delete(edit.id);
    else if(edit)store.put(records[0]);
    else store.add(records[0]);
   }catch(err){error=err;tx.abort()}
  };
  tx.oncomplete=()=>{rows=updated;res()};
  tx.onabort=()=>rej(error||tx.error||Error('failed'));
 });
}
function lock(value){
 busy=value;
 for(const el of document.querySelectorAll('dialog[open]:not(#guard) :is(button,input,textarea,select)'))el.disabled=value;
 if(!value){
  $('export').disabled=!rows.length;
  $('toolsSummary').disabled=$('summaryShow').disabled;
  if($('review').open)checkSize();
 }
}
const quota=t('Не удалось записать данные. Проверьте свободное место и повторите попытку.','Unable to save. Check available storage and try again.');
const temporary=t('Хранилище недоступно. Записи доступны только до закрытия страницы. Скачайте копию JSON.','Storage unavailable. Entries only last until the page closes. Download a JSON backup.');
function saveError(e){
 if(e.message==='409'||e.message==='conflict')return t('Журнал изменился. Скопируйте свой текст, обновите страницу и проверьте последнюю запись.','The journal has changed. Copy your text, refresh the page and check the latest entry.');
 if(!home)return quota;
 if(e.message==='full')return t('Достигнут лимит в 5000 записей. Сохраните резервную копию.','This journal has reached 5,000 entries. Download a backup.');
 if(e.message==='413')return t('История займёт больше 12 МБ. Уменьшите фото или выберите меньше записей.','The journal would exceed 12 MB. Select fewer entries or use a smaller photo.');
 if(e.message==='401'||e.message==='404'||e.message==='403')return t('Проверьте вход в кабинет в новой вкладке. Вернитесь сюда и повторите сохранение.','Sign in again in another tab. Then return here and try saving again.');
 if(e.message==='400'||e.message==='422')return t('Проверьте даты, размер снимка и данные записи.','Check the dates, image size and entry details.');
 return t('Не удалось подтвердить сохранение. Проверьте соединение и повторите попытку.','We could not confirm the save. Check your connection and try again.');
}
function category(){
 const c=$('category').value;
 $('title').placeholder=prompts[c];$('sumField').hidden=$('amount').disabled=c!=='payment';$('amount').required=c==='payment';
 $('endField').hidden=$('until').disabled=c!=='warranty';$('until').min=$('date').value;
}
function setImage(url){
 photo=url;$('preview').hidden=$('unattach').hidden=!url;
 if(url)$('preview').src=url;else $('preview').removeAttribute('src');
}
function open(row,cat='work'){
 if(!ready||busy||$('guard').open)return;
 edit=row||null;dirty=false;
 $('entryForm').reset();$('title').setCustomValidity('');
 say('editError');say('editTitle',row?t('Изменить запись','Edit entry'):t('Новая запись','New entry'));
 $('date').value=row?.date||today();$('category').value=row?.cat||cat;
 $('title').value=row?.title||'';$('memo').value=row?.memo||'';$('amount').value=row?.cents?row.cents/100:'';
 $('until').value=row?.until||'';$('remove').hidden=!row;
 setImage(row?.photo||'');category();$('editor').showModal();
}
$('category').onchange=$('date').onchange=category;
$('entryForm').oninput=()=>{dirty=true;$('title').setCustomValidity('')};
$('add').onclick=()=>open(null,active==='all'?'work':active);
$('start').onclick=()=>open(null,'hidden');
$('attach').onclick=()=>$('upload').click();
$('unattach').onclick=()=>{dirty=true;setImage('')};
$('upload').onchange=async()=>{
 const file=$('upload').files[0];if(!file)return;
 $('upload').value='';lock(true);say('editError');
 let url;
 try{
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>15*1024*1024)throw Error();
  const img=new Image();img.src=url=URL.createObjectURL(file);await img.decode();
  const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const jpeg=canvas.toDataURL('image/jpeg',.84);if(!jpeg.startsWith('data:image/jpeg;base64,'))throw Error();
  setImage(jpeg);dirty=true;
 }catch{say('editError',t('Выберите JPG, PNG или WebP до 15 МБ.','Choose a JPG, PNG or WebP up to 15 MB.'))}
 finally{if(url)URL.revokeObjectURL(url);lock(false);category()}
};
async function commit(del){
 const cat=$('category').value,title=$('title').value.trim();
 if(!del&&!title){$('title').setCustomValidity(t('Укажите заголовок','Enter a title'));$('title').reportValidity();return}
 if(del&&!confirm(t('Удалить эту запись вместе с фото?','Delete this entry and its photo?')))return;
 const id=edit?.id||Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16).padStart(8,'0')).join('');
 const row={id,cat,title,rev:Math.max(Date.now(),(edit?.rev||0)+1),date:$('date').value,memo:$('memo').value.trim(),cents:cat==='payment'?Math.round(Number($('amount').value)*100):0,until:cat==='warranty'?$('until').value:'',photo};
 lock(true);say('editError');
 try{
  await operation('edit',del?[]:[row]);
  active='all';render();dirty=false;lock(false);$('editor').close();
  say('notice',del?t('Запись удалена.','Entry deleted.'):home?t('Запись сохранена в личном кабинете.','Saved to your account.'):db?t('Запись сохранена в этом браузере.','Saved in this browser.'):temporary);
 }catch(e){say('editError',saveError(e))}
 finally{lock(false);category()}
}
$('entryForm').onsubmit=e=>{e.preventDefault();if(!busy)commit(false)};
$('remove').onclick=()=>commit(true);
for(const d of document.querySelectorAll('dialog:not(#guard)')){
 const allowed=()=>!busy&&(d.id!=='editor'||!dirty||confirm(t('Закрыть без сохранения изменений?','Discard unsaved changes?')));
 d.oncancel=e=>{if(!allowed())e.preventDefault()};
 d.querySelector('[data-close]').onclick=()=>{if(allowed())d.close()};
}
$('editor').onclose=()=>{dirty=false;edit=null;setImage('');$('entryForm').reset()};
$('viewer').onclose=()=>$('large').removeAttribute('src');
window.addEventListener('beforeunload',e=>{if(dirty||unsaved||busy){e.preventDefault();e.returnValue=true}});
$('archive').onclick=()=>{say('fileStatus');$('tools').showModal()};
$('print').onclick=()=>{$('tools').close();window.print()};
function fileMessage(msg,error=false){$('fileStatus').classList.toggle('alert',error);say('fileStatus',msg)}
$('export').onclick=()=>{
 try{
  const file=new Blob([JSON.stringify({type:kind,...(home?{homeId:home.id}:{}),entries:rows})],{type:'application/json'});
  const url=URL.createObjectURL(file),a=document.createElement('a');
  a.href=url;a.download='Nowitsky-Journal-'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  fileMessage(t('Проверьте, что файл появился в загрузках.','Check your Downloads folder for the file.'));
 }catch{fileMessage(t('Не удалось подготовить копию. Попробуйте печать в PDF.','Unable to create a backup. Try printing to PDF.'),true)}
};
const isDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>='1900-01-01'&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
function restoreRecord(r){
 const {id,rev,date,cat,title,memo,cents,until,photo}=r;
 if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id)||!Number.isSafeInteger(rev)||rev<1||rev>Number.MAX_SAFE_INTEGER-2||!isDate(date)||
  typeof cat!=='string'||!Object.hasOwn(categories,cat)||typeof title!=='string'||!title.trim()||title.length>100||
  typeof memo!=='string'||memo.length>3000||!Number.isSafeInteger(cents)||cents<0||cents>99999999900||(cat==='payment')!==(cents>0)||
  (until!==''&&(cat!=='warranty'||!isDate(until)||until<date))||
  typeof photo!=='string'||(photo!==''&&(photo.length>6400000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(photo))))throw Error('file');
 return {id,rev,date,cat,title,memo,cents,until,photo};
}
function verified(list){
 if(!Array.isArray(list))throw Error('file');
 const verified=list.map(restoreRecord);
 if(new Set(verified.map(row=>row.id)).size!==verified.length)throw Error('file');
 return verified;
}
// Only a deliberate user action can open the guest store while signed in.
// Repeated imports keep the existing version of an entry, including its photo.
let candidates=[],baseBytes=0;
function selected(){
 return candidates.filter(item=>item.checkbox.checked);
}
function checkSize(){
 const picked=selected(),n=picked.length;
 $('selectAll').checked=n===candidates.length&&n>0;
 $('selectAll').indeterminate=n>0&&n<candidates.length;
 const size=baseBytes+picked.reduce((sum,r)=>sum+r.bytes+1,0)-Number(n>0&&!rows.length);
 const tooMany=n+rows.length>5000;
 const tooLarge=size>maxBytes;
 $('confirmImport').disabled=!n||tooMany||tooLarge;
 const status=$('importStatus');
 status.classList.toggle('alert',tooMany||tooLarge);
 status.textContent=tooMany?t('Лимит — 5000 записей. Выберите меньше.','Select fewer entries. The limit is 5,000.'):
  tooLarge?saveError(Error('413')):t('Выбрано ','Selected ')+n+t(' из ',' of ')+candidates.length;
}
function reviewImport(records,source){
 const ids=new Set(rows.map(r=>r.id));
 const available=records.filter(r=>!ids.has(r.id));
 if(!available.length)return false;
 baseBytes=bytes(snapshot(rows));
 const list=$('incoming');list.replaceChildren();
 candidates=available.map(row=>{
  const label=box('label','candidate');
  const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.onchange=checkSize;
  const info=box('span','');
  info.append(box('strong','',row.title),box('small','',[nice(row.date),categories[row.cat],
   row.cents?money(row.cents/100):'',row.photo?t('С фото','Photo'):''].filter(Boolean).join(' · ')));
  label.append(checkbox,info);list.append(label);
  return {checkbox,row,bytes:bytes(JSON.stringify(row))};
 });
 $('reviewText').textContent=source+' '+t('Выбранные записи вместе с заметками, платежами и снимками будут сохранены для дома ','Selected entries, including notes, payments and photos, will be saved to ')+home.id+'. '+t('Существующие записи сохранятся.','Existing entries will be kept.');
 checkSize();
 if($('tools').open)$('tools').close();
 $('review').showModal();
 return true;
}
$('review').onclose=()=>{candidates=[];$('incoming').replaceChildren()};
$('selectAll').onchange=()=>{
 for(const item of candidates)item.checkbox.checked=$('selectAll').checked;
 checkSize();
};
$('confirmImport').onclick=async()=>{
 const incoming=selected().map(item=>item.row);
 if(!home||!incoming.length||busy)return;
 lock(true);
 try{
  await operation('merge',incoming);
  active='all';render();$('review').close();
  say('notice',t('В историю дома добавлено записей — ','Entries added to the home history · ')+incoming.length+'.');
 }catch(e){
  lock(false);
  $('importStatus').classList.add('alert');
  say('importStatus',saveError(e));
  return;
 }
 lock(false);
};
$('localImport').onclick=async()=>{
 if(!home||busy)return;
 let connection;
 lock(true);$('localImport').disabled=true;
 try{
  connection=await readDB();
  const browserEntries=verified(await all(connection));
  say('notice');
  if(!reviewImport(browserEntries,t('Оригиналы останутся в этом браузере.','The originals will stay in this browser.'))){
   say('notice',t('В этом браузере нет новых записей для переноса.','There are no new entries in this browser.'));
  }
 }catch{
  say('notice',t('Не удалось прочитать записи этого браузера. Попробуйте загрузить копию JSON.','Unable to read this browser’s entries. Try a JSON backup.'));
 }finally{connection?.close();lock(false);$('localImport').disabled=false}
};
$('restore').onclick=()=>$('json').click();
$('json').onchange=async()=>{
 const file=$('json').files[0];if(!file)return;
 $('json').value='';lock(true);
 try{
  const data=JSON.parse(await file.text());
  if(data.type!==kind)throw Error('file');
  const incoming=verified(data.entries);
  if(home){
   const source=data.homeId&&data.homeId!==home.id?t('У этой копии другой KARBON ID. Убедитесь, что записи относятся к вашему дому.','This backup has a different KARBON ID. Check that its entries belong to this home.'):t('Записи из файла JSON.','Entries from a JSON file.');
   if(!reviewImport(incoming,source))fileMessage(t('Новых записей нет.','No new entries.'));
   return;
  }
  const ids=new Set(rows.map(row=>row.id));
  const amount=incoming.filter(item=>!ids.has(item.id)).length;
  if(!amount){fileMessage(t('Новых записей нет.','No new entries.'));return}
  if(!confirm(t('Добавить записи из файла в этот браузер','Add entries from file to this browser')+' ('+amount+')?'))return;
  try{await operation('merge',incoming)}catch{fileMessage(quota,true);return}
  active='all';render();say('notice');fileMessage(db?t('Записи из копии добавлены.','Backup imported.'):temporary);
 }catch{fileMessage(t('Нужна корректная копия JSON из личного журнала «Новицкий».','Choose a valid Nowitsky personal journal JSON backup.'),true)}
 finally{lock(false)}
};
$('erase').onclick=async()=>{
 const question=home?t('Удалить все записи и фото из личного кабинета для дома ','Remove all entries and photos from your account for ')+home.id+t('? Это действие нельзя отменить. Номер и параметры дома сохранятся.','? This cannot be undone. Your home ID and details will stay intact.'):
 t('Удалить все записи и фотографии журнала из этого браузера? Это действие нельзя отменить.','Delete all journal entries and photos from this browser? This cannot be undone.');
 if(!confirm(question))return;
 lock(true);
 try{await operation('clear',[]);active='all';render();say('notice');fileMessage(t('Журнал очищен.','Journal cleared.'))}
 catch(e){fileMessage(saveError(e),true)}
 finally{lock(false)}
};
let copyTimer;
$('copyCode').onclick=async()=>{
 if(!home)return;
 try{
  await navigator.clipboard.writeText(home.id);
  say('copied',t('Код скопирован','ID copied'));
 }catch{
  const selection=window.getSelection();
  selection.selectAllChildren($('houseCode'));
  say('copied',t('Скопируйте выделенный код','Copy the selected ID'));
 }
 clearTimeout(copyTimer);copyTimer=setTimeout(()=>say('copied'),4000);
};

// Recheck identity before revealing a cached private page. Leave the unsaved
// editor intact so the original user can sign in again in a separate tab.
let checkIndex=0;
function conceal(){
 if(!home)return;
 checkIndex++;
 document.body.classList.add('guarded');
 if(!$('guard').open)$('guard').showModal();
}
async function verifyAccess(){
 if(!home||document.hidden)return;
 conceal();
 const current=checkIndex;
 say('guardText',t('Проверяем вход в кабинет…','Checking your sign-in…'));
 $('check').disabled=true;
 try{
  const account=await request(profileUrl);
  if(current!==checkIndex||document.hidden)return;
  if(!account.user||account.home?.id!==home.id){
   say('guardText',t('Откройте кабинет в другой вкладке и войдите в исходный аккаунт. Затем вернитесь сюда.','Open your account in another tab and sign in with the original account. Then return here.'));
   return;
  }
  home=account.home;plan();say('recordScope',home.title);
  $('guard').close();document.body.classList.remove('guarded');
 }catch{
  if(current===checkIndex)say('guardText',t('Не удалось проверить доступ. Проверьте соединение и повторите попытку.','Unable to verify access. Check your connection and try again.'));
 }finally{if(current===checkIndex)$('check').disabled=false}
}
$('check').onclick=verifyAccess;
$('guard').oncancel=event=>event.preventDefault();
function refreshSession(){
 if(home)verifyAccess();
 else if(ready&&!offline){
  if(!dirty&&!busy&&!unsaved)location.reload();
  else say('warning',t('Вход в кабинет изменился. Сохраните локальные записи и обновите страницу.','Your sign-in changed. Save your local entries and refresh the page.'));
 }
}
if(!offline){
 document.addEventListener('visibilitychange',()=>{if(document.hidden)conceal();else if(home)verifyAccess()});
 window.addEventListener('pagehide',conceal);
 window.addEventListener('pageshow',e=>{if(e.persisted)refreshSession()});
 try{
  const channel=new BroadcastChannel('kb-account');
  channel.onmessage=e=>{if(e.data==='refresh')refreshSession()};
 }catch{}
}
async function start(){
 let localText=t('Здесь записи и фото сохраняются только в этом браузере. Чтобы открыть их на других устройствах, войдите в кабинет и выберите записи для переноса.','Entries and photos stay in this browser. Sign in and choose entries to access them on other devices.');
 if(!offline)try{
  const account=await request(profileUrl);
  if(account.user&&account.home){
   const data=await request(journalUrl);
   if(typeof data.id!=='string'||!/^KB(?:-[0-9A-HJKMNP-TV-Z]{4}){3}$/.test(data.id)||data.id!==account.home.id||!Number.isSafeInteger(data.revision)||data.revision<0)throw Error('mismatch');
   rows=verified(data.entries);revision=data.revision;home=account.home;
  }else if(account.user)localText=t('Записи пока хранятся в этом браузере. Создайте карточку дома в кабинете, затем выберите записи для переноса.','Entries stay in this browser for now. Create your home in your account, then choose entries to import.');
 }catch{
  say('warning',t('Не удалось открыть кабинет. Сейчас видна только история из этого браузера. Обновите страницу, чтобы повторить подключение.','Unable to open your account. Only the history from this browser is shown. Refresh to reconnect.'));
 }
 if(home){
  $('plate').hidden=$('localImport').hidden=false;
  say('houseCode',home.id);say('recordScope',home.title);
  if(document.hidden)conceal();
 }else{
  say('recordScope',t('На этом устройстве','On this device'));
  if(offline)localText=t('В автономной версии записи и фотографии остаются в браузере. Перед сменой устройства скачайте копию JSON.','In this offline version, entries and photos stay in this browser. Download a JSON backup before changing devices.');
  try{db=await readDB();rows=await all();say('visibility',localText)}
  catch{db=null;say('visibility',temporary)}
  $('join').hidden=false;
 }
 ready=true;plan();render();$('add').disabled=$('archive').disabled=false;
}
start();
})();
