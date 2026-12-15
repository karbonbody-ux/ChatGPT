(()=>{
'use strict';
const $=id=>document.getElementById(id),lang=document.documentElement.lang,en=lang==='en',t=(a,b)=>en?b:a;
const H=window.KBHome,C=window.LadnyCalc;
const offline=!!window.KBRead||location.protocol==='file:';
const names={yandex:t('Яндекс ID','Yandex ID'),vk:'VK ID',chatgpt:'ChatGPT',google:'Google',telegram:'Telegram'};
let channel;
try{if(!offline)channel=new BroadcastChannel('kb-account')}catch{}
const fingerprint=p=>JSON.stringify(p,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b))):x);
const text=(key,v)=>{$(key).textContent=v;$(key).hidden=!v};
const elem=(tag,cls,title)=>{const el=document.createElement(tag);el.className=cls;el.textContent=title;return el};
const label=(plan)=>C.label(C.RATES.kit[plan.kit||'finish'],lang);
const area=(p)=>p.area+t(' м²',' m²');
const price=(p)=>H.money(C.calculate(p,lang).total);
const workPages=['','terrasy.html','krylco.html','avtonaves.html','fasad.html','pristroyka.html'];
const photoTips=['',
 t('Снимите выход в сад и укажите высоту порога над землёй.','Show the garden entrance and note the threshold height above ground.'),
 t('Сфотографируйте вход спереди и сбоку, чтобы были видны порог и свес крыши.','Photograph the entrance from the front and side, including the threshold and roof overhang.'),
 t('Снимите въезд и место для навеса. Укажите ширину ворот и число машин.','Show the driveway and parking area. Include the gate width and number of cars.'),
 t('Сфотографируйте каждую стену целиком при дневном свете.','Photograph each wall in full in daylight.'),
 t('Снимите стену и место для пристройки. Укажите примерные размеры комнаты.','Show the wall and the space for the extension. Include the approximate room dimensions.')
];
// A local draft can still contain a complete new build. Never copy it into a service record.
const record=p=>p.scope>0?{scope:p.scope,region:p.region||'',month:p.month||''}:p;
const workMeta=p=>[C.regionLabel(p.region,lang),p.month&&t('Желаемый старт — ','Preferred start · ')+new Date(p.month+'-01T12:00:00').toLocaleDateString(t('ru-RU','en-GB'),{month:'long',year:'numeric'})].filter(Boolean).join(' · ');
const delivery=p=>C.deliveryNote?.(p,lang)||'';
const summary=p=>p.scope>0?[H.names.scope[p.scope],workMeta(p)].filter(Boolean).join(' · '):
 [area(p),label(p),p.terrace?t('терраса ','terrace ')+p.terrace+t(' м²',' m²'):t('без террасы','no terrace'),price(p),delivery(p)].filter(Boolean).join(' · ');
