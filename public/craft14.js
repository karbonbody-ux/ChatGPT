(() => {
  'use strict';
  const root = document.getElementById('craft14');
  if (!root) return;
  const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(button => document.getElementById(button.getAttribute('aria-controls')));
  function select(target) {
    tabs.forEach((button, i) => {
      const active = button === target;
      button.tabIndex = active ? 0 : -1;
      button.setAttribute('aria-selected', String(active));
      panels[i].hidden = !active;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const next = {ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1}[event.key];
      if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      select(target);
      target.focus({preventScroll: true});
    });
  });
})();
