const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..', 'public');

function inventory(dir) {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(item => {
    const file = path.join(dir, item.name);
    return item.isDirectory() ? inventory(file) : [path.relative(root, file).split(path.sep).join('/')];
  });
}

const files = new Set(inventory(root));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const pages = [...files].filter(f => f.endsWith('.html'));
const projects = JSON.parse(read('assets/data/projects.json'));
const services = ['terrasy','krylco','avtonaves','fasad','pristroyka'];

test('полный комплект русских и английских страниц, каталога и стен', () => {
  const sections = ['index','404','about','contacts','projects','process','technology','postroy-dom',
    'game','years','years-life','passport','account',...services,'ceny','merch','cart','zakaz','privacy','soglasie','oferta', ...projects.map(p => 'proekt-' + p.id)];
  for (const language of ['ru','en']) {
    const prefix = language === 'en' ? 'en/' : '';
    for (const slug of sections) {
      const file = prefix + slug + '.html';
      assert(files.has(file), file);
      assert(read(file).includes(`<html lang="${language}">`), file);
    }
    const home = read(prefix + 'index.html');
    for(const id of ['my-home','game6call','ideas6','renovate','extensions','season','scope5','region5'])assert(home.includes('id="'+id+'"'));
    assert(home.includes('id="studio"') && home.includes('id="xray"'), 'конфигуратор ' + language);
    assert(home.includes('href="projects.html"'), 'каталог ' + language);
    assert(home.includes('action="/api/leads"'), 'обращение ' + language);
    assert(home.includes('id="layerList"'), 'стена ' + language);
    assert(home.includes('id="brief"') && home.includes('brief.js') && home.includes('wall-motion.js'));
  }
  for (const id of ['ulyanovsk','ulyanovskaya-oblast','moskva']) assert(files.has('karkasnye-doma-' + id + '.html'));
  assert(!files.has('admin.html'));
  for (const asset of ['1','2','3','4','5','6','7','8','9','contact1','contact2','contact3','contact4','contact5','contact6','contact7','contact8','contact9','shadow','housewrap','airguard','graphite','timber','room','night','woodnight','hero','detail']) {
    const file = 'media/' + asset + '.webp';
    assert(files.has(file), file);
  }
  assert(files.has('media/workshop14.mp4'));
  assert.equal(projects.length, 14);
});

function serviceLinks(html, file) {
  const result = [];
  for (const [tag, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>/gi)) {
    const url = new URL(href,'https://site.invalid/'+file);
    if (!services.some(name=>url.pathname.endsWith('/'+name+'.html'))) continue;
    assert.equal(url.origin,'https://site.invalid',file);
    result.push({path:url.pathname.slice(1), active:tag.includes('aria-current="page"'),
      scope:Number(tag.match(/\bdata-service6="(\d+)"/)?.[1])});
  }
  return result;
}

test('в меню и навигации по услугам доступны все пять страниц на текущем языке', () => {
  for (const file of pages) {
    const html = read(file);
    const prefix = file.startsWith('en/') ? 'en/' : '';
    const expected = services.map(name=>prefix+name+'.html');
    function checkMenu(items) {
      assert.deepEqual(items.map(link=>link.path).sort(), [...expected].sort(), file);
      assert.deepEqual(items.filter(link=>link.active).map(link=>link.path),
        expected.includes(file) ? [file] : [], file);
    }
    if (html.includes('class="menu9"')) {
      const sections = [...html.matchAll(/<div class="menu9">[\s\S]*?<\/div>/g)];
      checkMenu(sections.flatMap(([section])=>serviceLinks(section,file)));
    }
    if (expected.includes(file)) {
      checkMenu(serviceLinks(html.match(/<div class="svcnav"[^>]*>[\s\S]*?<\/div>/)?.[0]||'',file));
    }
    if (file === prefix+'index.html') {
      assert.ok(html.includes('class="menu9"'),file);
      const choices = serviceLinks(html,file).filter(link=>Number.isFinite(link.scope));
      for (const item of choices) assert.equal(item.path,expected[item.scope-1],file);
      assert.deepEqual(new Set(choices.map(link=>link.path)),new Set(expected),file);
    }
  }
});