const stat=(v='',bad=false)=>{$('status').classList.toggle('bad',bad);text('status',v)};
const failed=t('Не удалось загрузить кабинет. Проверьте соединение и попробуйте ещё раз.','Unable to load your account. Check the connection and try again.');
const conflict=t('Данные изменились. Обновите кабинет и проверьте параметры перед сохранением.','The saved data has changed. Refresh and review the details before saving.');
const expired=t('Время входа истекло. Обновите кабинет и войдите снова.','Your session has expired. Refresh and sign in again.');
const fromDevice=t('На этом устройстве','On this device');
const buildCopy=$('guestCopy').textContent;
let home=null,account=null,mode='',busy=false,pending=null,turn=0;
async function api(route,body){
 const r=await fetch(route,{credentials:'same-origin',cache:'no-store',redirect:'error',
  ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),
  signal:AbortSignal.timeout(16000)});
 if(!r.ok)throw r.status;
 return r.json();
}
function plate(){
 const live=!!home;
 text('example',live?t('Номер дома','Home number'):t('Пример номера дома','Sample home number'));
 text('serial',home?.id||'KB-7XM4-2N8R-QH5P');
 $('copy').hidden=!live;
 text('plateName',home?home.title:t('Дом в соснах','Home in the pines'));
 text('plateArea',home&&!home.plan.scope&&!H.get().scope?area(home.plan):'');
}
function showWork(d){
 const w=d.scope>0?d:home?.plan.scope>0?home.plan:null;
 const saved=!!w&&home?.plan.scope>0&&fingerprint(record(w))===fingerprint(record(home.plan));
 const page=w&&workPages[w.scope],localBuild=w&&H.exists()&&!d.scope;
 $('service').hidden=!w;
 text('workSource',w?(saved?t('В кабинете','In your account'):fromDevice):'');
 text('workName',w?H.names.scope[w.scope]:'');
 text('workMeta',w?workMeta(w):'');
 text('photoHint',w?photoTips[w.scope]+(offline?t(' Отправить фото можно на сайте.',' Send photos on the website.'):''):'');
 $('photo').hidden=offline;
 $('photo').setAttribute('href',page?page+'#request-photo':'./');
 $('workOptions').setAttribute('href',page?page+'#variants':'./');
 const main=w&&!localBuild?'./#renovate':'./#my-home';
 for(const id of ['homeQuick','planLink'])$(id).setAttribute('href',main);
 const title=localBuild?t('Черновик нового дома','New home draft'):w?t('Другие работы','Other home improvements'):t('Мой дом','My home');
 text('homeQuick',title);text('planTitle',title);
 text('plan',localBuild?fromDevice:w?t('Выбрать другую услугу для дома','Choose another service for your home'):t('Площадь и комплектация на этом устройстве','Size and options on this device'));
 $('costLink').setAttribute('href',page?page+'#season':'./#ownership');
 text('costTitle',w?t('Календарь бригады','Crew schedule'):t('Стоимость владения','Ownership costs'));
 text('cost',w?t('Выбрать желаемый месяц работ','Choose your preferred start month'):t('Расходы на 5, 10 и 20 лет','Costs over 5, 10 and 20 years'));
 return w;
}
function showDraft(d,w){
 const p=home?home.plan:d;
 const differentKind=home&&!!home.plan.scope!==!!d.scope;
 const unsaved=H.exists()&&home&&!differentKind&&fingerprint(record(p))!==fingerprint(record(d));
 text('houseName',home?.title||(w?t('История вашего дома','Your home history'):H.exists()?t('Ваш черновик','Your draft'):t('Пример расчёта','Sample estimate')));
 text('version',home?t('Сохранено ','Saved ')+new Date(home.updatedAt).toLocaleString(t('ru-RU','en-GB'),{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}):fromDevice);
 $('construction').hidden=!!w;
 text('area',w?'':area(p));text('kit',w?'':label(p));text('price',w?'':price(p));
 text('delivery',w?'':delivery(p));
 if(!w)text('plan',H.exists()?fromDevice+' · '+summary(d):t('Подобрать площадь и комплектацию','Select size and build package'));
 text('events',home?t('Записей в кабинете · ','Entries in the account · ')+home.count:t('Локальный журнал на этом устройстве','Local history on this device'));
 $('data').hidden=false;
 $('edit').hidden=!home;
 text('take',home&&!home.plan.scope?(w?t('Открыть смету нового дома','Load new home estimate'):t('Открыть в смете','Load in calculator')):'');
 text('store',!account?.user?'':!home?t('Создать KARBON ID','Create KARBON ID'):unsaved?(w?t('Обновить параметры работ','Update work details'):t('Обновить из черновика','Update from draft')):'');
 text('different',!unsaved?'':w?t('Сейчас в кабинете · ','Currently saved · ')+summary(p):t('Черновик на этом устройстве отличается от сохранённого. ','The draft on this device differs from your saved home. ')+summary(d));
 text('explain',offline?t('В автономном файле доступен локальный черновик. Войти и получить номер можно на сайте.','This offline copy uses a local draft. Sign in on the website to get an ID.'):
  w&&home&&!home.plan.scope?t('В кабинете сохранена смета нового дома. Запрос оценки по фото её не изменит.','Your new home estimate is saved. A photo estimate request leaves it unchanged.'):
  w&&home?t('В истории дома можно добавить фотографии работ, даты и гарантии.','Add photos, dates and warranties to your home history.'):
  w?t('Получите номер для уже построенного дома. По нему вы сможете вести историю работ, хранить фотографии и гарантии.','Get an ID for your existing home to keep a record of work, photos and warranties.'):
  home?t('Код закреплён за этим домом. Сумма рассчитана по текущим расценкам.','This number stays with your home. The estimate uses current rates.'):
  t('При сохранении сметы вы получите номер дома. Этим же номером будут отмечены записи о стройке и ремонте.','Save your estimate to receive a home number. It also identifies your building and maintenance records.'));
}
function logout(){
 const box=$('exit');box.replaceChildren();
 if(!account?.user)return;
 let link;
 if(account.logout==='/api/account/logout'){
  link=elem('button','',t('Выйти','Sign out'));
  link.onclick=async()=>{
   if(busy)return;
   link.disabled=true;
   try{
    await api('/api/account/logout',{});
    channel?.postMessage('refresh');await load();
   }catch{stat(t('Выйти не удалось. Повторите попытку.','Could not sign out. Try again.'),true);link.disabled=false}
  };
 }else if(account.logout?.startsWith('/signout-with-chatgpt?')){
  link=elem('a','',t('Выйти','Sign out'));link.href=account.logout;link.target='_top';
  link.onclick=()=>channel?.postMessage('refresh');
 }
 if(link)box.append(link);
}
function present(){
 const user=account?.user,d=H.get(),w=showWork(d);
 plate();logout();$('contact').hidden=!user;
 text('username',user?user.name+' · '+(names[user.provider]||''):'');
 $('guest').hidden=!!user||offline;
 $('signins').replaceChildren();
 if(user||offline){showDraft(d,w);return}
 $('data').hidden=true;
 text('guestCopy',w?t('Войдите, чтобы получить KARBON ID для уже построенного дома. В истории дома можно хранить фото работ, даты и гарантии.','Sign in to get a KARBON ID for your existing home. Keep photos of work, dates and warranties in your home history.'):buildCopy);
 for(const p of account?.providers||[]){
  if(!Object.hasOwn(names,p.id)||!/^\/(signin-with-chatgpt\?|auth\/(yandex|vk|google|telegram)\/start\?)/.test(p.url))continue;
  const a=elem('a','provider '+p.id,t('Войти через ','Continue with ')+names[p.id]);
  a.href=p.url;a.target='_top';$('signins').append(a);
 }
 text('tip',$('signins').children.length?
  t('Используйте тот же способ входа, что и в первый раз. У разных сервисов отдельные кабинеты.','Use your original sign-in method. Each provider has a separate account.'):
  account?t('Онлайн-вход пока недоступен. Историю дома можно вести на этом устройстве.','Online sign-in is unavailable. You can keep a local home history on this device.'):'');
}
function conceal(){
 if($('dialog').open)$('dialog').close();
 $('data').hidden=$('guest').hidden=$('contact').hidden=true;
 $('exit').replaceChildren();$('signins').replaceChildren();
 account=home=pending=null;
 showWork(H.get());
 text('events',t('Этапы стройки, фотографии и гарантии','Milestones, photos and warranty dates'));
 for(const k of ['username','houseName','version','area','kit','price','delivery','different','check','note','problem','explain','take','store'])text(k,'');
 $('name').value='';
 plate();stat();$('retry').hidden=true;
}
async function load(){
 const ticket=++turn;conceal();document.body.classList.remove('masked');
 if(offline){text('message','');present();return}
 text('message',t('Проверяем вход…','Checking sign-in…'));
 try{
  const info=await api('/api/account?lang='+lang);
  if(ticket!==turn)return;
  if(!Array.isArray(info.providers)||!Object.hasOwn(info,'user'))throw Error();
  account=info;home=info.home;
  present();text('message','');
  if(new URLSearchParams(location.search).get('login')==='error'){
   stat(t('Вход не завершён. Выберите сервис и повторите попытку.','Sign-in did not complete. Choose a provider to try again.'),true);
  }
 }catch{
  if(ticket!==turn)return;
  account=home=null;present();text('message','');stat(failed,true);$('retry').hidden=false;
 }
}
function open(which){
 if(busy||!account?.user)return;
 const draft=H.get();
 if(which==='store'&&home&&!!home.plan.scope!==!!draft.scope)return;
 if(which==='take'&&home.plan.scope)return;
 mode=which;pending=record(which==='store'?draft:home.plan);
 const take=which==='take',edit=which==='edit';
 $('nameLabel').hidden=take;$('name').disabled=take;$('name').value=home?.title||t('Мой дом','My home');
 text('dialogTitle',take?t('Открыть смету?','Load this estimate?'):edit?t('Название дома','Home name'):!home?t('Создать KARBON ID','Create KARBON ID'):pending.scope?t('Обновить параметры работ?','Update work details?'):t('Обновить смету?','Update estimate?'));
 const overwriting=take&&H.exists()||which==='store'&&!!home;
 text('check',edit?home.id:(overwriting?t('Сейчас  ','Current  ')+summary(take?H.get():home.plan)+'\n'+t('После замены  ','After  '):'')+summary(pending));
 text('note',take&&draft.scope?t('Сохранённая смета нового дома заменит выбранную услугу и весь черновик на этом устройстве.','The saved new home estimate will replace your selected service and the entire local draft.'):
  take?t('Параметры и бюджет будут записаны в этот браузер поверх текущего черновика. Делайте это только на личном устройстве.','The saved choices and budget will replace this browser’s draft. Only do this on your own device.'):
  edit?t('Номер дома останется прежним.','The ID stays the same.'):
  pending.scope?t('Сохраним только название дома и указанные выше параметры работ. Заявку с фото можно отправить отдельно.','Only the home name and the work details shown above will be saved. Send a photo request separately.'):
  home?t('Параметры и бюджет из черновика заменят сохранённые в кабинете. Номер и история дома сохранятся.','Your draft options and budget will replace those in the account. Its number and history will stay the same.'):
  t('В кабинет попадут название, параметры дома, пожелания и бюджет. Перенос фотографий и записей доступен отдельно в истории дома.','Your account will store the name, choices, preferences and budget. Import local records separately in Home history.'));
 text('confirm',take?t('Открыть на устройстве','Load on device'):edit?t('Сохранить название','Save name'):!home?t('Сохранить и получить номер','Save and get ID'):pending.scope?t('Сохранить параметры работ','Save work details'):t('Заменить смету','Replace estimate'));
 text('problem','');$('dialog').showModal();
}
$('store').onclick=()=>open('store');$('take').onclick=()=>open('take');$('edit').onclick=()=>open('edit');
$('retry').onclick=load;
$('dialog').oncancel=e=>{if(busy)e.preventDefault()};
$('cancel').onclick=()=>{if(!busy)$('dialog').close()};
$('save').onsubmit=async e=>{
 e.preventDefault();if(busy||!account?.user||!pending)return;
 if(mode==='take'){
  H.restore(pending);
  if(!H.stored()){text('problem',t('Браузер заблокировал запись.','Browser storage is unavailable.'));return}
  $('dialog').close();location.href='./#my-home';return;
 }
 const title=$('name').value.trim();
 if(!title){text('problem',t('Введите название.','Enter a name.'));$('name').focus();return}
 const ticket=turn,first=!home;
 busy=true;$('confirm').disabled=$('cancel').disabled=true;
 try{
  const data=await api('/api/account/home',{id:home?.id||'',version:home?.version||0,plan:pending,title});
  if(ticket!==turn)return;
  home=data.home;account.home=home;present();$('dialog').close();channel?.postMessage('refresh');
  stat(first?t('Номер присвоен. Откройте историю дома, чтобы добавить первую запись.','ID created. Open Home history to add your first entry.'):t('Изменения сохранены.','Saved changes.'));
 }catch(err){
  if(ticket!==turn)return;
  if(err===409||err===401){
   $('dialog').close();if(err===401)conceal();
   stat(err===401?expired:conflict,true);$('retry').hidden=false;
  }else text('problem',t('Сохранить не удалось. Проверьте название и соединение.','Unable to save. Check the name and your connection.'));
 }finally{busy=false;$('confirm').disabled=$('cancel').disabled=false}
};
$('copy').onclick=async()=>{
 if(!home)return;
 try{await navigator.clipboard.writeText(home.id);text('example',t('Номер скопирован','ID copied'))}
 catch{
  const r=document.createRange();r.selectNodeContents($('serial'));const s=getSelection();s.removeAllRanges();s.addRange(r);
  text('example',t('Скопируйте выделенный номер','Copy the selected ID'));
 }
};
if(!offline){
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&account?.user)document.body.classList.add('masked');
  if(!document.hidden&&document.body.classList.contains('masked')){
   const ref=turn;
   api('/api/account?lang='+lang).then(info=>{
    if(turn!==ref||document.hidden)return;
    if(!info.user||info.home?.id!==home?.id||info.user.provider!==account?.user?.provider||info.user.name!==account?.user?.name){load();return}
    if(!busy&&!$('dialog').open){account=info;home=info.home;present()}
    document.body.classList.remove('masked');
   }).catch(()=>{if(ref===turn){conceal();document.body.classList.remove('masked');stat(failed,true);$('retry').hidden=false}});
  }
 });
 channel?.addEventListener('message',e=>{if(e.data==='refresh')load()});
 window.addEventListener('pagehide',()=>{turn++;conceal()});
 window.addEventListener('pageshow',e=>{if(e.persisted)load()});
 window.addEventListener('storage',e=>{if(e.key==='karbonbody:plan:6'&&!busy&&!$('dialog').open)location.reload()});
}
load();
})();
