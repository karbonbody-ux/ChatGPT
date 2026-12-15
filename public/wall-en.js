(()=>{
'use strict';
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>Array.from(el.querySelectorAll(s));
const toggle=(node,on)=>node.setAttribute('aria-pressed',String(on));
const use=(name)=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const mark=(key,value)=>$$('[data-'+key+']').forEach(b=>toggle(b,b.dataset[key]===String(value)));
const status={color:'graphite',light:'day',pkg:2,view:'facade',layer:3,room:'all'};
const imgPath=name=>'/media/'+name+'.webp';
const facade=()=>status.color==='graphite'?(status.light==='day'?'graphite':'night'):(status.light==='day'?'timber':'woodnight');
const finish=()=>status.color==='graphite'?'Graphite':'Larch';
const motion=matchMedia('(prefers-reduced-motion: reduce)');


 const film={pause(){}},syncVideo=()=>{};
 status.view='xray';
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
