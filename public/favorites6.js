(() => {
  'use strict';
  const key = 'kb6likes';
  const t = (ru,en) => document.documentElement.lang === 'en' ? en : ru;
  const idFor = a => a.pathname.match(/\/proekt-([a-z0-9-]+)\.html$/i)?.[1];
  const grid = document.querySelector('[data-filterable]');
  const detail = document.querySelector('.project-cover .project-actions');
  const book = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12a1 1 0 0 1 1 1v16l-7-4.6L5 20.5v-16a1 1 0 0 1 1-1Z"/></svg>';
  const node = (tag, cls, label) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (tag === 'button') el.type = 'button';
    if (label) el.textContent = label;
    return el;
  };
  const list = new Map();
  const bar = node('div','fav6-bar');
  const info = node('p','fav6-note');
  info.setAttribute('role','status');
  const saved = node('div','project-grid fav6-saved');
  const switcher = node('button','fav6-control');
  const all = node('button','fav6-control',t('Вся библиотека','All ideas'));
  let only = location.hash === '#favorites';
  let temporary = false;

  function read() {
    try {
      const raw = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(raw)) return new Set(raw.filter(s => typeof s === 'string' && /^[a-z0-9-]{1,80}$/.test(s)));
    } catch {}
    return new Set();
  }
  let likes = read();

  function paint(b) {
    const on = likes.has(b.dataset.ideaId);
    const action = on ? t('Убрать из избранного','Remove from favourites') : t('Сохранить идею','Save idea');
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', action + ' · ' + b.dataset.ideaName);
    b.title = action;
    const label = b.querySelector('span');
    if (label) label.textContent = on ? t('В избранном','Saved') : t('Сохранить идею','Save idea');
  }

  function button(id,name,large = false) {
    const b = node('button',large ? 'fav6-toggle fav6-full' : 'fav6-toggle fav6-pin');
    b.dataset.ideaId = id;
    b.dataset.ideaName = name;
    b.innerHTML = book;
    if (large) b.append(node('span',''));
    b.onclick = () => {
      const wasSaved = likes.has(id);
      if (wasSaved) likes.delete(id); else likes.add(id);
      try {
        localStorage.setItem(key,JSON.stringify([...likes]));
        temporary = false;
      } catch { temporary = true; }
      const pos = only ? Array.from(saved.querySelectorAll('.fav6-pin')).indexOf(b) : -1;
      refresh();
      if (pos >= 0) {
        const remaining = saved.querySelectorAll('.fav6-pin');
        (remaining[pos] || remaining[pos-1] || all).focus({preventScroll:true});
      }
      window.dispatchEvent(new Event('kb:favorites'));
    };
    paint(b);
    return b;
  }

  function decorate(container) {
    for (const link of container.querySelectorAll(':scope > a.card')) {
      const id = idFor(link);
      if (!id) continue;
      const frame = node('div','fav6-frame');
      const name = link.querySelector('.card-meta b')?.textContent || id;
      link.before(frame);
      frame.append(link,button(id,name));
    }
  }

  function refresh() {
    document.querySelectorAll('.fav6-toggle').forEach(paint);
    const label = t('Избранное','Favourites') + ' · ' + likes.size;
    switcher.textContent = label;
    info.textContent = temporary
      ? t('Браузер не разрешил сохранение. Выбор доступен до закрытия страницы.','Storage is blocked. Changes last until you leave this page.')
      : t('Подборка хранится в этом браузере.','Favourites are stored in this browser.');
    if (!grid) {
      const link = bar.querySelector('a');
      if (link) link.textContent = label;
      return;
    }
    all.setAttribute('aria-pressed',String(!only));
    switcher.setAttribute('aria-pressed',String(only));
    for (const el of [grid,document.querySelector('[data-filters]'),document.querySelector('.grid-intro')]) {
      if (el) el.classList.toggle('fav6-hidden',only);
    }
    saved.classList.toggle('fav6-hidden',!only);
    saved.replaceChildren();
    if (!only) return;
    const entries = [...likes].reverse().filter(id => list.has(id));
    if (!entries.length) {
      saved.append(node('p','fav6-empty',t('Пока здесь пусто. Откройте всю библиотеку и нажмите на закладку у понравившейся идеи.','Nothing saved yet. Select All ideas and use the bookmark on a home you like.')));
    } else {
      for (const id of entries) saved.append(list.get(id).cloneNode(true));
      decorate(saved);
      if (!temporary) info.textContent = t('Подборка хранится в этом браузере. На карточках — визуализации. Цены на дома указаны за тёплый контур на винтовых сваях.','Saved in this browser. Images are architectural renderings. House prices cover a weather-tight shell on screw piles.');
    }
  }

  if (grid) {
    // Keep a copy of the complete public list before area or type filters run.
    for (const link of grid.querySelectorAll('a.card')) {
      const id = idFor(link);
      if (id) list.set(id,link.cloneNode(true));
    }
    bar.id = 'favorites';
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label', t('Подборки идей','Idea collections'));
    bar.append(all,switcher);
    const form = document.querySelector('[data-filters]');
    (form || grid).before(bar,info,saved);
    function setView(next) {
      only = next;
      const url = new URL(location.href);
      url.hash = only ? 'favorites' : '';
      try { history.replaceState(history.state,'',url); } catch {}
      refresh();
    }
    switcher.onclick = () => setView(true);
    all.onclick = () => setView(false);
    addEventListener('hashchange', () => {only = location.hash === '#favorites';refresh()});
    // The catalogue filter normalises its URL during setup. Restore the named view afterwards.
    const ready = () => {
      decorate(grid);
      if (only && !location.hash) setView(true);
    };
    const observer = new MutationObserver(ready);
    observer.observe(grid,{childList:true});
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',ready,{once:true});
    else ready();
  } else if (detail && idFor(location)) {
    const link = node('a','fav6-link');
    link.href = 'projects.html#favorites';
    bar.append(button(idFor(location),document.querySelector('.project-cover h1').textContent,true),link);
    detail.after(bar,info);
    document.querySelectorAll('.project-grid').forEach(decorate);
  } else return;

  function reread() { if (!temporary) {likes = read();refresh();} }
  window.addEventListener('storage',e => {if (!e.key || e.key === key) reread();});
  window.addEventListener('pageshow', e => {if (e.persisted) reread();});
  refresh();
})();
