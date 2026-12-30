(() => {
  const filters = document.querySelectorAll('[data-seats]');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    const seats = Number(button.dataset.seats);
    document.querySelectorAll('[data-capacity]').forEach(card => {
      card.hidden = Boolean(seats && Number(card.dataset.capacity) !== seats);
    });
  }));

  const panel = document.querySelector('.travel-nav, aside.sidebar');
  if (!panel) return;
  const mobile = matchMedia('(max-width: 900px)');
  const body = document.body;
  const bar = document.querySelector('.travel-bar, .customer > .header, .office .topbar');
  const toggle = document.createElement('button');
  panel.id = panel.id || 'travelNav';
  toggle.className = 'panel-toggle';
  toggle.setAttribute('aria-controls', panel.id);
  toggle.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 4v16"/></svg>';
  bar.prepend(toggle);
  const shade = document.createElement('div');
  shade.className = 'drawer-shade';
  body.append(shade);
  const close = document.createElement('button');
  close.className = 'drawer-close';
  close.setAttribute('aria-label','Close menu');
  close.textContent = '×';
  panel.prepend(close);
  panel.querySelectorAll('.nav-item').forEach(link => {
    link.title = link.textContent.trim();
    link.setAttribute('aria-label',link.title);
  });

  let compact = false;
  try { compact = localStorage.getItem('bt.compact') === '1'; } catch {}
  function display(open = false) {
    const drawer = mobile.matches && open;
    const expanded = mobile.matches ? drawer : !compact;
    body.classList.toggle('compact', !mobile.matches && compact);
    body.classList.toggle('drawer', drawer);
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.title = expanded ? 'Collapse menu' : 'Open menu';
    toggle.setAttribute('aria-label', toggle.title);
    panel.inert = mobile.matches && !drawer;
    for (const child of body.children) {
      if (child !== shade && child !== panel && !child.matches('script,style')) child.inert = drawer;
    }
    if (drawer) close.focus();
  }
  function dismiss() {
    if (!body.classList.contains('drawer')) return;
    display();
    toggle.focus({preventScroll:true});
  }
  toggle.onclick = () => {
    if (!mobile.matches) {
      compact = !compact;
      try { localStorage.setItem('bt.compact', compact ? '1' : '0'); } catch {}
    }
    display(true);
  };
  close.onclick = shade.onclick = dismiss;
  panel.addEventListener('click', e => { if (e.target.closest('a, .nav-item')) dismiss(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') dismiss(); });
  mobile.addEventListener('change', () => display());
  display();

  const links = [...panel.querySelectorAll('nav a')];
  function highlight() {
    let current = location.pathname;
    if (current === '/') {
      for (const section of document.querySelectorAll('main section[id]')) {
        if (section.getBoundingClientRect().top <= 130) current = '/#' + section.id;
      }
    }
    links.forEach(link => {
      if (link.getAttribute('href') === current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  if (links.length) {
    highlight();
    addEventListener('scroll',highlight,{passive:true});
  }
})();
