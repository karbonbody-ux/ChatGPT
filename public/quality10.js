/* Five local inspections. All costs are authored examples, never estimate lines. */
(()=>{
'use strict';
const makeRounds=en=>{
 const t=(ru,eng)=>en?eng:ru;
 const answer=(name,price,clears,detail)=>({name,price,clears,detail});
 return [
 {
  name:t('Каркас','Frame'),model:'frame',tool:t('Влагомер','Moisture meter'),point:1,spots:[[18,50],[50,36],[82,52]],
  labels:t(['Левая стойка','Средняя стойка','Правая стойка'],['Left stud','Centre stud','Right stud']),
  readings:['14%','24%','15%'],
  task:t('Какая стойка ещё сырая?','Which stud is still damp?'),
  intro:t('Доски попали под дождь. Нажимайте на метки, чтобы измерить влажность. По условиям игры перед зашивкой нужно не больше 18%.','The frame got wet in the rain. Tap the markers to check each stud. For this game, the limit before closing the wall is 18%.'),
  clear:t('Здесь доска просохла. Проверьте соседнюю стойку.','This stud is dry enough. Check another one.'),
  found:t('Влажность выше цели','Moisture above target'),
  reason:t('В середине 24%. Если закрыть сырую доску, влага может задержаться внутри стены. Проверим её ещё раз перед зашивкой.','The middle stud reads 24%. Closing it in could trap moisture inside the wall. Recheck before covering it.'),
  proof:t('Какой была влажность стоек перед зашивкой? Покажете результаты замеров?','What did the moisture readings show before you closed the frame?'),
  options:[
   answer(t('Сразу закрыть стену','Cover the wall now'),0,false,t('Стойка остаётся влажной.','The stud is still damp.')),
   answer(t('Просушить и измерить снова','Dry and measure again'),8000,true,t('Повторный замер показал 15%. Теперь можно закрывать этот участок.','The new reading is 15%. This patch meets the target.')),
   answer(t('Заменить стойку на сухую','Replace with dry timber'),24000,true,t('У новой стойки 14%. В этом примере просушка дала бы тот же результат дешевле.','The new stud reads 14%. Here, drying would have met the target for less.'))
  ],
  fix:1,age:[1,3],repair:[12000,34000,26000],early:[4000,10000,6000],
  problem:t('Влага осталась внутри','Moisture stayed inside'),
  late:t('Через три года в комнате появился запах сырости. Пришлось снять обшивку, просушить каркас, заменить пострадавший утеплитель и вернуть отделку.','In this run a musty smell appeared. The lining came off, the frame was dried, affected insulation was replaced and the finish reinstated.'),
  soon:t('Сырость заметили на первом осмотре. Вскрыли небольшой участок, просушили его и восстановили отделку.','The first check revealed dampness. A small area was opened, dried and refinished.'),
  ok:t('В этом сценарии вскрывать стену не пришлось.','The stud was dry before finishing. No reopening was needed in this scenario.'),
  done:t('Контрольный замер','New reading'),value:t('В пределах цели','Within target')
 },{
  name:t('Фасад','Exterior'),model:'wrap',tool:t('Осмотр снаружи','Exterior check'),point:2,spots:[[19,40],[49,56],[80,37]],
  labels:t(['Левый край','Нахлёст','Правый край'],['Left edge','Overlap','Right edge']),
  readings:t(['Без повреждений','Стык цел','Разрыв'],['Intact','Joint intact','Tear']),
  task:t('Где дождь найдёт путь в стену?','Where could rain get in?'),
  intro:t('Под будущим фасадом лежит Tyvek HouseWrap. Один участок повредили до установки обрешётки. Найдите разрыв.','There is Tyvek HouseWrap behind the future cladding. Find the section that was damaged before the battens went on.'),
  clear:t('Здесь полотно целое. Проверьте другие участки.','The membrane is intact here. Inspect the other areas.'),
  found:t('Разрыв в HouseWrap','A tear in HouseWrap'),
  reason:t('Фасад принимает основной дождь. Если вода пройдёт за него, повреждённая мембрана может пропустить её к ОСБ.','Cladding sheds most rain. If water gets behind it, a tear in the membrane could let water reach the OSB.'),
  proof:t('Есть фото ветрозащиты и примыканий до установки обрешётки?','Can I see photos of the weather barrier and junctions before battens went on?'),
  options:[
   answer(t('Восстановить участок и проверить','Repair the tear and inspect'),3000,true,t('Края закрыты совместимой лентой. Целостность проверили до обрешётки.','Compatible tape seals the small tear. The repair was checked before covering it.')),
   answer(t('Положиться на облицовку','Rely on the cladding'),0,false,t('За облицовкой остаётся разрыв.','The tear remains behind the cladding.')),
   answer(t('Заменить всё полотно','Replace the whole sheet'),21000,true,t('Новое полотно проверили. При таком небольшом повреждении было достаточно местного ремонта.','The new sheet passed inspection. A local repair would also have addressed this small tear.'))
  ],
  fix:0,age:[1,5],repair:[23000,30000,28000],early:[6000,4000,5000],
  problem:t('Вода за облицовкой','Water behind the cladding'),
  late:t('В этой истории после косого дождя намокла обшивка. Потребовалось снять часть фасада, заменить повреждённый участок и собрать фасад снова.','In this story, driving rain reached the sheathing. Part of the cladding came off to replace the affected area before reassembly.'),
  soon:t('След воды обнаружили при первом осмотре. Хватило местного доступа и ремонта мембраны.','A water mark was spotted early. A local opening was enough to repair the membrane.'),
  ok:t('Разрыв устранили до фасада. По этому месту в нашем сценарии вода не прошла.','The opening was dealt with before cladding. In this run water did not get in here.'),
  done:t('Наружная защита','Weather barrier'),value:t('Полотно целое','Continuous')
 },{
  name:t('Утепление','Insulation'),model:'wool',tool:t('Проверка заполнения','Insulation check'),point:0,spots:[[20,45],[50,53],[82,34]],
  labels:t(['У левой стойки','Между плитами','Правый пролёт'],['Left stud','Between batts','Right bay']),
  readings:t(['Щель','Стык плотный','Без пустот'],['Gap','Snug fit','No voids']),
  task:t('Где будет холодно?','Where is the cold spot?'),
  intro:t('Утеплитель уложили между стойками. Проверьте края и стыки до того, как их скроют следующие слои.','Insulation sits between the studs. Inspect the edges and seams before the next layers hide them.'),
  clear:t('На этом участке утеплитель прилегает плотно. Поищите пустоту у края.','The batts fit snugly here. Check for a gap along the edge.'),
  found:t('Пустота у стойки','Gap beside the stud'),
  reason:t('У края плиты осталась щель. В этом месте тепло уходит быстрее. Плотное заполнение можно проверить, пока стена открыта.','A void at the edge lets heat escape more quickly. You can check the fit while the wall is open.'),
  proof:t('Как вы проверили утепление у стоек, в углах и у проёмов? Можно посмотреть фото?','How did you check the insulation at studs, corners and openings? Do you have photos?'),
  options:[
   answer(t('Взять утеплитель плотнее для остальных стен','Upgrade batts in other walls'),18000,false,t('Более плотные плиты в других стенах оставили эту щель открытой.','The upgrade elsewhere did not fill this gap.')),
   answer(t('Подогнать плиту и проверить края','Refit the batt and check edges'),4000,true,t('Прилегание проверили по всей кромке. Утеплитель не смят.','The edges were checked for a snug fit without compressing the batt.')),
   answer(t('Закрыть как есть','Leave it as it is'),0,false,t('За отделкой остаётся пустота.','The void stays behind the lining.'))
  ],
  fix:1,age:[1,7],repair:[17000,6000,23000],early:[5000,4000,5000],
  problem:t('В комнате холодный угол','A cold corner indoors'),
  late:t('Хозяева заметили холодный участок. Чтобы заполнить щель, пришлось снять часть отделки и восстановить внутренние слои стены.','The owners noticed a cold area. The repair required removing the lining, filling the gap and reinstating the interior layers.'),
  soon:t('Участок нашли в первую зиму, до чистовой отделки. Исправлять пришлось меньше.','The issue showed up in the first winter before the final finish. Less work had to be undone.'),
  ok:t('У этой стойки пустоту убрали заранее. Разбирать готовую стену в игре не потребовалось.','The void was removed before finishing. No rework was needed here in this run.'),
  done:t('Проверка у стойки','Fit at stud'),value:t('Щели нет','No gap')
 },{
  name:t('Пароизоляция','Airtightness'),model:'air',tool:t('Осмотр изнутри','Interior check'),point:1,spots:[[18,38],[50,45],[81,59]],
  labels:t(['Шов слева','Ввод кабеля','Шов справа'],['Left seam','Cable penetration','Right seam']),
  readings:t(['Проклеен','Зазор','Проклеен'],['Sealed','Gap','Sealed']),
  task:t('Где проходит воздух?','Where can air leak?'),
  intro:t('Изнутри каркас закрыт Tyvek AirGuard SD5. Осмотрите швы и проход коммуникаций перед перекрёстным утеплением.','The frame is covered with Tyvek AirGuard SD5 inside. Inspect the joints and cable penetration before cross insulation.'),
  clear:t('Лента прилегает вдоль шва. Проверьте, где мембрана прерывается.','The seam is taped continuously. Look for a break in the membrane.'),
  found:t('Зазор вокруг кабеля','Gap around the cable'),
  reason:t('Через зазор тёплый влажный воздух может попасть в стену. Если он встретит холодную поверхность, возможен конденсат.','Moist indoor air can move into the wall through this gap. It can condense on a cold surface.'),
  proof:t('Чем герметизировали проходы и швы? Покажете их до перекрёстного утепления?','How were the penetrations and seams sealed? Can I see them before cross insulation?'),
  options:[
   answer(t('Оставить под отделкой','Hide it behind the finish'),0,false,t('Проход пока негерметичен.','The penetration is still open to air.')),
   answer(t('Добавить слой утеплителя','Add another layer of insulation'),22000,false,t('Дополнительный утеплитель не герметизирует проход.','More insulation does not seal this penetration.')),
   answer(t('Уплотнить ввод и проверить','Seal the entry and verify'),5000,true,t('Ввод уплотнили манжетой. Перед утеплением проверили её прилегание по всему периметру.','A cable collar was fitted and checked around its entire edge before insulation.'))
  ],
  fix:2,age:[1,9],repair:[19000,24000,32000],early:[6000,5000,7000],
  problem:t('Следы влаги в стене','Moisture inside the wall'),
  late:t('В этом сценарии при ремонте обнаружили влажный участок. Открыли внутреннюю обшивку, восстановили герметичность и заменили повреждённую отделку.','In this scenario a damp patch appeared. The lining was opened, the penetration sealed and the affected finishes replaced.'),
  soon:t('Утечку воздуха нашли до повреждения отделки. Понадобился доступ только к вводу.','An air leak was spotted before damage to the finish. Only the immediate area needed access.'),
  ok:t('В этом сценарии разбирать готовую стену не пришлось.','No second visit was needed in this run.'),
  done:t('Контроль прохода','Entry check'),value:t('Ввод герметичен','Entry sealed')
 },{
  name:t('Отделка','Finishes'),model:'finish',tool:t('Сверка образцов','Compare samples'),point:0,spots:[[18,53],[50,36],[82,47]],
  labels:t(['Сосна с сучками','Отборная сосна','Тонированная сосна'],['Knotty pine','Select pine','Tinted pine']),
  readings:t(['Та же защита','Меньше сучков','Другой оттенок'],['Same protection','Fewer knots','Different colour']),
  task:t('За что здесь доплата?','What does the upgrade buy?'),
  intro:t('Сравните три образца для фасада. Основа и защитная система одинаковы. Найдите базовую доску с видимыми сучками.','Compare three cladding samples with the same base timber and protective system. Find the standard board with visible knots.'),
  clear:t('Это один из вариантов с доплатой за внешний вид. Найдите базовый образец.','This option has an aesthetic premium. Find the standard sample.'),
  found:t('Та же защита, другой рисунок','Same protection, different grain'),
  reason:t('Здесь все образцы приняты по качеству и одинаково защищены. Доплата только за сортировку по рисунку или оттенок. Что нравится вам?','All three samples meet the same specification for protection. The premium pays for appearance or tone. Which one do you prefer?'),
  proof:t('За что доплата в отделке фасада? Чем отличаются покрытие и уход за образцами?','What does the cladding upgrade buy? How do coatings and care differ across samples?'),
  options:[
   answer(t('Оставить живой рисунок','Keep the natural knots'),0,true,t('Базовый внешний вид подошёл. На защите вы не экономили.','The standard look worked for you. Protection is unchanged.')),
   answer(t('Выбрать меньше сучков','Choose fewer knots'),32000,true,t('Вы заплатили за более ровный рисунок.','You paid for a more uniform grain.')),
   answer(t('Подобрать особый оттенок','Choose a custom tone'),14000,true,t('Вы заплатили за оттенок, который вам нравится.','You paid for the colour you wanted.'))
  ],
  fix:0,age:[20,20],repair:[0,0,0],early:[0,0,0],problem:'',late:'',soon:'',
  ok:t('По условиям игры уход за всеми тремя фасадами одинаков. Разницы в расходах на ремонт из-за рисунка нет.','Upkeep is the same for all three samples in this game. Choosing a different grain creates no repair cost difference.'),
  done:t('Фасад','Cladding'),value:t('Защита одинаковая','Same protection')
 }];
};
// Work at handover is measured separately from the extra cost of access later.
function calculate(round,index,scenario='late'){
 const option=round.options[index];
 const items=option.clears||scenario==='none'?[0,0,0]:scenario==='early'?round.early:round.repair;
 const later=items.reduce((a,b)=>a+b,0);
 return {initial:option.price,later,total:option.price+later,items,resolved:option.clears};
}
function ledger(rounds,picks,scenario='late'){
 const rows=rounds.map((round,i)=>calculate(round,picks[i],scenario));
 const sum=k=>rows.reduce((r,v)=>r+v[k],0);
 return {rows,initial:sum('initial'),later:sum('later'),total:sum('total'),resolved:rows.filter(r=>r.resolved).length};
}
if(typeof module!=='undefined'&&typeof document==='undefined'){module.exports={makeRounds,calculate,ledger};return}

const by=id=>document.getElementById(id),en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
const root=by('quality'), money=window.KBHome.money;
const rounds=makeRounds(en),last=rounds.length-1;
const view=by('world'),tools=by('tools10'),actions=by('buttons10'),feedback=by('feedback10');
const modes={late:t('Нашли поздно','Found late'),early:t('Нашли рано','Found early'),none:t('Без ремонта','No repairs')};
const keyPicks=rounds.map(d=>d.fix), lowPicks=rounds.map(d=>d.options.findIndex(a=>a.price===0));
let picks=[],checks=rounds.map(()=>new Set()),mode='late',step=0,phase='inspect',seen=null,fromTotal=false;
const partLabel=i=>t('Проверка ','Check ')+(i+1)+t(' из 5',' of 5');
const make=(tag,cl='',text='')=>{const item=document.createElement(tag);if(cl)item.className=cl;item.textContent=text;return item};
const button=(cl,text,fn)=>{const b=make('button',cl,text);b.type='button';b.onclick=fn;return b};
const link=(text,to,cl='')=>{const a=make('a',cl,text);a.href=to;return a};
const pair=(k,v,cl='')=>{const row=make('div','cost10 '+cl);row.append(make('span','',k),make('b','',v));return row};
const ribbon=()=>rounds.map((d,i)=>{
 const b=button('tick10',d.name,()=>{fromTotal=fromTotal||phase==='end';to(i,picks[i]===undefined?'inspect':'choose')});
 b.disabled=picks[i]===undefined&&i!==step;
 b.setAttribute('aria-label',partLabel(i)+' · '+d.name);
 if(picks[i]!==undefined)b.classList.add('checked');
 if(i===step&&phase!=='end')b.setAttribute('aria-current','step');
 return b;
});
const opened=()=>{const m=window.KBHome;return m.exists()&&!m.get().scope};
function base(){
 const h=window.KBHome.get();
 return opened()?t('Ваша смета','Your estimate')+' · '+h.area+t(' м²',' m²')+' · '+money(window.LadnyCalc.calculate(h,en?'en':'ru').total):'';
}
function say(head,sub,body){
 by('caption10').textContent=head;by('eyebrow').textContent=sub;
 by('lead10').textContent=body;
}
function letRead(tool,reading){
 by('tool').textContent=tool;by('reading').textContent=reading;
}
function draw(showFix){
 const d=rounds[step],after=phase==='impact',done=phase==='end',a=d.options[picks[step]],fixed=after&&(showFix??a?.clears);
 const compare=after&&step!==last;
 const replacing=step===1&&picks[step]===2;
 root.classList.toggle('comparing',compare);
 const study=by('compare10');
 study.hidden=!compare;
 if(compare){
  study.textContent=fixed?t('До исправления','Before fix'):t('Как исправить','Show fix');
  study.onclick=()=>draw(!fixed);
 }
 root.dataset.phase=phase;
 const plate=()=>'<i class="stud"><i></i></i>';
 let image='';
 if(done) image='<div class="finalHouse"></div>';
 else if(d.model==='frame')image='<div class="forest"></div><div class="woodScene">'+plate().repeat(3)+'<i class="headerBeam"></i><i class="soleBeam"></i></div>';
 else if(d.model==='wrap')image='<div class="windSheet"><i class="join"></i><i class="slit"></i><i class="patch"></i><i class="batten"></i></div>';
 else if(d.model==='wool')image='<div class="insulation"><div class="bay"></div><div class="bay"></div><div class="bay"></div><i class="gap"></i><i class="post"></i><i class="post"></i><i class="post"></i></div>';
 else if(d.model==='air')image='<div class="control"><i class="taped"></i><i class="taped right"></i><i class="hole"></i><i class="gasket"></i><i class="wire"></i></div>';
 else image='<div class="finishBoards">'+[0,1,2].map((_,i)=>'<div class="sample '+(after&&picks[step]===i?'liked':'')+'"><i></i><i></i><i></i></div>').join('')+'</div>';
 const key=done?'end':d.model+':'+(after&&step===last?picks[step]:'');
 if(view.dataset.scene!==key){view.innerHTML=image;view.dataset.scene=key}
 view.className=fixed?(replacing?'remedied replaced':'remedied'):after&&mode!=='none'?'trouble':'';
 by('targets').replaceChildren();
 if(!done){
  d.spots.forEach(([x,y],i)=>{
   const active=i===d.point,hit=checks[step].has(i);
   if(phase!=='inspect'&&!active)return;
   if(after)return;
   const label=d.readings[i];
   const show=hit||phase!=='inspect';
   const b=phase==='inspect'?button('pin10','',()=>scan(i)):make('div','pin10');
   if(phase==='inspect')b.setAttribute('aria-label',d.tool+' · '+d.labels[i]+(hit?' · '+label:''));
   else b.setAttribute('aria-hidden','true');
   b.style.left=x+'%';b.style.top=y+'%';
   b.dataset.place=i===2?'r':i===0?'l':'m';
   b.classList.toggle('examined',show);
   b.classList.toggle('found10',active&&show&&!fixed);
   b.classList.toggle('fixed10',!!fixed);
   b.append(make('span','mark10'));
   if(show)b.append(make('b','value10',label));
   by('targets').append(b);
  });
 }
 by('stepList').replaceChildren(...ribbon());
 if(done){
  const p=ledger(rounds,picks,mode);
  letRead(t('Устранено до отделки','Resolved before finishing'),(p.resolved-1)+t(' из 4 дефектов',' of 4 defects'));
 }else if(phase==='inspect'){
  letRead(d.tool,seen===null?t('Выберите метку','Choose a marker'):d.labels[seen]+' · '+d.readings[seen]);
 }else if(compare){
  const corrected=[
   picks[0]===2?t('Сухая стойка · 14%','Dry stud · 14%'):t('После сушки · 15%','After drying · 15%'),
   replacing?t('Новое полотно','New sheet'):t('Разрыв заклеен','Tear sealed'),
   t('Плита без зазоров','Snug fit'),
   t('Манжета на вводе','Cable collar')
  ];
  const before=[t('Влажность · 24%','Moisture · 24%'),t('Разрыв справа','Tear on right'),t('Щель слева','Gap on left'),t('Зазор у кабеля','Gap at cable')];
  letRead(fixed?t('После исправления','After fix'):t('До исправления','Before fix'),fixed?corrected[step]:before[step]);
 }else if(after){
  letRead(d.done,d.labels[picks[step]]);
 }else{
  letRead(after?t('До отделки','Before finishing'):d.tool,d.labels[d.point]+' · '+d.readings[d.point]);
 }
}
function scan(i){
 if(phase!=='inspect')return;
 const d=rounds[step];
 const pinFocused=document.activeElement?.classList.contains('pin10');
 checks[step].add(i);
 seen=i;
 if(i===d.point){to(step,'choose');return}
 draw();
 if(pinFocused)by('targets').children[i].focus({preventScroll:true});
 [...by('probe10').children].forEach((b,n)=>{
  b.lastChild.textContent=checks[step].has(n)?d.readings[n]:t('Проверить','Inspect');
  b.classList.toggle('tested',checks[step].has(n));
 });
 feedback.textContent=d.readings[i]+'. '+d.clear;
}
function inspect(){
 const d=rounds[step];
 say(d.task,t('Осмотр','Inspect')+' · '+d.name,d.intro);
 const list=make('div','probes10');list.id='probe10';
 d.labels.forEach((name,i)=>{
  const tried=checks[step].has(i);
  const b=button('probe10'+(tried?' tested':''),'',()=>scan(i));
  b.append(make('span','',name),make('strong','',tried?d.readings[i]:t('Проверить','Inspect')));list.append(b);
 });
 tools.append(list);
 feedback.textContent=seen===null?t('Найдите слабое место и сравните расходы сейчас и через годы.','Find the weak spot. Compare the cost of acting now with repairs years later.'):d.clear;
 if(step===last)feedback.textContent=t('Иногда экономия не приводит к дополнительным расходам.','Some savings come with no additional costs.');
 actions.append(button('minor10',t('Показать с мастером','Reveal with the builder'),()=>scan(d.point)));
}
function choose(){
 const d=rounds[step];
 say(d.found,d.tool+' · '+d.readings[d.point],d.reason);
 tools.append(make('h3','question10',t('Как поступим?','What would you do?')));
 const list=make('div','choices10');
 d.options.forEach((o,i)=>{
  const b=button('option10','',()=>{picks[step]=i;to(step,'impact')});
  b.setAttribute('aria-pressed',String(picks[step]===i));
  b.append(make('span','',o.name),make('strong','',o.price?'+'+money(o.price):money(0)));list.append(b);
 });
 tools.append(list);
 feedback.textContent=t('Указаны игровые доплаты на стройке. Выберите вариант и посмотрите, что будет дальше.','These are simulated upgrades at build time. Pick one to see what happens.');
 actions.append(button('minor10',t('Осмотреть ещё раз','Inspect again'),()=>{checks[step].clear();to(step,'inspect')}));
 if(fromTotal)actions.append(button('minor10',t('К итогам','Results'),()=>to(last,'end')));
}
function modeBar(){
 const bar=make('div','modes10');bar.setAttribute('role','group');bar.setAttribute('aria-label',t('Сценарий для всех проверок','Scenario for all inspections'));
 Object.keys(modes).forEach(id=>{
  const b=button('mode10',modes[id],()=>{
   mode=id;render();
   document.querySelector('[data-mode10="'+id+'"]').focus({preventScroll:true});
  });
  b.dataset.mode10=id;b.setAttribute('aria-pressed',String(id===mode));bar.append(b);
 });
 return bar;
}
function bars(data){
 const list=make('div','bars10'); const max=Math.max(...data.map(x=>x[1].total),1);
 for(const [name,row,cl] of data){
  const block=make('div','bar10 '+(cl||''));
  const line=make('div','track10');
  const init=make('i','initial10'),later=make('i','later10');
  init.style.width=(100*row.initial/max)+'%';later.style.width=(100*row.later/max)+'%';
  line.append(init,later);line.setAttribute('aria-hidden','true');
  block.append(pair(name,money(row.total)),line,make('p','legend10',t('На стройке ','Build ')+money(row.initial)+t(' · Позже ',' · Later ')+money(row.later)));list.append(block);
 }
 return list;
}
function impact(){
 const d=rounds[step],selected=picks[step],o=d.options[selected],row=calculate(d,selected,mode),baseLine=calculate(d,d.fix,mode);
 const age=d.age[mode==='early'?0:1],costs=row.later>0;
 const heading=step===last?t('Разница только во вкусе','A matter of taste'):costs?d.problem:o.clears?t('Обошлись без переделки','No rework here'):t('Ремонт не потребовался','No repair was needed');
 const why=costs?(mode==='early'?d.soon:d.late):o.clears?d.ok:t('Здесь дефект не привёл к расходам за 20 лет. Это возможный исход, хотя дефект остался.','The defect led to no expense in 20 years in this run. The defect itself remained.');
 say(heading,(costs?t('Год ','Year ')+age:t('Год 20','Year 20'))+' · '+d.name,o.detail+' '+why);
 if(step!==last)tools.append(modeBar());
 const other=selected===d.fix?(step===last?1:lowPicks[step]):d.fix;
 const ref=calculate(d,other,mode);
 tools.append(bars([[t('Вы выбрали · ','You chose · ')+o.name,row,'mine'],[d.options[other].name,ref,'alt']]));
 if(row.later||ref.later){
  const test=row.later?row:ref;
  const expense=make('details','break10');
  expense.append(make('summary','',(row.later?t('Из чего складывается ремонт','Repair breakdown'):t('Ремонт при пропуске проверки','Repair if left unchecked'))+' · '+money(test.later)));
  [t('Открыть участок','Open up'),t('Исправить причину и последствия','Fix the issue and damage'),t('Вернуть отделку','Restore finishes')].forEach((name,i)=>expense.append(pair(name,money(test.items[i]))));
  const access=test.items[0]+test.items[2];
  const note=t('Из них ','Of this, ')+money(access)+t(' уходит только на то, чтобы открыть участок и вернуть отделку.',' is just for access and reinstating finishes.');
  expense.append(make('p','',note));
  tools.append(expense);
 }
 const diff=row.total-baseLine.total;
 if(step===last)feedback.textContent=diff?t('Доплата за внешний вид · ','Aesthetic premium · ')+money(diff):t('Вы сэкономили на сортировке без потери защиты.','You saved on grading without giving up protection.');
 else if(!row.resolved&&diff>0&&costs){
  const upfront=baseLine.initial-row.initial;
  feedback.textContent=(upfront>0?t('Сначала сэкономили ','Saved at first ')+money(upfront)+'. ':'')+t('В итоге на ','In total ')+money(diff)+t(' дороже, чем исправить сразу.',' more than fixing it early.');
 }else if(diff<0)feedback.textContent=t('Обошлось на ','This run cost ')+money(-diff)+t(' дешевле. Риск вы оставили.',' less, but the risk remained.');
 else if(!row.resolved&&mode==='none')feedback.textContent=t('Дефект остался. В этом сценарии ремонт не понадобился.','The defect remained. This run needed no repair.');
 else if(diff>0)feedback.textContent=t('Тот же результат был доступен на ','The same result was available for ')+money(diff)+t(' дешевле.',' less.');
 else feedback.textContent=ref.total>row.total?t('В этом сценарии вы сэкономили ','In this run you saved ')+money(ref.total-row.total)+'.':t('Проверка обошлась на ','The check cost ')+money(row.total-ref.total)+t(' дороже. Зато дефект устранили ещё до отделки.',' more. It removed the flaw before finishing.');
 actions.append(button('primary',fromTotal||step===last?t('Итог за 20 лет','20-year result'):t('Следующая проверка','Next inspection'),()=>{
  if(fromTotal||step===last)to(last,'end');else to(step+1,picks[step+1]===undefined?'inspect':'choose');
 }),button('minor10',t('Изменить решение','Change choice'),()=>to(step,'choose')));
}
function results(){
 const result=ledger(rounds,picks,mode),correct=ledger(rounds,keyPicks,mode),cheap=ledger(rounds,lowPicks,mode);
 const extra=cheap.total-correct.total;
 const cosmetic=result.rows[last].initial;
 const opening=result.rows.reduce((sum,r)=>sum+r.items[0]+r.items[2],0);
 const verdict=opening
  ?t('Из расходов на ремонт ','Of the repair bill, ')+money(opening)+t(' ушло только на разборку и восстановление отделки. ',' went to access and reinstating finishes alone. ')
  :result.resolved===rounds.length
   ?t('Все четыре дефекта устранили до отделки. В этом сценарии стену больше не вскрывали. ','All four defects were resolved before finishing. The wall stayed closed in this run. ')
   :t('В этой версии за 20 лет ремонт не понадобился. Пропущенные дефекты остались в стене. ','This run needed no repairs over 20 years. Missed defects stayed in the wall. ');
 const premium=cosmetic?t('Доплата за вид фасада составила ','The cladding style accounted for ')+money(cosmetic)+'.':'';
 const delta=extra>0?t('Если отложить все четыре исправления, в этом сценарии расходы вырастут на ','In this run deferring all four fixes costs an extra ')+money(extra)+'.':t('Без ремонта пропуск четырёх исправлений экономит ','In a run with no repairs, leaving four defects saves ')+money(-extra)+'.';
 say(money(result.total),t('Игровые расходы за 20 лет','Simulated costs over 20 years'),verdict+(cosmetic?premium:delta));
 const rows=[[t('Ваши решения','Your choices'),result,'mine'],[t('Везде сэкономить','Lowest upfront price'),cheap,'alt'],[t('Исправить сразу','Fix during construction'),correct,'alt']];
 if(picks.every((pick,i)=>pick===lowPicks[i])){rows[0][0]=t('Ваш выбор · везде сэкономить','Your choice · lowest price');rows.splice(1,1)}
 if(picks.every((pick,i)=>pick===keyPicks[i])){rows[0][0]=t('Ваш выбор · исправить сразу','Your choice · fix early');rows.pop()}
 tools.append(modeBar(),bars(rows));
 const log=make('details','break10 history10');
 log.append(make('summary','',t('Проверить каждое решение','Revisit each decision')));
 rounds.forEach((d,i)=>{
  const b=button('entry10','',()=>{fromTotal=true;to(i,'choose')});
  b.append(pair(d.name,money(result.rows[i].total)),make('span','',d.options[picks[i]].name));log.append(b);
 });
 tools.append(log);
 const log2=make('details','break10 check10');
 log2.append(make('summary','',t('Что спросить у строителей','What to ask the builder')));
 const title=t('Проверки до отделки','Checks before finishing'),paper=rounds.map(d=>d.proof).join('\n');
 rounds.forEach(d=>log2.append(make('p','',d.proof)));
 const copy=button('minor10',t('Скопировать список','Copy checklist'),async()=>{
  try{await navigator.clipboard.writeText(title+'\n'+paper);copy.textContent=t('Скопировано','Copied')}
  catch{const box=make('textarea');box.readOnly=true;box.value=title+'\n'+paper;box.setAttribute('aria-label',title);copy.replaceWith(box);box.select()}
 });log2.append(copy);
 tools.append(log2);
 feedback.textContent=t('Только пять игровых решений, без цены дома. Смета и история дома не изменились.','These five choices exclude the house price. Your estimate and home record are unchanged.');
 actions.append(button('primary',t('Сыграть ещё раз','Play again'),reset),link(t('Рентген стены','Wall X-ray'),'./#xray','minor10'));
}
function render(){
 tools.replaceChildren();actions.replaceChildren();feedback.replaceChildren();
 by('part').textContent=phase==='end'?t('Итоги игры','Game results'):partLabel(step)+(phase==='inspect'?'':t(' · Условные суммы',' · Game costs'));
 by('again').hidden=phase==='end'||!picks.length&&!checks[0].size&&phase==='inspect'&&step===0;
 draw();
 ({inspect,choose,impact,end:results})[phase]();
}
function to(i,next){
 step=i;phase=next;seen=null;
 render();
 const heading=by('caption10');
 heading.focus({preventScroll:true});window.scrollTo(0,0);
}
function reset(){
 picks=[];checks=rounds.map(()=>new Set());mode='late';fromTotal=false;to(0,'inspect');
}
function manual(){
 by('about10').replaceChildren();
 const notes=[
 t('Осмотрите пять участков дома. Нажимайте на метки или выберите точку из списка. Разберитесь с четырьмя дефектами и выберите отделку по вкусу.','Inspect five parts of the house. Use the markers or the list. Deal with four flaws and choose a finish you like.'),
 t('Сравните три версии одной истории. Во всех проверках действует один сценарий. Без ремонта дефект остаётся, но не вызывает затрат. Вернуться к пройденной проверке можно по шкале сверху.','Compare three versions of the same story. One scenario applies to all checks. With no repairs, flaws remain but cause no expense. Use the top bar to revisit a check.'),
 t('За каждый узел считаем доплату при сборке, доступ к нему при ремонте, исправление и восстановление отделки. Каждый ремонт отдельный. Самая дешёвая стратегия оставляет все четыре дефекта. При исправлении сразу выбираем самый доступный рабочий вариант и базовую отделку.','Each total covers extra work during the build, later access, correction and refinishing. Repairs are separate. The cheapest strategy leaves all four flaws. The immediate solution chooses the lowest-cost effective repair and standard cladding.'),
 t('Годы, замеры и суммы придуманы для игры. Они не отражают цены мастерской «Новицкий», нормативы, прогноз ущерба или стоимость вашего дома. Без инфляции, планового ухода и коммунальных платежей. Мы не прибавляем эти расходы к вашей смете.','The years, readings and amounts are fictional. They do not represent quotes, standards or predictions. Inflation, routine upkeep and utilities are excluded. None of these costs are added to your home estimate.'),
 base(),t('При перезагрузке игра начнётся заново.','Reloading resets your game.')
 ];
 notes.filter(Boolean).forEach(s=>by('about10').append(make('p','',s)));
 by('about10').append(link(t('Как устроена стена','Inside our wall'),'./#xray','minor10'));
 by('manual').showModal();
}
by('help').onclick=by('helpCosts').onclick=manual;
by('dismiss').onclick=()=>by('manual').close();
by('again').onclick=()=>{by('reset10').returnValue='';by('reset10').showModal()};
by('reset10').onclose=()=>{if(by('reset10').returnValue==='reset')reset()};
render();
})();