test('все пять услуг доступны с главной на обоих языках, с вариантами, фото, заявкой и календарём', () => {
  const sitemap = new Set([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
  function links(file) {
    return new Set([...read(file).matchAll(/<a\b[^>]*\shref="([^"]+)"/gi)]
      .map(m=>new URL(m[1],'https://site.invalid/'+file).pathname));
  }
  for (const prefix of ['', 'en/']) {
    const homeLinks = links(prefix+'index.html');
    for (const [index, name] of services.entries()) {
      const file = prefix+name+'.html';
      const service = read(file);
      assert(sitemap.has('/'+file), file+' в карте сайта');
      assert(homeLinks.has('/'+file), file+' с главной');
      assert(links(file).has((prefix ? '/' : '/en/')+name+'.html'), file+' на другом языке');
      includesInOrder(service, ['/assets/js/calc.js','/home6.js','/nav6.js','/workshop/main.js'],file);
      const calendar = service.match(/<[^>]+\bid="season"[^>]*>/)?.[0];
      assert.ok(calendar?.includes('data-service="'+index+'"'),file);
      for (const id of ['variants','season','request-photo']) {
        assert.equal(service.split('id="'+id+'"').length, 2, file+'#'+id);
      }
      const ideas = [...service.matchAll(/\bdata-idea="(\d+)"/g)].map(m=>Number(m[1]));
      assert.deepEqual(ideas,name === 'pristroyka' ? [0,1,2,3] : [0,1,2],file);
      assert.match(service,/action="\/api\/leads"/,file);
      assert.match(service,/<input\b[^>]*type="file"[^>]*name="files"/,file);
      if (name==='fasad') assert(service.includes('id="localFinish"') && service.includes('id="encloseDraft"'));
    }
  }
});

test('открытие страницы услуги переносит её номер из календаря в план, в том числе при возврате назад', () => {
  const nav = new vm.Script(read('nav6.js'),{filename:'nav6.js'});
  for (const prefix of ['', 'en/']) {
    for (const [index,name] of services.entries()) {
      const file = prefix+name+'.html';
      const html = read(file);
      const state = {scope:0,month:'2027-08'};
      const events = {};
      const nodes = {
        '.v6nav':html.includes('class="v6nav"') && {children:[]},
        '.workfront':html.includes('class="workfront"') && {},
        '#season':{dataset:{service:html.match(/data-service="(\d+)"/)?.[1]}}
      };
      const context = {
        location:{hash:''}, addEventListener:(type,fn)=>{events[type]=fn},
        KBHome:{get:()=>state,update:patch=>Object.assign(state,patch)},
        document:{documentElement:{lang:prefix?'en':'ru'},body:{dataset:{page:name}},
          querySelector:key=>nodes[key],addEventListener(){}}
      };
      context.window = context;
      nav.runInNewContext(context);
      assert.deepEqual(state,{scope:index+1,month:'2027-08'},file);
      state.scope=0;
      events.pageshow();
      assert.equal(state.scope,index+1,file);
    }
  }
});

test('обе версии содержат план, смету, избранное, игру и историю дома', () => {
  for (const prefix of ['', 'en/']) {
    const page = name => read(prefix + name + '.html');
    for (const name of ['index','ceny','game','passport','account','projects']) {
      const html = page(name);
      const scripts = [...html.matchAll(/<script[^>]* src="([^"]+)"/g)].map(m => m[1]);
      assert.equal(scripts.filter(s => s === '/home6.js').length, 1, prefix + name);
      const calculator = scripts.indexOf('/assets/js/calc.js');
      assert.ok(calculator >= 0 && calculator < scripts.indexOf('/home6.js'), prefix + name);
    }
    const home = page('index');
    assert.match(home, /src="\/board6\.js"/);
    assert.match(home, /href="game\.html"/);
    assert.match(home, /href="passport\.html"/);
    assert.match(home, /poster="\/media\/stage14-0\.webp"/);
    const estimate = page('ceny');
    assert.match(estimate, /name="limit"/);
    assert.match(estimate, /data-g="delta"/);
    assert.match(estimate, /data-game-lead/);
    assert.match(estimate, /href="\.\/#my-home"/);
    assert.doesNotMatch(estimate, /data-g="(?:xp|level|stats)"|data-tier=/);
    assert.match(estimate, /<th scope="row">(?:Фундамент|Foundation)<\/th><td colspan="3">(?:Отдельной строкой|Priced separately)/);
    for (const item of ['projects', ...projects.map(p => 'proekt-' + p.id)]) {
      assert.match(page(item), /src="\/favorites6\.js"/, prefix + item);
    }
    const game = page('game');
    assert.match(game, /src="\/layout6\.js"[\s\S]*src="\/play6\.js"/);
    assert.match(game, /id="deck"[^>]*tabindex="0"/);
    for (const id of ['keep','short','long','turn','hint','undo','reset']) {
      assert.ok(game.includes('id="' + id + '"'), id);
    }
    const book = page('passport');
    assert.match(book, /src="\/passport6\.js"/);
    assert.match(book, /name="robots" content="noindex/);
    assert.doesNotMatch(book, /action="\/api|data-open-lead/);
    assert.match(book, /href="account\.html"/);
    assert.match(book, /KARBON ID/);
    assert.match(book, prefix ? /<h1>Home history<\/h1>/ : /<h1>История дома<\/h1>/);
    for (const id of ['houseCode','localImport','confirmImport']) assert.ok(book.includes('id="' + id + '"'));
    const history = read('passport6.js');
    assert.match(history, /indexedDB\.open\(/);
    assert.match(history, /\/api\/account\?lang=/);
    assert.match(history, /\/api\/account\/journal/);
    assert.match(history, /credentials:\s*'same-origin'/);
    assert.match(history, /cache:\s*'no-store'/);
    assert.match(history, /method:\s*'POST'/);
    assert.match(history, /\brevision\b/);
    assert.doesNotMatch(history, /XMLHttpRequest|sendBeacon|https?:\/\//);
    const account = page('account');
    assert.match(account, /KARBON ID/);
    includesInOrder(account, ['/assets/js/calc.js','/home6.js','/account8.js'], prefix + 'account.html');
    for (const id of ['serial','name','copy','signins','store','take','edit','exit']) {
      assert.ok(account.includes('id="' + id + '"'), prefix+'account.html#'+id);
    }
    assert.match(account, /href="passport\.html"/);
    assert.match(account, /href="privacy\.html#account"/);
    assert.match(page('privacy'), /id="account"/);
    assert.match(account, /name="robots" content="noindex/);
    assert.match(home, /href="(?:\.?\/)?(?:en\/)?account\.html"/);
    for (const secured of [account,book]) {
      assert.doesNotMatch(secured, /<script\b(?![^>]*\bsrc=)|\son(?:click|change|load)=|https?:\/\/mc\.yandex\.ru/i);
    }
    for (const id of ['upload','export','restore','print','erase']) assert.ok(book.includes('id="' + id + '"'));
    assert.doesNotMatch(read('sitemap.xml'), /passport\.html/);
  }
});

test('календарь доступности, фото и отсутствие рабочих документов в публикации', () => {
  for(const file of ['after.webp','before.webp','carport.webp','entry.webp','terrace.webp','main.css','photo.css','main.js','photo.js','availability.json'])assert(files.has('workshop/'+file));
  for (const file of files) {
    assert.doesNotMatch(file, /(?:screen-check|kb[56]-|KarbonBody-(?:Plan|Passport|Orders)|\.env|\.jsonl$|(?:^|\/)(?:uploads|node_modules)\/)/i);
  }
  const d=JSON.parse(read('workshop/availability.json'));
  assert.deepEqual(Object.keys(d).sort(),['busy','end','start','updated']);
  const day=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&new Date(v).toISOString().slice(0,10)===v;
  assert(day(d.start)&&day(d.end)&&day(d.updated)&&d.end>=d.start);
  assert(Array.isArray(d.busy)&&d.busy.every(t=>Array.isArray(t)&&t.length===2&&t.every(day)&&t[0]<=t[1]));
});

test('внутренние ссылки и ресурсы HTML и CSS доступны в комплекте', () => {
  const missing = new Set();
  function check(file, link) {
    if (!link || link.startsWith('#') || /^(?:[a-z]+:|\/\/)/i.test(link)) return;
    const target = new URL(link, 'https://site.invalid/' + file);
    const resource = decodeURIComponent(target.pathname.slice(1));
    const key = resource === '' || resource.endsWith('/') ? resource + 'index.html' : resource;
    if (!files.has(key) && !files.has(key + '.html')) missing.add(file + ' → ' + link);
  }
  for (const file of pages) {
    const html = read(file);
    for (const match of html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) check(file, match[1]);
    for (const match of html.matchAll(/\ssrcset="([^"]+)"/g)) {
      for (const image of match[1].split(',')) check(file, image.trim().split(/\s+/)[0]);
    }
  }
  for (const file of files) if (file.endsWith('.css')) {
    for (const match of read(file).matchAll(/url\(\s*['"]?([^'")\s]+)/g)) check(file, match[1]);
  }
  assert.deepStrictEqual([...missing], []);
});

test('сценарии браузера синтаксически корректны', () => {
  for (const file of files) if (file.endsWith('.js')) new vm.Script(read(file), { filename: file });
});

function includesInOrder(html, expected, page){
  const scripts = [...html.matchAll(/<script\b[^>]*\ssrc=["']([^"']+)["']/gi)]
    .map(m => new URL(m[1], 'https://site.invalid/' + page).pathname);
  let previous = -1;
  for (const source of expected) {
    assert.equal(scripts.filter(name => name === source).length, 1, page + ' → ' + source);
    assert.ok(scripts.indexOf(source) > previous, page + ' → порядок загрузки ' + source);
    previous = scripts.indexOf(source);
  }
}

test('принципы, стоимость владения и уход за домом доступны в обоих языках', () => {
  for (const prefix of ['', 'en/']) {
    const file = prefix + 'index.html';
    const html = read(file);
    for (const id of ['ownership', 'care', 'capital', 'principles', 'years7teaser']) {
      assert.equal(html.split('id="' + id + '"').length, 2, file + '#' + id);
    }
    includesInOrder(html, ['/assets/js/calc.js', '/home6.js', '/board6.js', '/ownership7.js'], file);
    for (const name of ['ownership7.css', 'capital7.css', 'capital7.js']) {
      assert.ok(html.includes('/' + name), file + ' → ' + name);
    }
    const leadSection = html.slice(html.indexOf('id="care"')).split('</section>')[0];
    assert.match(leadSection, /\bdata-open-lead\b/, file + ' → запрос на обслуживание');
  }
});

test('обе версии игры про 20 лет получают текущий план и доступны с главной', () => {
  for (const prefix of ['', 'en/']) {
    const file = prefix + 'years.html';
    const html = read(file);
    const lang = prefix ? 'en' : 'ru';
    assert.ok(html.includes('<html lang="' + lang + '"'), file);
    includesInOrder(html, ['/assets/js/calc.js','/home6.js','/years7.js'], file);
    assert.match(html, /href="\/years7\.css"/);
    const links = [...read(prefix + 'index.html').matchAll(/<a\b[^>]*\shref="([^"]+)"/gi)]
      .map(m => new URL(m[1], 'https://site.invalid/' + prefix).pathname);
    assert.ok(links.includes('/' + file), file);
  }
  const game = read('years7.js');
  assert.match(game, /\bKBHome\b/);
  assert.match(game, /\bLadnyCalc\b/);
});

test('игра о качестве и прежний сценарий доступны на обоих языках', () => {
  for (const asset of ['quality10.js','quality10.css']) {
    assert.ok(files.has(asset),asset);
    assert.ok(read(asset).trim().length, asset + ' пуст');
  }
  for (const prefix of ['', 'en/']) {
    const entry = prefix + 'years.html', life = prefix + 'years-life.html';
    const primary = read(entry), existing = read(life);
    includesInOrder(primary, ['/quality10.js'],entry);
    assert.match(primary, /href="\/quality10\.css"/);
    includesInOrder(existing, ['/assets/js/calc.js','/home6.js','/years7.js'],life);
    assert.match(existing, /href="\/years7\.css"/);
    for (const id of ['options','result','jumps','limit','collect','sceneTitle']) {
      assert.ok(existing.includes('id="' + id + '"'), life + '#' + id);
    }
  }
});

test('в истории дома можно предварительно просмотреть и напечатать сводку, служебные страницы не перечислены в карте', () => {
  for (const prefix of ['', 'en/']) {
    const file = prefix + 'passport.html';
    const html = read(file);
    for (const id of ['handover', 'checklist', 'summaryShow', 'handoverView', 'summaryPrint', 'summaryReturn']) {
      assert.ok(html.includes('id="' + id + '"'), file + '#' + id);
    }
  }
  assert.doesNotMatch(read('sitemap.xml'), /\b(?:admin|passport|account)\.html\b/i);
});

test('Главная, отправка писем и настройки гостевого режима', () => {
  assert.match(read('index.html'),/Ценность дома<br>\s*<span>— внутри\./);
  assert.match(read('en/index.html'),/A home’s value<br>\s*<span>is in the details\./);
  for (const prefix of ['','en/']) {
    const home = read(prefix+'index.html');
    assert.match(home,/novitskiy-(logo|wordmark)-dark.svg/);
    assert.ok(home.indexOf('id="craft14"')>0 && home.indexOf('id="craft14"') < home.indexOf('id="quote12"'));
    assert.equal((home.match(/role="tab" id="craftTab/g)||[]).length,4);
    for(const n of [1,2,3,4]) {
      assert.ok(home.includes('aria-controls="craftItem'+n+'"'));
      assert.ok(home.includes('id="craftItem'+n+'"'));
      assert.ok(files.has('media/stage14-'+(n-1)+'.webp'));
    }
    assert.ok(read(prefix+'cart.html').includes('i@nowitsky.ru'));
  }
  assert.match(read('assets/js/main.js'), /mailto:/);
  assert.doesNotMatch(read('assets/js/main.js'),/PAYMENTS_ADMIN_TOKEN|TBANK_PASSWORD/);
});
