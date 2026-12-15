(()=>{
'use strict';
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>Array.from(el.querySelectorAll(s));
const toggle=(node,on)=>node.setAttribute('aria-pressed',String(on));
const use=(name)=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const mark=(key,value)=>$$('[data-'+key+']').forEach(b=>toggle(b,b.dataset[key]===String(value)));
const kb6=window.KBHome, kits6=['shell','finish','turnkey'];
const status={color:kb6.get().upgrades.facade==='larch'?'timber':'graphite',light:kb6.get().light,pkg:kits6.indexOf(kb6.get().kit),view:'facade',layer:3,room:'all'};
const imgPath=name=>'/media/'+name+'.webp';
const facade=()=>status.color==='graphite'?(status.light==='day'?'graphite':'night'):(status.light==='day'?'timber':'woodnight');
const finish=()=>status.color==='graphite'?'Graphite':'Larch';
const motion=matchMedia('(prefers-reduced-motion: reduce)');

const film=$('#film'),still=$('#still'),play=$('#playBtn'),seek=$('#seek');
const cuts=$$('.chapters button'),scenes=['stage14-0','stage14-1','stage14-2','stage14-3'];
let current=0,wantsPlay=!motion.matches&&!navigator.connection?.saveData,unavailable=false,inView=true;
function timeStamp(t){return '00:'+String(Math.floor(t)).padStart(2,'0')}
function position(t){
 const index=Math.min(3,Math.floor(t/3));
 if(index!==current||!$('#clipName').dataset.ready){
   current=index;
   const title=cuts[current].getAttribute('aria-label');
   still.src=imgPath(scenes[current]);still.alt=title;
   $('#pins').hidden=current!==0;
   $('#clipName').textContent=title;$('#clipName').dataset.ready='1';
   cuts.forEach((c,i)=>toggle(c,i===current));
 }
 cuts[current].style.setProperty('--time14',(Math.min(1,t/3-current)*100)+'%');
 seek.value=t;seek.style.setProperty('--progress',(t/12*100)+'%');
 $('#timer').textContent=timeStamp(t)+' / 00:12';
}
function playerUI(){
 const paused=film.paused;
 play.setAttribute('aria-label',paused?'Play video':'Pause');
 play.innerHTML=use(paused?'play':'pause');
}
function start(){
 if(!inView||unavailable||document.hidden||!wantsPlay||$('dialog[open]'))return;
 if(!film.hasAttribute('src')){film.src='/media/workshop14.mp4';film.muted=true}
 film.play().catch(err=>{if(err.name!=='AbortError')wantsPlay=false;playerUI()});
}
function jump(t){
 t=Math.min(t,11.96);position(t);
 if(film.readyState>=1){film.currentTime=t;return}
 still.hidden=false;
 if(film.hasAttribute('src'))film.currentTime=t;
}
function syncVideo(){
 if(inView&&!document.hidden&&!$('dialog[open]'))start();else film.pause();
}
film.addEventListener('timeupdate',()=>{if(!unavailable&&film.readyState>=2)position(film.currentTime)});
film.addEventListener('playing',()=>{still.hidden=true;playerUI()});
film.addEventListener('pause',playerUI);
film.addEventListener('seeked',()=>{if(film.readyState>=2)still.hidden=true});
film.addEventListener('error',()=>{
 unavailable=true;still.hidden=false;
 play.hidden=true;seek.hidden=true;$('#timer').hidden=true;
});
play.onclick=()=>{
 wantsPlay=film.paused;
 if(!wantsPlay){film.pause();return}
 const t=+seek.value;start();if(t>0&&film.readyState<1)film.currentTime=t;
};
cuts.forEach(btn=>btn.onclick=()=>{
 const t=Number(btn.dataset.sec);
 jump(t);
 if(unavailable || !film.hasAttribute('src'))still.hidden=false;
});
seek.oninput=()=>jump(+seek.value);
new IntersectionObserver(([e])=>{inView=e.isIntersecting && e.intersectionRatio>=0.25;syncVideo()},{threshold:[0,.25]}).observe($('#home'));
motion.addEventListener('change',e=>{if(e.matches){wantsPlay=false;film.pause()}});
document.addEventListener('visibilitychange',syncVideo);
position(0);start();

const optionGroups=$$('[data-panel]'),scene=$('#scene');
function changeView(name){
 $('#studio-title').textContent=name==='xray'?'Inside the wall':'Explore a home';
 $('#studioNext').href=name==='xray'?'technology.html':'#packages';
 $('#studioNext').textContent=name==='xray'?'Materials and technology':'Choose a package';
 
 status.view=name;
 $('#work').dataset.view=name;
 mark('mode',name);
 optionGroups.forEach(g=>g.hidden=g.dataset.panel!==name);
 $('#photo').hidden=name==='plan'||name==='xray';
 $('#plan').hidden=name!=='plan';$('#wall').hidden=name!=='xray';
 $('#time').hidden=name!=='facade';
 $('#caption').textContent=({plan:'Floor plan sketch',xray:'Layer spacing is for illustration only'})[name]||'Rendering';
 if(!$('#photo').hidden) setPhoto();
}
function setPhoto(){
 const room=status.view==='interior',name=room?'room':facade();
 const path=imgPath(name);
 if(scene.getAttribute('src')!==path){
  scene.src=path;
  if(!motion.matches && scene.animate)scene.animate([{opacity:.5},{opacity:1}],{duration:380});
 }
 scene.alt=room?'Living room overlooking the pines':'Barn house with a “'+finish()+'” finish, '+(status.light==='day'?'in daylight':'in the evening');
 $('#photo').dataset.detail=room?status.room:'all';
 mark('light',status.light);mark('color',status.color);mark('room',status.room);
}
$$('[data-light],[data-room],[data-color]').forEach(b=>b.onclick=()=>{
 Object.assign(status,b.dataset);setPhoto();
 if(b.dataset.color)kb6.update({upgrades:{...kb6.get().upgrades,facade:b.dataset.color==='timber'?'larch':'pine'}});
 if(b.dataset.light)kb6.update({light:b.dataset.light});
 syncEstimate();
});
$$('[data-mode]').forEach(b=>b.onclick=()=>{
 changeView(b.dataset.mode);
 if(status.view==='xray'||location.hash==='#xray'){
  history.replaceState(null,'',status.view==='xray'?'#xray':'#studio');
 }
});
$$('[data-open],[data-jump]').forEach(link=>link.addEventListener('click',()=>{
 const name=link.dataset.open||link.dataset.jump;
 changeView(name);
 if(link.dataset.open){
   requestAnimationFrame(()=>$('[data-mode="'+name+'"]').focus({preventScroll:true}))
 }
 if(link.dataset.jump){$('#studio').scrollIntoView();$('[data-mode="'+name+'"]').focus({preventScroll:true})}
}));

// The order from outside to inside matches the collections in the Blender model.
const layers=[
 ['Exterior cladding','We fix the vertical cladding boards to horizontal battens. Choose a wood finish in the Exterior tab.',12.44,65.66],
 ['Horizontal battens','We nail 90 × 20 mm horizontal battens across the vertical battens, then fix the cladding to them.',25.97,69.36,'90 × 20 mm'],
 ['Vertical battens','The gaps between the vertical battens let air circulate behind the cladding. These battens also support the horizontal ones.',35.43,60.79],
 ['Breather membrane','Tyvek HouseWrap covers the outer face of the OSB. It keeps wind and moisture out of the wall while allowing water vapour to escape.',45.01,56.89,'Tyvek HouseWrap'],
 ['OSB sheathing','We fix oriented strand board to the outside of the timber studs and cover it with Tyvek HouseWrap.',54.57,52.98],
 ['Frame and insulation','Timber studs form the wall frame. Mineral wool fills the spaces between them.',63.70,48.73],
 ['Vapour control layer','Tyvek AirGuard SD5 limits the amount of water vapour that enters the wall from indoors. It sits between the timber frame and the inner layer of insulation.',73.12,44.71,'Tyvek AirGuard SD5'],
 ['Cross insulation','Battens run across the studs on the inside of the wall. Insulation, wiring and pipes share the space between them, so there’s no separate service cavity.',82.34,40.53],
 ['Interior lining','Sheet material covers the wall on the room side. The final finish depends on your build package.',91.95,36.65]
];
const layerTitle=idx=>[layers[idx][0],layers[idx][4]].filter(Boolean).join(' · ');
const model=$('#model');
function piece(src){
 const img=document.createElement('img');img.src=imgPath(src);img.alt='';img.draggable=false;model.append(img);return img;
}
piece('shadow');
const sheets=[];
for(let j=layers.length-1;j>=0;j--)sheets[j]=piece(j+1);
function activateLayer(idx){
 status.layer=idx;
 if($('#full').open)fullLabel(layerTitle(idx));
 $('#layerName').textContent=(idx+1)+' / '+layers.length+'  ·  '+layers[idx][0];
 $('#layerText').textContent=layers[idx][1];
 mark('layer',idx);
 const swatch=idx===3?'housewrap':idx===6?'airguard':null;
 $('#materialPick').hidden=!swatch;
 if(swatch){
   $('#swatch').src=imgPath(swatch);
   $('#materialName').textContent=layers[idx][4];
 }
 model.dispatchEvent(new CustomEvent('layerchange',{detail:idx}));
 sheets.forEach((img,i)=>{
   img.classList.toggle('lift',idx===i);
   img.classList.toggle('muted',i<idx);
 });
 $$('#layerList svg').forEach((s,i)=>s.style.visibility=i===idx?'visible':'hidden');
}
layers.forEach(([title,desc,x,y,spec],i)=>{
 const pin=document.createElement('button');
 pin.className='pick';pin.dataset.layer=i;pin.textContent=i+1;
 pin.setAttribute('aria-label',layerTitle(i));
 pin.style.left=x+'%';pin.style.top=y+'%';model.append(pin);
 const item=document.createElement('button');item.dataset.layer=i;
 item.innerHTML='<span>'+(i+1)+'</span><div>'+title+(spec?' <em>'+spec+'</em>':'')+'</div>'+use('check');
 $('#layerList').append(item);
 pin.onclick=()=>activateLayer(i);
 item.onclick=()=>{
  activateLayer(i);
  if(matchMedia('(max-width:920px)').matches && $('#wall').getBoundingClientRect().top<66){
   $('#wall').scrollIntoView({block:'start'});
  }
 }
});
activateLayer(status.layer);
function openCutaway(){
 if(location.hash!=='#xray')return;
 changeView('xray');
 const chosen=new URLSearchParams(location.search).get('layer');
 if(/^[1-9]$/.test(chosen||''))activateLayer(Number(chosen)-1);
 $('#studio').scrollIntoView({behavior:'instant'});
}
openCutaway();
window.addEventListener('hashchange',openCutaway);
const rooms=[['Kitchen and living area','23.38 m²'],['Two bedrooms','2 × 10.36 m²'],['Bathroom','7.64 m²'],['Laundry room',''],['Terrace and porch','20.52 m²']];
function pickRoom(n){
 mark('zone',n);
 if($('#full').open)fullLabel(rooms[n-1].join(' '));
 rooms.forEach((_,i)=>{
   $('#room'+(i+1)).classList.toggle('on',n===i+1);
   $('#floor'+(i+1)).classList.toggle('on',n===i+1)
 })
}
rooms.forEach(([room,area],i)=>{
 const n=i+1,btn=document.createElement('button');
 btn.dataset.zone=n;btn.innerHTML='<b>'+n+'</b>'+room+'<span>'+area+'</span>';
 $('#legend').append(btn);
 $('#room'+n).onclick=btn.onclick=()=>pickRoom(n);
});
pickRoom(1);

const pkgs=[
 ['Weather-tight shell','We build the insulated frame and fit the roof, cladding, windows and exterior doors. You can add the utilities and interior finishes later.','wall-section-928.jpg','Wall insulation detail'],
 ['Ready for finishing','We add wiring, plumbing and heating to the insulated shell and prepare the surfaces for finishing. You choose the final materials.','raspil-festool-hkc55-1148.jpg','Cutting timber on site'],
 ['Turnkey','We include the utilities, interior finishes and bathroom fittings. We’ll discuss furniture, appliances and landscaping separately.','room.webp','Interior rendering']
];
function selectPackage(i){
 status.pkg=i;syncEstimate();
 const [title,desc,url,alt]=pkgs[i];
 $('#pkgPhoto').src='/media/'+url;$('#pkgPhoto').alt=alt;$('#pkgCap').textContent=alt;
 mark('pkg',i);
 $$('#pkgList button').forEach((b,k)=>{
    $('small',b).hidden=k!==i;
    $('use',b).setAttribute('href',k===i?'#check':'#plus')
 })
}
pkgs.forEach(([name,desc],i)=>{
 const b=document.createElement('button');
 b.dataset.pkg=i;b.innerHTML='<span>'+name+use('plus')+'</span><small>'+desc+'</small>';
 b.onclick=()=>{selectPackage(i);kb6.update({kit:kits6[i],scope:0})};
 const rate=document.createElement('em');rate.className='kit-rate';
 const kit=LadnyCalc.RATES.kit[['shell','finish','turnkey'][i]];
 rate.textContent=document.documentElement.lang==='en'?'$'+LadnyCalc.usdPerM2(kit.perM2)+'/m²':kit.perM2.toLocaleString('ru-RU')+' ₽/м²';
 $('span',b).insertBefore(rate,$('svg',b));
 $('#pkgList').append(b)
});
selectPackage(status.pkg);

const full=$('#full'),fullview=$('#fullview'),contact=$('#contact');
let original=null;
function restoreView(){
 fullview.classList.remove("macro");
 if(original){original[1].insertBefore(original[0],original[2]);original=null}
 fullview.replaceChildren();
}
function fullLabel(text){
 const label=$('#fullLabel');label.hidden=!text;label.textContent=text||'';
}
$('#zoom').onclick=()=>{
 restoreView();
 fullLabel(null);
 if(status.view==='plan'||status.view==='xray'){
   const content=status.view==='plan'?$('#plan'):model;
   original=[content,content.parentElement,content.nextSibling];
   fullview.append(content);
   fullLabel(status.view==='plan'?rooms[Number($('#legend [aria-pressed=true]').dataset.zone)-1].join(' '):layerTitle(status.layer));
 }else{
    const img=new Image();img.src=scene.src;img.alt=scene.alt;
    fullview.append(img)
 }
 full.showModal();film.pause();
};
full.addEventListener('close',()=>{if(!full.open)restoreView()});
full.addEventListener('cancel',restoreView);
$$('dialog').forEach(dialog=>{
 dialog.addEventListener('click',e=>{
   if(e.target===dialog||e.target.closest('[data-close]')){if(dialog===full)restoreView();dialog.close()}
 });
 dialog.addEventListener('close',syncVideo)
});
const note=$('#needs');
 $('#callBack').onclick=()=>{
   $('#callBack').dataset.leadMessage=requestText();
   contact.close();
 };
const myBrief=()=>$('#sendBrief').dataset.leadMessage;
const kitText=()=> (document.documentElement.lang==='en'?'Build package — ':'Комплектация — ')+pkgs[status.pkg][0];
const requestText=()=>[document.documentElement.lang==='ru'?'Александр, хочу обсудить дом.':'Alexander, I’d like to discuss this home.',kb6.summary(kb6.get(),false),note.value.trim()].filter(Boolean).join('\n');
const defaultLabel=$('#contact .summary b').textContent;
function draft(){
 $('#draft').href='mailto:i@nowitsky.ru?subject='+encodeURIComponent('Home estimate · Nowitsky')+'&body='+encodeURIComponent(requestText());
 $('#feedback').textContent='';$('#manual').hidden=true
}
note.oninput=draft;
$$('[data-contact]').forEach(b=>b.onclick=()=>{
 if(kb6.get().scope)kb6.update({scope:0});
 $('#selectionPhoto').src=imgPath(facade());
 $('#selection').textContent=finish()+' · '+pkgs[status.pkg][0];
 $('#contact .summary b').textContent=defaultLabel;
 $('#callBack').dataset.leadSource='Barn 4';
 if(myBrief()){
  $('#selectionPhoto').src=$('#briefImage').src;
  $('#contact .summary b').textContent=$('#briefSummary').textContent;
  $('#selection').textContent=kitText();
  $('#callBack').dataset.leadSource=$('#sendBrief').dataset.leadSource;
 }
 draft();contact.showModal();film.pause()
});
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(requestText());$('#feedback').textContent='Request copied.'}
 catch{const field=$('#manual');field.value=requestText();field.hidden=false;field.focus();field.select();$('#feedback').textContent='Copy the selected text.'}
};

 function syncEstimate(){
   $('#toEstimate').href='ceny.html#sborka';
 }
 window.addEventListener('kb:change',()=>{
   const d=kb6.get(),idx=kits6.indexOf(d.kit);
   if(status.pkg!==idx)selectPackage(idx);
   const wood=d.upgrades.facade==='larch'?'timber':'graphite';
   if(status.color!==wood||status.light!==d.light){status.color=wood;status.light=d.light;setPhoto()}
 });

 function inspect(n){
  restoreView();
  const side=n===3;
  activateLayer(n);
  const txt=(a,b)=>document.documentElement.lang==='en'?b:a;
  const sheet=imgPath(side?'housewrap':'airguard');
  const name=layers[n][4];
  fullview.classList.add('macro');
  fullview.innerHTML='<button class="look" aria-pressed="false" aria-label="'+txt('Увеличить фактуру','Zoom the texture')+'"><img src="'+sheet+'" alt="'+name+'"></button>'+
   '<div class="macroText"><div class="kicker">'+(side?txt('Снаружи · 04','Exterior · 04'):txt('Изнутри · 07','Interior · 07'))+'</div><h2>'+name+'</h2><p>'+layers[n][1]+'</p><div class="materialTabs"><button data-n="3">HouseWrap</button><button data-n="6">AirGuard SD5</button></div>'+
   '<small>'+txt('Масштаб печати увеличен. Нажмите на полотно, чтобы рассмотреть фактуру.','Print enlarged for clarity. Tap the sheet to explore its texture.')+'</small></div>';
  fullLabel(null);
  $$('.materialTabs button',fullview).forEach(b=>{toggle(b,Number(b.dataset.n)===n);b.onclick=()=>{inspect(+b.dataset.n);$("[data-n='"+b.dataset.n+"']").focus({preventScroll:true})}});
  const look=$('.look',fullview);
  const center=e=>{const r=look.getBoundingClientRect();$('img',look).style.transformOrigin=(100*(e.clientX-r.left)/r.width)+'% '+(100*(e.clientY-r.top)/r.height)+'%'};
  look.onclick=e=>{if(e.detail)center(e);toggle(look,look.getAttribute('aria-pressed')!=='true')};
  look.onpointermove=e=>{if(look.getAttribute('aria-pressed')==='true')center(e)};
  if(!full.open){full.showModal();film.pause()}
 }
 $('#materialPick').onclick=()=>inspect(status.layer);
 $$('[data-material]').forEach(btn=>btn.onclick=()=>inspect(+btn.dataset.material));
 
 window.mountWall({model,sheets,choose:activateLayer,selected:()=>status.layer});
})();
