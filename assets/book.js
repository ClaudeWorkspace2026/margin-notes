// Book engine: loads a chapter fragment, lays it out in CSS columns (one page per column;
// two columns on a desktop spread, one on a phone) and slides between spreads.
(async () => {
  await window.includesReady;
  const $ = s => document.querySelector(s);
  const flow = $('#flow'), viewport = $('#viewport');
  const prevBtn = $('#prev'), nextBtn = $('#next'), where = $('#where');
  const chapters = await (await fetch('chapters.json')).json();
  let ci = 0, spread = 0, spreads = 1, step = 0;

  // theme
  const root = document.documentElement;
  if (localStorage.getItem('mn-dark') === '1') root.classList.add('dark');
  $('#theme').onclick = () => localStorage.setItem('mn-dark', root.classList.toggle('dark') ? '1' : '0');

  const cache = {};
  async function html(ch) {
    if (ch.id === 'contents') {
      let part = '', out = '<p class="kicker">Margin Notes</p><h1>Contents</h1><div class="toc">';
      for (const c of chapters) {
        if (c.toc === false) continue;
        if (c.part !== part) { part = c.part; out += `<div class="part">${part}</div>`; }
        out += `<a href="#/${c.id}"><span>${c.title}</span><span class="pn">→</span></a>`;
      }
      return out + '</div>';
    }
    if (!cache[ch.id]) { const r = await fetch(ch.file); cache[ch.id] = r.ok ? await r.text() : '<p>Page missing.</p>'; }
    return cache[ch.id];
  }

  function layout(keepFrac) {
    const wide = window.innerWidth > 860;
    const cols = wide ? 2 : 1, gap = wide ? 80 : 0;
    const vw = viewport.clientWidth, pw = (vw - gap * (cols - 1)) / cols;
    flow.style.transition = 'none';
    flow.style.transform = 'none';
    flow.style.columnWidth = pw + 'px';
    flow.style.columnGap = gap + 'px';
    flow.style.width = vw + 'px';
    const colCount = Math.max(1, Math.round((flow.scrollWidth + gap) / (pw + gap)));
    step = cols * (pw + gap);
    spreads = Math.ceil(colCount / cols);
    if (keepFrac != null) spread = Math.min(spreads - 1, Math.round(keepFrac * spreads));
    show(false);
  }

  function show(animate = true) {
    spread = Math.max(0, Math.min(spreads - 1, spread));
    flow.style.transition = animate ? '' : 'none';
    flow.style.transform = `translateX(${-spread * step}px)`;
    prevBtn.disabled = ci === 0 && spread === 0;
    nextBtn.disabled = ci === chapters.length - 1 && spread === spreads - 1;
    where.textContent = `${chapters[ci].title} · ${spread + 1} of ${spreads}`;
    history.replaceState(null, '', `#/${chapters[ci].id}/${spread + 1}`);
  }

  async function open(id, at) {
    const i = chapters.findIndex(c => c.id === id);
    ci = i < 0 ? 0 : i;
    flow.innerHTML = await html(chapters[ci]);
    document.title = `${chapters[ci].title} · Margin Notes`;
    await document.fonts.ready;
    spread = 0;
    layout();
    spread = at === 'last' ? spreads - 1 : Math.max(0, (parseInt(at, 10) || 1) - 1);
    show(false);
  }

  function go(dir) {
    if (dir > 0) {
      if (spread < spreads - 1) { spread++; show(); }
      else if (ci < chapters.length - 1) open(chapters[ci + 1].id);
    } else {
      if (spread > 0) { spread--; show(); }
      else if (ci > 0) open(chapters[ci - 1].id, 'last');
    }
  }

  const route = () => {
    const [, id, n] = location.hash.split('/');
    open(id || 'contents', n);
  };
  prevBtn.onclick = () => go(-1);
  nextBtn.onclick = () => go(1);
  addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
  });
  let tx = null;
  viewport.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  viewport.addEventListener('touchend', e => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });
  viewport.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const r = viewport.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (x < 0.2) go(-1); else if (x > 0.8) go(1);
  });
  let t;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => layout(spread / spreads), 150); });
  addEventListener('hashchange', () => {
    const [, id, n] = location.hash.split('/');
    if (id === chapters[ci].id && n && +n - 1 !== spread) { spread = +n - 1; show(); } else if (id !== chapters[ci].id) route();
  });
  route();
})();
