/* KARBON BODY — client-side finish preview. No dependencies or external assets. */
(function () {
  'use strict';

  const copy = {
    ru: {
      demo: 'Попробовать на примере', sample: 'Демонстрационный дом · визуализация', replace: 'Загрузить своё фото', leave: 'Закрыть пример',
      load: 'Добавить фото фасада', drop: 'Выберите файл или перетащите его сюда', types: 'JPG, PNG или WebP до 10 МБ',
      local: 'Примерка работает в вашем браузере.', opening: 'Проём', area: 'фасад', face: 'Фасад',
      move: 'Перетащите точки к углам стены. Крестик в центре перемещает всю область.',
      mask: 'Подгоните рамку под окно или дверь. Внутри останется исходное фото.',
      add: 'Добавить проём', del: 'Удалить проём', undo: 'Отменить', reset: 'Сбросить',
      hide: 'Скрыть точки', show: 'Показать точки', before: 'Фото', after: 'Отделка',
      compare: 'Сохранить для сравнения', gallery: 'Мои фасады', home: 'Мой дом', sampleShort: 'Пример',
      kept: 'Вариант сохранён', erased: 'Вариант удалён', full: 'Удалите один из вариантов, чтобы добавить новый.',
      storage: 'До трёх эскизов только в этом браузере. При удалении исходного фото эскизы сохранятся.',
      noStorage: 'Не удалось открыть хранилище браузера. Вы можете скачать JPG.',
      changeFailed: 'Не удалось обновить сравнение. Проверьте доступ к хранилищу браузера.',
      zoom: 'Увеличить', shrink: 'Свернуть', erase: 'Удалить', confirm: 'Удалить этот вариант из сравнения?',
      result: 'Сохранить JPG', change: 'Заменить фото', remove: 'Удалить фото', finish: 'Вертикальная доска',
      finishes: ['Графит', 'Дерево', 'Светлая'], opacity: 'Непрозрачность', count: 'Число досок',
      note: 'Примерка условная. Цвет и фактура на готовом фасаде могут отличаться.',
      corners: ['Верхний левый угол', 'Верхний правый угол', 'Нижний правый угол', 'Нижний левый угол'],
      reposition: 'Переместить область', arrows: 'Сдвигайте стрелками. С Shift шаг больше.',
      edit: 'Область редактирования', photo: 'Фото с выбранной отделкой', original: 'Исходное фото фасада',
      format: 'Выберите фото JPG, PNG или WebP.', limit: 'Файл больше 10 МБ. Выберите фото меньшего размера.',
      unreadable: 'Не удалось открыть фото. Проверьте файл или выберите другое изображение.',
      failed: 'Не удалось сохранить JPG. Попробуйте фото меньшего размера.',
      wait: 'Открываем фото…', saving: 'Готовим JPG…', maskMax: 'Можно добавить до 12 проёмов.',
    },
    en: {
      demo: 'Try an example', sample: 'Sample house · concept rendering', replace: 'Use my photo', leave: 'Close example',
      load: 'Add a facade photo', drop: 'Choose a file or drag it here', types: 'JPG, PNG or WebP up to 10 MB',
      local: 'The preview runs in your browser.', opening: 'Opening', area: 'facade', face: 'Facade',
      move: 'Drag the points to the wall corners. Drag the center cross to move the whole area.',
      mask: 'Fit the outline to a window or door. The original photo stays visible inside.',
      add: 'Add opening', del: 'Delete opening', undo: 'Undo', reset: 'Reset',
      hide: 'Hide points', show: 'Show points', before: 'Photo', after: 'Finish',
      compare: 'Save to compare', gallery: 'My facades', home: 'My home', sampleShort: 'Sample',
      kept: 'Option saved', erased: 'Option deleted', full: 'Delete an option to add another.',
      storage: 'Up to three previews, only in this browser. Removing the original photo keeps your saved previews.',
      noStorage: 'Browser storage is unavailable. You can still download a JPG.',
      changeFailed: 'Could not update your options. Check access to browser storage.',
      zoom: 'Enlarge', shrink: 'Collapse', erase: 'Delete', confirm: 'Delete this saved option?',
      result: 'Save JPG', change: 'Replace photo', remove: 'Remove photo', finish: 'Vertical cladding',
      finishes: ['Graphite', 'Natural wood', 'Light'], opacity: 'Opacity', count: 'Board count',
      note: 'This is a rough preview. The finished color and grain may vary.',
      corners: ['Top left corner', 'Top right corner', 'Bottom right corner', 'Bottom left corner'],
      reposition: 'Move area', arrows: 'Use arrow keys to move. Hold Shift for larger steps.',
      edit: 'Editing area', photo: 'Photo with finish applied', original: 'Original facade photo',
      format: 'Choose a JPG, PNG or WebP photo.', limit: 'File exceeds 10 MB. Please choose a smaller photo.',
      unreadable: 'This photo could not be opened. Check the file or try another image.',
      failed: 'Could not save the JPG. Please try a smaller photo.',
      wait: 'Opening photo…', saving: 'Preparing JPG…', maskMax: 'Up to 12 openings can be added.',
    },
  };
  const paths = {
    photo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.4"/><path d="m3 17 5-4 3 2 5-5 5 6"/>',
    undo: '<path d="M8 5 3 10l5 5M3 10h11a6 6 0 0 1 6 6v2"/>',
    reset: '<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
    plus: '<path d="M12 4v16M4 12h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    save: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    move: '<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/>',
    dots: '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h10M7 19h10M5 7v10M19 7v10"/>',
  };
  const icon = k => '<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[k] + '</svg>';
  const palettes = [[52, 54, 54], [178, 124, 77], [218, 209, 190]];
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const duplicate = x => JSON.parse(JSON.stringify(x));
  const defaults = () => ({ areas: [[[.14,.19],[.86,.19],[.86,.82],[.14,.82]]], active: 0, finish: 0, opacity: 90, count: 30 });
  const makeCanvas = (w, h) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  };

  // A deterministic timber grain atlas. The UV direction follows the four wall corners.
  let atlas;
  function sampleState(){
    const shapes = [
      [[68,424],[1246,369],[1246,756],[68,716]],
      [[224,442],[398,436],[397,616],[224,615]],
      [[834,415],[1078,406],[1078,619],[834,618]],
      [[449,421],[734,394],[735,747],[449,736]],
      [[399,388],[752,373],[696,434],[404,436]],
    ];
    return {...defaults(),count:56,opacity:98,areas:shapes.map(shape=>shape.map(([x,y])=>[x/1536,y/1024]))};
  }
  function grain() {
    if (atlas) return atlas;
    let seed = 62079;
    const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
    const lanes = 64, rows = 768, period = 32, stride = lanes * period;
    const map = new Uint8Array(stride * rows);
    const streak = Float32Array.from({length: stride + 16}, () => random() - .5);
    const tone = Float32Array.from({length: period}, () => .94 + .16 * random());
    const knots = Array.from({length: period}, () => [15+34*random(),35+695*random(),4+9*random()]);
    for (let y = 0; y < rows; y++) {
      for (let b = 0; b < period; b++) {
        const [kx,ky,kr] = knots[b], dy = (y-ky)*.41;
        const bend = 2.3*Math.sin(y*.014 + b*4.1) + .92*Math.cos(y*.041+b);
        for (let x = 0; x < lanes; x++) {
          const dx = x-kx, r2 = dx*dx+dy*dy;
          const around = r2 < kr*kr*12 ? Math.exp(-r2/(kr*kr*2)) : 0;
          const f = x + bend + 7 - dx*around*.79;
          const a = b*lanes+Math.floor(f), mix = f-Math.floor(f);
          const v = streak[a]*(1-mix) + streak[a+1]*mix;
          const groove = x < 2 ? .25+x*.18 : x === 2 ? .82 : x === 3 ? 1.14 : x === 63 ? .78 : 1;
          const ring = Math.sin(f*.68 + .7*Math.sin(f*.25));
          const t = 1 + .19*v + .052*ring + .076*(random()-.5) - .27*around*around;
          map[y*stride+b*lanes+x] = Math.round(163*t*tone[b]*groove);
        }
      }
    }
    atlas = {map, stride, rows, lanes};
    return atlas;
  }
  function swatch(c, k) {
    const {map,stride} = grain(), ctx = c.getContext('2d');
    const pix = ctx.createImageData(c.width,c.height), rgb = palettes[k];
    for (let y=0; y<c.height; y++) for (let x=0; x<c.width; x++) {
      const n = map[(y*3)*stride+x+256]/163, p = (y*c.width+x)*4;
      for (let j=0; j<3; j++) pix.data[p+j] = rgb[j]*n;
      pix.data[p+3] = 255;
    }
    ctx.putImageData(pix,0,0);
  }

  // Unit square to screen homography, and its adjugate for inverse texture lookup.
  function project(points) {
    const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]] = points;
    const a = x1-x2, b = x3-x2, c = x0-x1+x2-x3;
    const d = y1-y2, e = y3-y2, f = y0-y1+y2-y3;
    const det = a*e-b*d, g=(c*e-b*f)/det, h=(a*f-c*d)/det;
    const A=x1-x0+g*x1, B=x3-x0+h*x3, D=y1-y0+g*y1, E=y3-y0+h*y3;
    return {
      uv: [E-h*y0, h*x0-B, B*y0-E*x0, g*y0-D, A-g*x0, D*x0-A*y0, D*h-E*g, B*g-A*h, A*E-B*D],
      xy(u,v) { const z = g*u+h*v+1; return [(A*u+B*v+x0)/z,(D*u+E*v+y0)/z]; }
    };
  }
  function convex(p) {
    return p.every(([x,y],i) => {
      const b=p[(i+1)%4], c=p[(i+2)%4];
      return (b[0]-x)*(c[1]-y)-(b[1]-y)*(c[0]-x) > .00024;
    });
  }
  function shift(points, which, dx, dy) {
    if (which===4) {
      const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
      dx=clamp(dx,-Math.min(...xs),1-Math.max(...xs));
      dy=clamp(dy,-Math.min(...ys),1-Math.max(...ys));
    }
    const moved=points.map(([x,y],i) => which===4 || i===which ? [clamp(x+dx),clamp(y+dy)] : [x,y]);
    return convex(moved) ? moved : null;
  }
  function prepare(image, limit, sample=false) {
    const factor = Math.min(1,limit/Math.max(image.naturalWidth,image.naturalHeight));
    const w=Math.max(1,Math.round(image.naturalWidth*factor)), h=Math.max(1,Math.round(image.naturalHeight*factor));
    const base=makeCanvas(w,h), ctx=base.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,w,h);
    ctx.imageSmoothingQuality='high'; ctx.drawImage(image,0,0,w,h);
    const src=ctx.getImageData(0,0,w,h).data;
    const lum=new Uint8Array(w*h);
    for(let i=0,n=0;i<lum.length;i++,n+=4) lum[i]=(src[n]*54+src[n+1]*183+src[n+2]*19)>>8;
    // Only the built-in sample has ferns in these locations. Keep their contours.
    let foliage=null;
    if(sample){
      foliage=new Uint8ClampedArray(w*h);
      const original=lum.slice();
      const radius=Math.max(3,Math.round(h*.007));
      for(let y=Math.round(h*.34);y<Math.floor(h*.75);y++){
        for(let x=Math.round(w*.04);x<w*.82;x++){
          const i=y*w+x;
          let total=0;
          for(let k=-radius;k<=radius;k++)total+=original[i+k*w];
          lum[i]=Math.round(total/(2*radius+1));
          if(y<h*.634||x>w*.786||x>w*.26&&x<w*.49)continue;
          const r=src[i*4],g=src[i*4+1],b=src[i*4+2];
          const green=clamp((g-r+18)/19)*clamp((g-b-14)/20);
          const dark=clamp((151-original[i])/64);
          foliage[i]=255*Math.max(green,dark);
        }
      }
    }
    return {w,h,base,lum,foliage,buffer:makeCanvas(w,h)};
  }
  function render(out, src, state, original) {
    const {w,h,base,lum,buffer}=src;
    if (out.width!==w) out.width=w;
    if (out.height!==h) out.height=h;
    const ctx=out.getContext('2d');
    ctx.drawImage(base,0,0);
    if (original || !state.opacity) return;
    const quad=state.areas[0].map(([x,y])=>[x*w,y*h]);
    const xs=quad.map(p=>p[0]), ys=quad.map(p=>p[1]);
    const left=Math.floor(Math.min(...xs)), top=Math.floor(Math.min(...ys));
    const width=Math.ceil(Math.max(...xs))-left, height=Math.ceil(Math.max(...ys))-top;
    if (!width || !height) return;
    const projection=project(quad);
    const [a,b,c,d,e,f,g,h1,i]=projection.uv;
    const {map,stride,rows,lanes}=grain();
    const [r,green,blue]=palettes[state.finish];
    const bc=buffer.getContext('2d');
    const img=bc.createImageData(width,height), dst=img.data;
    let mean=0;
    for(let sy=0;sy<16;sy++) for(let sx=0;sx<20;sx++) {
      const [px,py]=projection.xy((sx+.5)/20,(sy+.5)/16);
      mean+=lum[Math.min(h-1,Math.floor(py))*w+Math.min(w-1,Math.floor(px))];
    }
    const invMean=1/(clamp(mean/320,54,217)+18);
    const boardWidth=state.count*lanes, opacity=Math.round(2.55*state.opacity);
    const table=Float32Array.from({length:256},(_,n)=>clamp(Math.pow((n+18)*invMean,.80),.18,1.48)/163);
    for(let y=top,y2=top+height;y<y2;y++) {
      const sy=y+.5;
      let U=a*(left+.5)+b*sy+c, V=d*(left+.5)+e*sy+f, Z=g*(left+.5)+h1*sy+i;
      let n=(y-top)*width*4;
      for(let x=left,x2=left+width;x<x2;x++,n+=4,U+=a,V+=d,Z+=g) {
        const u=U/Z, v=V/Z;
        if (u<0 || u>1 || v<0 || v>1) continue;
        const px=u*boardWidth, xi=px|0, frac=px-xi;
        const start=((v*(rows-1))|0)*stride;
        const k=map[start+(xi&(stride-1))], k2=map[start+((xi+1)&(stride-1))];
        const light=(k+(k2-k)*frac)*table[lum[y*w+x]];
        dst[n]=r*light; dst[n+1]=green*light; dst[n+2]=blue*light; dst[n+3]=src.foliage?opacity*(1-src.foliage[y*w+x]/255):opacity;
      }
    }
    bc.putImageData(img,left,top);
    ctx.drawImage(buffer,left,top,width,height,left,top,width,height);
    for(const mask of state.areas.slice(1)) {
      ctx.save();ctx.beginPath();
      mask.forEach(([x,y],k)=>k ? ctx.lineTo(x*w,y*h) : ctx.moveTo(x*w,y*h));
      ctx.closePath();ctx.clip();ctx.drawImage(base,0,0);ctx.restore();
    }
  }

  // A separate store for explicit saves. It never receives original files or enquiry data.
  const maxOptions=3;
  function savedFacades({add,removeId}={}) {
    return new Promise((resolve,reject)=>{
      const open=window.indexedDB.open('karbonbody-facades',1);
      let blocked=false;
      open.onupgradeneeded=()=>open.result.createObjectStore('options',{keyPath:'id',autoIncrement:true});
      open.onerror=()=>reject(open.error);
      open.onblocked=()=>{blocked=true;reject(Error('blocked'));};
      open.onsuccess=()=>{
        const db=open.result;
        if (blocked) return db.close();
        try {
          const tx=db.transaction('options',add || removeId ? 'readwrite':'readonly');
          const store=tx.objectStore('options');
          let inserted=false,rows;
          tx.oncomplete=()=>resolve({rows,inserted});
          tx.onabort=()=>reject(tx.error);
          const read=()=>{store.getAll().onsuccess=e=>{rows=e.target.result;};};
          if (removeId) store.delete(removeId);
          // Count and insert atomically, including when two tabs are open.
          if (add) store.count().onsuccess=e=>{
            if (e.target.result<maxOptions) {store.add(add);inserted=true;}
            read();
          };
          else read();
        } catch (error) {reject(error);}
        finally {db.close();}
      };
    });
  }

  const instances = new WeakMap();
  function mountFinish(el, options={}) {
    if (!el || el.nodeType!==1) throw new TypeError('mountFinish requires a container element');
    if (instances.has(el)) instances.get(el).destroy();
    let lang=String(options.lang || 'ru').toLowerCase().startsWith('en')?'en':'ru';
    let t=copy[lang], file=null, image=null, source=null, state=defaults();
    let demo=false;
    let destroyed=false, history=[], drag=null, request=0, ticket=0, before=false, handles=true;
    let loading=false, saving=false, pendingImage=null, message='', sliderStart=null;
    const box=document.createElement('div');
    box.className='kb-finish';
    el.replaceChildren(box);
    const $ = selector=>box.querySelector(selector);
    const $$ = selector=>Array.from(box.querySelectorAll(selector));
    const button = (action, label, glyph='', cls='')=>'<button type="button" data-kbf="'+action+'" class="'+cls+'" aria-label="'+label+'">'+(glyph?icon(glyph):'')+'<span>'+label+'</span></button>';
    let cards=[],large=-1,busy=false,storageReady=false,storageMessage='';
    function releaseCards() {
      cards.forEach(card=>URL.revokeObjectURL(card.url));
      cards=[];
    }
    function compareControls() {
      const saveButton=$('[data-kbf="keep"]');
      if (saveButton) {
        const full=cards.length>=maxOptions;
        saveButton.disabled=busy || !storageReady || full || loading || before;
        const label=t.compare+' · '+cards.length+'/'+maxOptions;
        saveButton.setAttribute('aria-label',label);
        saveButton.querySelector('span').textContent=label;
        $('.kbf-storage').textContent=storageMessage==='noStorage'?t.noStorage:full?t.full:t.storage;
      }
      $$('[data-kbf^="erase-"]').forEach(btn=>btn.disabled=busy);
    }
    function showCards() {
      const grid=$('.kbf-compare');
      grid.hidden=!cards.length;
      grid.innerHTML='<div class="kbf-gallery-head"><strong>'+t.gallery+'</strong><a href="./#my-home">'+t.home+' ↗</a></div>'+
        '<div class="kbf-options">'+cards.map((card,i)=>{
          const title=(i+1)+' · '+t.finishes[card.finish]+(card.demo?' · '+t.sampleShort:'');
          return '<div class="kbf-option"><button type="button" class="kbf-thumb" data-kbf="zoom-'+i+'" aria-expanded="false" aria-label="'+t.zoom+' — '+title+'"><img src="'+card.url+'" alt="'+title+'"></button>'+
            '<strong>'+title+'</strong><small>'+t.opacity+' '+card.opacity+'% · '+t.count+' '+card.count+'</small>'+
            '<div class="kbf-card-actions"><a href="'+card.url+'" download="Nowitsky-'+card.id+'.jpg">'+t.result+'</a>'+
            '<button type="button" class="kbf-link" data-kbf="erase-'+i+'" aria-label="'+t.erase+' — '+title+'">'+t.erase+'</button></div></div>';
        }).join('')+'</div><div class="kbf-zoom" hidden>'+button('collapse',t.shrink,'close','kbf-link')+'<img alt=""></div>'+
        (!file?'<p class="kbf-storage">'+t.storage+'</p>':'');
      showLarge(large);
      compareControls();
      $('.kbf-saved').textContent=storageMessage==='noStorage'?'':t[storageMessage] || '';
    }
    function showLarge(i) {
      large=cards[i]?i:-1;
      const viewer=$('.kbf-zoom');
      viewer.hidden=large<0;
      $$('.kbf-thumb').forEach((btn,n)=>{
        const active=n===large, img=btn.querySelector('img');
        btn.setAttribute('aria-expanded',String(active));
        btn.setAttribute('aria-label',(active?t.shrink:t.zoom)+' — '+img.alt);
        if (active) {
          const big=viewer.querySelector('img');
          big.src=img.src;big.alt=img.alt;
        }
      });
    }
    async function updateCards(action='read',index=-1) {
      if (busy || destroyed) return;
      busy=true;storageMessage='';
      $('.kbf-saved').textContent='';
      compareControls();
      try {
        const change={};
        if (action==='keep') {
          const snapshot={demo,finish:state.finish,opacity:state.opacity,count:state.count};
          const result=await exportFile();
          if (!result) {storageMessage='failed';return;}
          change.add={...snapshot,blob:result};
        } else if (action==='erase') change.removeId=cards[index].id;
        const {rows,inserted}=await savedFacades(change);
        if (inserted) {
          try {window.KBHome?.update?.({scope:4});} catch (_) { /* Independent of local image storage. */ }
        }
        if (destroyed) return;
        releaseCards();
        cards=rows.filter(row=>row.blob instanceof Blob && row.blob.type==='image/jpeg' &&
          [row.id,row.count,row.opacity,row.finish].every(Number.isSafeInteger) && t.finishes[row.finish])
          .map(row=>({...row,url:URL.createObjectURL(row.blob)}));
        large=-1;storageReady=true;
        if (action==='keep') storageMessage=inserted?'kept':'full';
        if (action==='erase') storageMessage='erased';
      } catch (_) {storageMessage=storageReady?'changeFailed':'noStorage';}
      finally {
        busy=false;
        if (!destroyed) {
          showCards();
          if (action==='erase') ($$('.kbf-thumb')[Math.min(index,cards.length-1)] || $('[data-kbf="keep"]') || $('[data-kbf="browse"]')).focus();
        }
      }
    }
    function getState() { return {file,demo,finish:t.finishes[state.finish],area:t.area}; }
    function notify() { if (typeof options.onChange==='function') options.onChange(getState()); }
    function announce(key='') {
      message=key;
      const status=$('.kbf-live');
      if (status) status.textContent=t[key] || '';
    }
    function remember(s=state) {
      history.push(duplicate(s)); if (history.length>40) history.shift();
    }
    function paint() {
      request=0;
      if (!destroyed && source) render($('.kbf-canvas'),source,state,before);
    }
    function schedule() { if (!request) request=requestAnimationFrame(paint); }
    function controls() {
      const select=(action,chosen)=>$('[data-kbf="'+action+'"]').setAttribute('aria-pressed',String(chosen));
      select('photo',before); select('finish',!before);
      const hide=$('[data-kbf="handles"]');
      hide.disabled=before;
      hide.setAttribute('aria-label',handles?t.hide:t.show);
      hide.querySelector('span').textContent=handles?t.hide:t.show;
      hide.setAttribute('aria-pressed',String(handles&&!before));
      $('[data-kbf="undo"]').disabled=!history.length;
      $('[data-kbf="delete"]').hidden=!state.active;
      compareControls();
      $('[data-kbf="download"]').disabled=saving || loading;
      $('[data-kbf="download"] span').textContent=saving?t.saving:t.result;
      $('.kbf-canvas').setAttribute('aria-label',before?t.original:t.photo);
      $('.kbf-tip').textContent=state.active?t.mask:t.move;
      $('.kbf-tip').hidden=before || !handles;
      const chips=$('.kbf-chips');
      if (chips.children.length!==state.areas.length) {
        chips.innerHTML=state.areas.map((_,i)=>button('area-'+i,i?t.opening+' '+i:t.face)).join('');
      }
      state.areas.forEach((_,i)=>select('area-'+i,state.active===i));
      t.finishes.forEach((_,i)=>select('wood-'+i,state.finish===i));
      for(const k of ['count','opacity']) {
        $('[data-value="'+k+'"]').value=state[k];
        $('[data-out="'+k+'"]').textContent=state[k]+(k==='opacity'?'%':'');
      }
      markers(); schedule();
    }
    function markers() {
      const edit=$('.kbf-marks');
      edit.hidden=before || !handles;
      if (edit.hidden) return;
      const poly=state.areas.map((p,i)=>'<polygon class="'+(i===state.active?'kbf-selected':'')+'" points="'+p.map(([x,y])=>x*1000+','+y*1000).join(' ')+'"/>').join('');
      $('.kbf-guides').innerHTML=poly;
      const active=state.areas[state.active];
      const pts=[...active, project(active).xy(.5,.5)];
      $$('.kbf-point').forEach((pt,i)=>{
        pt.style.left=pts[i][0]*100+'%';pt.style.top=pts[i][1]*100+'%';
        const label=(state.active?t.opening+' '+state.active:t.face)+', '+(t.corners[i] || t.reposition);
        pt.setAttribute('aria-label',label);pt.title=label+'. '+t.arrows;
      });
    }
    function mountUI() {
      box.lang=lang;
      box.classList.toggle('is-sample',demo);
      box.innerHTML='<input class="kbf-file" type="file" hidden accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" aria-label="'+t.load+'">'+
        (!file?'<div class="kbf-entry"><button type="button" class="kbf-drop" data-kbf="browse" aria-label="'+t.load+'">'+icon('photo')+'<strong>'+t.load+'</strong><span>'+t.drop+'</span><small>'+t.types+'</small></button><button data-kbf="example" type="button" class="kbf-example"><img loading="lazy" src="/workshop/before.webp" alt=""><span>'+t.demo+' ↗</span></button></div>':
          '<div class="kbf-layout"><div class="kbf-view">'+
          '<div class="kbf-tools"><div class="kbf-switch">'+button('photo',t.before)+button('finish',t.after)+'</div>'+button('handles',t.hide,'dots','kbf-link')+'</div>'+
          '<div class="kbf-frame"><div class="kbf-stage"><canvas class="kbf-canvas" role="img"></canvas><div class="kbf-marks"><svg class="kbf-guides" aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg>'+
          Array.from({length:5},(_,i)=>'<button type="button" class="kbf-point" data-point="'+i+'" aria-label="'+(t.corners[i]||t.reposition)+'">'+(i===4?icon('move'):'')+'</button>').join('')+
          '</div></div></div><div class="kbf-tools kbf-subtools">'+button('undo',t.undo,'undo','kbf-link')+button('reset',t.reset,'reset','kbf-link')+'</div><p class="kbf-tip"></p></div>'+
          '<div class="kbf-panel">'+
          '<div role="group" aria-label="'+t.edit+'"><div class="kbf-chips"></div><div class="kbf-area-tools">'+button('add',t.add,'plus','kbf-link')+button('delete',t.del,'close','kbf-link')+'</div></div>'+
          '<div class="kbf-finishes"><strong>'+t.finish+'</strong><div class="kbf-swatches">'+t.finishes.map((name,i)=>'<button type="button" aria-label="'+name+'" data-kbf="wood-'+i+'"><canvas width="288" height="108" aria-hidden="true"></canvas><span>'+name+'</span></button>').join('')+'</div></div>'+
          ['opacity','count'].map(key=>'<label class="kbf-control"><span>'+t[key]+'</span><span data-out="'+key+'"></span><input aria-label="'+t[key]+'" type="range" min="'+(key==='opacity'?0:8)+'" max="'+(key==='opacity'?100:64)+'" step="1" data-value="'+key+'"></label>').join('')+
          '<div class="kbf-actions">'+button('download',t.result,'save','kbf-save')+button('keep',t.compare,'plus','kbf-keep')+'<p class="kbf-storage"></p><div>'+button('browse',demo?t.replace:t.change,'','kbf-link')+button('remove',demo?t.leave:t.remove,'','kbf-link')+'</div></div></div></div>')+
        '<p class="kbf-live" role="status" aria-live="polite"></p><p class="kbf-note">'+(file?t.note:t.local)+'</p>'+
        '<p class="kbf-saved" role="status"></p><div class="kbf-compare" hidden></div>';
      showCards();
      if (file) {
        if(demo){
          $('[data-kbf="handles"]').hidden=true;
          $('.kbf-panel [role="group"]').hidden=true;
          const label=document.createElement('span');
          label.className='kbf-sample-text';label.textContent=t.sample;
          $('.kbf-tools').append(label);
        }
        const stage=$('.kbf-stage');
        stage.style.setProperty('--kbf-proportion', String(source.w/source.h));
        stage.style.aspectRatio=source.w+' / '+source.h;
        $$('.kbf-swatches canvas').forEach(swatch);
        controls();
      }
      announce(message);
    }
    function disposeImage() {
      if (pendingImage) { URL.revokeObjectURL(pendingImage); pendingImage=null; }
      if (source) { source.base.width=source.buffer.width=0; source=null; }
      image=null;
    }
    async function load(next,example=false) {
      if (!next || destroyed) return;
      if (next.size>10*1024*1024) return announce('limit');
      if (!/^(image\/(jpeg|png|webp))$/i.test(next.type) && (next.type || !/\.(jpe?g|png|webp)$/i.test(next.name))) return announce('format');
      const id=++ticket;
      loading=true;compareControls();announce('wait');
      const url=URL.createObjectURL(next);
      let success=false;
      try {
        const im=new Image();
        await new Promise((resolve,reject)=>{ im.onload=resolve; im.onerror=reject; im.src=url; });
        if (id!==ticket || destroyed) return;
        if (!im.naturalWidth || !im.naturalHeight) throw Error();
        const nextSource=prepare(im,1280,example);
        disposeImage();
        demo=example;file=next;image=im;source=nextSource;state=demo?sampleState():defaults();
        history=[];drag=sliderStart=null;before=false;handles=!demo;message='';success=true;
      } catch (_) {
        if (id===ticket && !destroyed) announce('unreadable');
      } finally {
        URL.revokeObjectURL(url);
        if (id===ticket) {loading=false;if (!destroyed) compareControls();}
      }
      if (success) { if (storageReady) storageMessage='';mountUI();notify(); }
    }
    function reset() {
      if (!file || destroyed) return;
      remember();state=demo?sampleState():defaults();before=false;handles=!demo;drag=sliderStart=null;
      announce();controls();notify();
    }
    function remove() {
      if (destroyed) return;
      ticket++;loading=false;demo=false;disposeImage();file=null;state=defaults();history=[];drag=sliderStart=null;message='';
      mountUI();notify();
    }
    function setLang(code) {
      if (destroyed) return;
      const next=String(code).toLowerCase().startsWith('en')?'en':'ru';
      if (next===lang) return;
      lang=next;t=copy[lang];drag=sliderStart=null;mountUI();notify();
    }
    async function makeJPEG(maxSide,cap) {
      if (!file || !image || destroyed) return null;
      const original=file, edit=duplicate(state);
      // Avoid the idle-frame delay of HTMLCanvasElement.toBlob for enquiry previews.
      const fast = Number.isFinite(cap) && typeof OffscreenCanvas!=='undefined' && typeof OffscreenCanvas.prototype.convertToBlob==='function';
      const canvas=fast?new OffscreenCanvas(1,1):makeCanvas(1,1);
      try {
        const src=prepare(image,maxSide,demo);
        render(canvas,src,edit,false);
        src.base.width=src.buffer.width=0;
        let quality=.93;
        for(let i=0;i<9;i++) {
          const blob=fast?await canvas.convertToBlob({type:'image/jpeg',quality}):await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
          if (!blob || destroyed || file!==original) return null;
          if(blob.size<=cap) return new File([blob],'Nowitsky-'+['graphite','wood','light'][edit.finish]+'.jpg',{type:'image/jpeg'});
          if(quality>.78) quality-=.09;
          else {
            const small=makeCanvas(Math.max(1,Math.round(canvas.width*.79)),Math.max(1,Math.round(canvas.height*.79)));
            small.getContext('2d').drawImage(canvas,0,0,small.width,small.height);
            canvas.width=small.width;canvas.height=small.height;
            canvas.getContext('2d').drawImage(small,0,0);
            small.width=0;
          }
        }
      } catch (_) { if (!destroyed) announce('failed'); }
      finally { canvas.width=0; }
      return null;
    }
    function exportFile() { return makeJPEG(1920,1999999); }
    async function save() {
      if (saving || loading || !file) return;
      saving=true;announce();controls();
      const current=file;
      try {
        const result=await makeJPEG(3200,Infinity);
        if (destroyed || current!==file) return;
        if (!result) return announce('failed');
        const url=URL.createObjectURL(result),a=document.createElement('a');
        a.href=url;a.download=result.name;a.hidden=true;
        box.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),30000);
      } finally { saving=false; if (!destroyed && file) controls(); }
    }
    function click(ev) {
      const btn=ev.target.closest('button[data-kbf]');
      if (!btn || btn.disabled || !box.contains(btn)) return;
      const cmd=btn.dataset.kbf;
      if(cmd==='example'){
        if(file || loading)return;
        const id=++ticket;
        btn.disabled=true;announce('wait');
        fetch('/workshop/before.webp').then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>{
          if(!destroyed&&ticket===id)return load(new File([b],'Nowitsky-example.webp',{type:'image/webp'}),true);
        }).catch(()=>{if(!destroyed&&id===ticket)announce('unreadable')}).finally(()=>btn.disabled=false);
        return;
      }
      if (cmd==='browse') return $('.kbf-file').click();
      if (cmd.startsWith('erase-')) {
        if (window.confirm(t.confirm)) return updateCards('erase',Number(cmd.slice(6)));
        return;
      }
      if (cmd.startsWith('zoom-')) {
        const index=Number(cmd.slice(5));
        showLarge(index===large?-1:index);
        if (large>=0) $('.kbf-zoom').scrollIntoView({block:'nearest'});
        return;
      }
      if (cmd==='collapse') {
        const thumb=$$('.kbf-thumb')[large];
        showLarge(-1);thumb?.focus();return;
      }
      if (!file || drag) return;
      announce();
      if (cmd==='remove') return remove();
      if (cmd==='reset') return reset();
      if (cmd==='download') return save();
      if (cmd==='keep') return updateCards('keep');
      if (cmd==='photo' || cmd==='finish') before=cmd==='photo';
      else if (cmd==='handles') handles=!handles;
      else {
        before=false;
        if (cmd.startsWith('wood-')) {
          const i=Number(cmd.slice(5));if (i!==state.finish) {remember();state.finish=i;notify();}
        } else {
          handles=!demo;
          if (cmd==='undo' && history.length) { state=history.pop();notify(); }
          if (cmd.startsWith('area-')) state.active=Number(cmd.slice(5));
          if (cmd==='delete' && state.active) {remember();state.areas.splice(state.active,1);state.active=0;notify();}
          if (cmd==='add') {
            if (state.areas.length>=13) return announce('maskMax');
            const fp=project(state.areas[0]), n=state.areas.length-1;
            const cx=[.39,.68,.39,.68][n%4],cy=n%4<2?.42:.74;
            const hole=[[-.12,-.16],[.12,-.16],[.12,.16],[-.12,.16]].map(([u,v])=>fp.xy(cx+u,cy+v));
            remember();state.active=state.areas.length;
            state.areas.push(convex(hole)?hole:[[.4,.4],[.6,.4],[.6,.6],[.4,.6]]);
            notify();
          }
        }
      }
      controls();
    }
    function pointerDown(ev) {
      const handle=ev.target.closest('[data-point]');
      if (!handle || ev.button!==0 || drag || !file) return;
      ev.preventDefault();
      drag={id:ev.pointerId,which:Number(handle.dataset.point),x:ev.clientX,y:ev.clientY,original:duplicate(state),bounds:$('.kbf-stage').getBoundingClientRect(),changed:false};
      handle.setPointerCapture(ev.pointerId);
      handle.classList.add('kbf-moving');
    }
    function pointerMove(ev) {
      if (!drag || ev.pointerId!==drag.id || !file) return;
      const origin=drag.original.areas[drag.original.active];
      const moved=shift(origin,drag.which,(ev.clientX-drag.x)/drag.bounds.width,(ev.clientY-drag.y)/drag.bounds.height);
      if (!moved) return;
      state.areas[state.active]=moved;
      drag.changed=true;markers();schedule();
    }
    function pointerEnd(ev) {
      if (!drag || ev.pointerId!==drag.id) return;
      const prev=drag;drag=null;
      $$('.kbf-moving').forEach(e=>e.classList.remove('kbf-moving'));
      if (ev.type==='pointercancel') state=prev.original;
      else if (prev.changed) {remember(prev.original);notify();}
      controls();
    }
    function keydown(ev) {
      const handle=ev.target.closest('[data-point]');
      const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
      if (!handle || !arrows[ev.key] || !file || drag) return;
      ev.preventDefault();
      const d=arrows[ev.key],i=state.active,step=ev.shiftKey?10:1;
      const moved=shift(state.areas[i],Number(handle.dataset.point),d[0]*step/source.w,d[1]*step/source.h);
      if (!moved) return;
      if (!ev.repeat) remember();state.areas[i]=moved;
      controls();notify();
    }
    box.addEventListener('click',click);
    box.addEventListener('pointerdown',pointerDown);
    box.addEventListener('pointermove',pointerMove);
    for(const name of ['pointerup','pointercancel','lostpointercapture']) box.addEventListener(name,pointerEnd);
    box.addEventListener('keydown',keydown);
    box.addEventListener('input',ev=>{
      const key=ev.target.dataset.value;
      if (!file || !key) return;
      if (!sliderStart) { sliderStart=duplicate(state);remember(); }
      before=false;state[key]=Number(ev.target.value);controls();
    });
    box.addEventListener('change',ev=>{
      if (ev.target.classList.contains('kbf-file')) {
        const next=ev.target.files[0];ev.target.value='';load(next);
      } else if (ev.target.dataset.value) {sliderStart=null;notify();}
    });
    box.addEventListener('dragover',ev=>{ev.preventDefault();box.classList.add('kbf-over');});
    box.addEventListener('dragleave',ev=>{if (!box.contains(ev.relatedTarget)) box.classList.remove('kbf-over');});
    box.addEventListener('drop',ev=>{ev.preventDefault();box.classList.remove('kbf-over');load(ev.dataTransfer.files[0]);});
    function destroy() {
      if (destroyed) return;
      destroyed=true; ticket++;cancelAnimationFrame(request);disposeImage();file=null;drag=null;
      releaseCards();box.remove();instances.delete(el);
    }
    const api={destroy,reset,remove,setLang,getState,exportFile};
    instances.set(el,api);mountUI();updateCards();return api;
  }
  window.mountFinish=mountFinish;
})();
