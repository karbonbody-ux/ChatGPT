/* A single local plan. Only explicit, whitelisted project fields cross pages. */
(()=>{
'use strict';
if(window.KBHome)return;
const c=window.LadnyCalc,key='karbonbody:plan:6',lib=key+':library';
if(!c)return;
const en=document.documentElement.lang==='en', t=(a,b)=>en?b:a,
base={area:71,terrace:21,kit:'finish',floors:1,foundation:'screw',roofing:'seam',distance:0,sauna:false,upgrades:{},limit:5000000,purpose:'',bedrooms:0,style:'',wishes:[],month:'',scope:0,region:'',later:'',future:'',game:'',layout:'',light:'day',brief:null};
const num=(v,n,m,d=0)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.max(n,Math.min(m,Math.round(+v))):d;
const one=(v,...a)=>a.includes(v)?v:'';
const raw=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const put=(k,a)=>{try{localStorage.setItem(k,JSON.stringify(a));return true}catch{return false}};
const copy=x=>JSON.parse(JSON.stringify(x));
function clean(o={}){
 const q={...base,...o};
 for(const k of ['kit','foundation','roofing'])if(typeof q[k]!=='string')q[k]=base[k];
 const p=c.normalize(q);
 return {...p,floors:+p.floors,limit:num(q.limit,0,999999999,5000000),bedrooms:num(q.bedrooms,0,3),
   purpose:one(q.purpose,'live','weekends','rent'),style:one(q.style,'scandi','barn','minimal','own'),
   wishes:['terrace','study','view','storage'].filter(w=>Array.isArray(q.wishes)&&q.wishes.includes(w)),
   month:/^2027-(0[3-9]|1[012])$/.test(q.month)?String(q.month):'',scope:num(q.scope,0,5),
   light:q.light==='night'?'night':'day',
   later:one(q.later,'deck','entry','carport','room','facade'),future:one(q.future,'deck','entry','carport','room','facade'),
   layout:typeof q.layout==='string'&&/^[a-z0-9_-]{1,90}$/i.test(q.layout)?q.layout:'',
   game:typeof q.game==='string'?q.game.replace(/[<>&]/g,'').slice(0,90):'',
   brief:q.brief&&typeof q.brief==='object'?copy(q.brief):null};
}
let draft=raw(key),s=clean(draft||base),changed=!!draft,stored=!!draft;
let lastDeck=null;
let saves=raw(lib);saves=Array.isArray(saves)?saves.slice(0,4).map(clean):[];
function update(p={},refresh=false){
 const old=s;
 if(p.region!==undefined && p.region!==s.region && s.region && p.distance===undefined)p={...p,distance:0};
 if(refresh || p.game)lastDeck=null;
 if(p.terrace!=null&&s.terrace!==+p.terrace&&!('game' in p)){
   if(s.layout)lastDeck={layout:s.layout,terrace:s.terrace,game:s.game};
   p=lastDeck&&+p.terrace===lastDeck.terrace?{...p,...lastDeck}:{...p,game:'',layout:''};
 }
 if(p.game && !refresh)p={...p,scope:0};
 s=clean({...s,...p});
 if(s.terrace>0){if(s.later==='deck')s.later='';if(s.future==='deck')s.future=''}
 if(s.later&&s.later===s.future)s.future='';
 if(!refresh&&JSON.stringify(old)===JSON.stringify(s))return;
 stored=put(key,s);changed=true;
 window.dispatchEvent(new CustomEvent('kb:change',{detail:copy(s)}));
 if(refresh)window.dispatchEvent(new Event('kb:refresh'));
}
const names={purpose:{live:t('Круглый год','Year-round'),weekends:t('На выходные','Weekends'),rent:t('Для сдачи','Rentals')},
 region:Object.fromEntries(['ul','msk','other'].map(k=>[k,c.regionLabel(k,en?'en':'ru')])),
 style:{scandi:t('Скандинавский','Nordic'),barn:t('Барнхаус','Barn house'),minimal:t('Минимализм','Minimalist'),own:t('Свой эскиз','My sketch')},
 wishes:{terrace:t('Кухня с выходом на террасу','Kitchen by the terrace'),study:t('Кабинет','Study'),view:t('Гостиная с видом','Living room with a view'),storage:t('Хранение','Storage')},
 additions:{deck:t('Терраса','Terrace'),entry:t('Крыльцо','Porch'),carport:t('Навес','Carport'),room:t('Тёплая комната','Extra room'),facade:t('Фасад','Cladding')},
 scope:t(['Новый дом','Терраса','Крыльцо','Навес','Фасад','Тёплая комната'],['New home','Terrace','Porch','Carport','Cladding','Extra room'])};
const money=n=>Number(n).toLocaleString(en?'en-GB':'ru-RU').replace(/\s/g,' ')+' ₽';
function traits(d=s){return [names.purpose[d.purpose],d.bedrooms?t('Спальни','Bedrooms')+' '+d.bedrooms+(d.bedrooms===3?'+':''):'',names.style[d.style],...d.wishes.map(k=>names.wishes[k])].filter(Boolean).join(' · ')}
const deliveryNote=(d=s,lang=en?'en':'ru')=>c.deliveryNote(d,lang);
function summary(d=s,details=true){
 const lang=en?'en':'ru';
 const place=c.deliverySummary(d,lang);
 const start=details&&d.month&&t('Желаемый старт ','Requested start ')+d.month;
 if(d.scope>0)return [names.scope[d.scope],place,start].filter(Boolean).join('\n');
 const calc=c.calculate(d,lang),rate=c.RATES;
 const what=[t('Дом','House')+' '+d.area+t(' м²',' m²'),c.label(rate.kit[d.kit],en?'en':'ru'),c.label(rate.floors[d.floors],en?'en':'ru'),c.label(rate.foundation[d.foundation],en?'en':'ru'),d.terrace?t('Терраса ','Terrace ')+d.terrace+t(' м²',' m²'):t('Без террасы','No terrace')];
 return [what.join(' · '),traits(d),d.game,calc.lines.filter(l=>!l.label.startsWith(t('Дом,','House,'))&&!l.label.startsWith(t('Фундамент','Foundation'))&&!l.label.startsWith(t('Терраса','Terrace'))).map(l=>l.label).join(', '),t('Ориентир с фундаментом','Estimate with foundation')+' ≈ '+money(calc.total),place,d.later&&t('Через год — ','After a year — ')+names.additions[d.later],d.future&&t('Через 5 лет — ','After 5 years — ')+names.additions[d.future],start].filter(Boolean).join('\n')
}
function save(){
 const list=[s,...saves.filter(x=>JSON.stringify(s)!==JSON.stringify(x))];
 if(list.length>4)return 'full';
 saves=copy(list);stored=put(key,s);changed=true;window.dispatchEvent(new CustomEvent('kb:change',{detail:copy(s)}));return put(lib,saves)?'saved':'temporary'
}
function remove(i){saves.splice(i,1);put(lib,saves)}
function reset(){
 lastDeck=null;s=clean(base);try{localStorage.removeItem(key)}catch{}
 stored=false;changed=false;dispatchEvent(new CustomEvent('kb:change',{detail:copy(s)}));dispatchEvent(new Event('kb:refresh'))
}
// Link has no address, customer details, budget ceiling, private notes or attachments.
function share(d=s){
 const {limit,region,month,scope,game,brief,...o}=clean(d);
 return new URL('./#family='+btoa(JSON.stringify(o)).replace(/=+$/,''),location.href).href;
}
function shared(){
 if(!/^#family=[a-zA-Z0-9+/]{2,1600}$/.test(location.hash))return;
 try{
   let data=JSON.parse(atob(location.hash.slice(8)));
   if(typeof data.area!=='number'||typeof data.terrace!=='number')return;
   return clean({...data,limit:s.limit,month:s.month,region:s.region,scope:0,game:'',brief:null});
 }catch{}
}
window.KBHome={get:()=>copy(s),update,summary,deliveryNote,traits,money,names,save,remove,saves:()=>copy(saves),reset,share,shared,
 restore:x=>update(clean(x),true),exists:()=>changed,stored:()=>stored};
window.addEventListener('pageshow',ev=>{if(!ev.persisted)return;
 const newer=raw(key);
 if(newer){s=clean(newer);stored=true;changed=true}
 const list=raw(lib);if(Array.isArray(list))saves=list.map(clean);
 dispatchEvent(new CustomEvent('kb:change',{detail:copy(s)}));dispatchEvent(new Event('kb:refresh'))
});
})();
