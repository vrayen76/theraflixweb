(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LANGS = window.RAFLIX_LANGS;
  const DICT = window.RAFLIX_I18N;
  const APK_REPO = 'https://github.com/vrayen76/raflix-apk';
  const MANIFEST = 'https://raw.githubusercontent.com/vrayen76/raflix-apk/main/version.json';

  const SHOTS = ['home', 'search', 'live-tv', 'insights', 'notifications', 'downloads', 'profiles', 'settings', 'title-details', 'player'].map(n => `assets/img/${n}.webp`);
  const TOUR_N = 8;
  const REL_ICONS = {
    '11.4.0': ['clapperboard', 'film', 'radio-tower', 'fast-forward'],
    '11.3.0': ['send', 'circle-check-big', 'radio-tower', 'sliders-horizontal', 'picture-in-picture', 'hard-drive-download', 'message-square'],
    '11.2.0': ['share-2', 'clapperboard', 'sparkles', 'search', 'globe', 'heart', 'hard-drive-download', 'bell', 'layout-dashboard'],
    '11.0.0': ['map', 'lock', 'clapperboard', 'gem', 'bot', 'wrench', 'circle-check-big']
  };
  const RELEASES = [
    { v: '11.4.0', date: '2026-12-17' },
    { v: '11.3.0', date: '2026-12-17' },
    { v: '11.2.0', date: '2026-12-17' },
    { v: '11.0.0', date: '2026-12-17' },
    { v: '10.9.7', date: '2026-12-16' },
    { v: '10.9.6', date: '2026-12-16' },
    { v: '10.9.5', date: '2026-12-14' },
    { v: '10.9.4', date: null }
  ];

  const state = {
    lang: 'en',
    version: '11.0.0',
    url: APK_REPO + '/releases/download/v11.0.0/Raflix-v11.0.0.apk',
    sha: $('#sha').textContent.trim(),
    liveNotes: null
  };

  /* ---------- i18n ---------- */
  // English for data-t elements comes from the page itself.
  $$('[data-t]').forEach(el => { DICT.en[el.dataset.t] = el.innerHTML; });
  const t = (k) => (DICT[state.lang] && DICT[state.lang][k] !== undefined ? DICT[state.lang][k] : DICT.en[k]);
  const fmtDate = (d) => d ? new Intl.DateTimeFormat(state.lang === 'ar' ? 'ar' : state.lang, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(d + 'T12:00:00Z')) : '';
  const icons = () => window.lucide && lucide.createIcons();
  const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const fontLinks = { ar: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;600;700;800&display=swap', hi: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap' };
  const loadFont = (code) => {
    if (!fontLinks[code] || document.getElementById('font-' + code)) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = fontLinks[code]; l.id = 'font-' + code; document.head.appendChild(l);
  };

  function applyLang(code, animate) {
    const meta = LANGS.find(l => l.code === code) || LANGS[0];
    const run = () => {
      state.lang = meta.code;
      document.documentElement.lang = meta.code;
      document.documentElement.dir = meta.rtl ? 'rtl' : 'ltr';
      loadFont(meta.code);
      $$('[data-t]').forEach(el => { const v = t(el.dataset.t); if (v !== undefined) el.innerHTML = v; });
      $('#langCode').textContent = meta.code.toUpperCase();
      $$('#langMenu button').forEach(b => b.classList.toggle('on', b.dataset.code === meta.code));
      renderTourText(ti);
      renderRelease();
      if (lb.classList.contains('open')) showLb();
      icons();
      requestAnimationFrame(() => { placeSeg(); spyUpdate(); });
      try { localStorage.setItem('raflix_lang', meta.code); } catch (e) {}
      const u = new URL(location.href);
      if (meta.code === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', meta.code);
      history.replaceState(null, '', u);
    };
    if (animate && !reduce) {
      document.body.classList.add('lang-swap');
      setTimeout(() => { run(); requestAnimationFrame(() => document.body.classList.remove('lang-swap')); }, 180);
    } else run();
  }

  // language menu
  const langWrap = $('#lang'), langBtn = $('#langBtn'), langMenu = $('#langMenu');
  langMenu.innerHTML = LANGS.map(l => `<button role="menuitemradio" data-code="${l.code}" lang="${l.code}"><span>${l.name}</span><small>${l.code.toUpperCase()}</small></button>`).join('');
  const closeLang = () => { langWrap.classList.remove('open'); langBtn.setAttribute('aria-expanded', 'false'); };
  langBtn.addEventListener('click', (e) => { e.stopPropagation(); const o = !langWrap.classList.contains('open'); langWrap.classList.toggle('open', o); langBtn.setAttribute('aria-expanded', o); if (o) LANGS.forEach(l => loadFont(l.code)); });
  langMenu.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; closeLang(); if (b.dataset.code !== state.lang) applyLang(b.dataset.code, true); });
  document.addEventListener('click', (e) => { if (!langWrap.contains(e.target)) closeLang(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLang(); });

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* ---------- header, dock, scroll spy ---------- */
  const topbar = $('#topbar'), dock = $('#dock');
  const navLinks = $$('#nav a'), navInd = $('#nav .ind');
  const dockLinks = $$('#dock a'), dockInd = $('#dock .ind');
  const dockMap = { top: 0, tour: 1, player: 1, features: 2, tv: 2, privacy: 2, release: 3, install: 4 };
  let current = 'top';
  function spyUpdate() {
    const a = navLinks.find(l => l.getAttribute('href') === '#' + current);
    navLinks.forEach(l => l.classList.toggle('on', l === a));
    if (a) { navInd.style.opacity = 1; navInd.style.left = a.offsetLeft + 'px'; navInd.style.width = a.offsetWidth + 'px'; } else navInd.style.opacity = 0;
    const di = dockMap[current] ?? 0, d = dockLinks[di];
    dockLinks.forEach((l, k) => l.classList.toggle('on', k === di));
    dockInd.style.transform = `translateX(${d.offsetLeft - 6}px)`;
  }
  const spy = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) current = e.target.dataset.spy; }); spyUpdate(); }, { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-spy]').forEach(s => spy.observe(s));

  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { topbar.classList.toggle('flat', scrollY < 24); dock.classList.toggle('show', scrollY > 300); ticking = false; });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- hero tilt ---------- */
  const stage = $('#stage');
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    let tx = -8, ty = 4, cx = -8, cy = 4, raf;
    const loop = () => {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      stage.style.setProperty('--ry', cx.toFixed(2) + 'deg'); stage.style.setProperty('--rx', cy.toFixed(2) + 'deg');
      raf = (Math.abs(tx - cx) > .02 || Math.abs(ty - cy) > .02) ? requestAnimationFrame(loop) : null;
    };
    stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); tx = -8 + ((e.clientX - r.left) / r.width - .5) * 16; ty = 4 - ((e.clientY - r.top) / r.height - .5) * 10; if (!raf) raf = requestAnimationFrame(loop); });
    stage.addEventListener('pointerleave', () => { tx = -8; ty = 4; if (!raf) raf = requestAnimationFrame(loop); });
    $$('.phone', stage).forEach(p => p.style.transition = 'none');
  }

  /* ---------- glass sheen ---------- */
  $$('.sheen').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }));

  /* ---------- screens tour ---------- */
  const segBtns = $$('#seg button'), seg = $('#seg'), tText = $('#tourText'), tImg = $('#tourImg'), dots = $$('#tourDots span');
  let ti = 0, auto;
  function renderTourText(i) {
    const items = t(`tour.${i}.l`) || [];
    tText.innerHTML = `<h3>${t(`tour.${i}.h`)}</h3><p>${t(`tour.${i}.p`)}</p><ul>${items.map(x => `<li><i data-lucide="check"></i><span>${x}</span></li>`).join('')}</ul>`;
    tImg.alt = (t('cap') || [])[i] || '';
    icons();
  }
  function placeSeg() {
    if (seg.scrollWidth <= seg.clientWidth + 2) return;
    const b = segBtns[ti];
    seg.scrollTo({ left: b.offsetLeft - (seg.clientWidth - b.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }
  function setTour(i, user) {
    if (i === ti && !user) return;
    ti = i;
    segBtns.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); });
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    placeSeg();
    tText.classList.add('out'); tImg.classList.add('out');
    const next = new Image(); next.src = SHOTS[i];
    setTimeout(() => { renderTourText(i); tImg.src = SHOTS[i]; tText.classList.remove('out'); tImg.classList.remove('out'); }, reduce ? 0 : 280);
    if (user) restartAuto();
  }
  const restartAuto = () => { clearInterval(auto); if (!reduce) auto = setInterval(() => setTour((ti + 1) % TOUR_N), 6500); };
  segBtns.forEach((b, k) => b.addEventListener('click', () => setTour(k, true)));
  addEventListener('resize', () => { placeSeg(); spyUpdate(); });
  document.fonts && document.fonts.ready.then(() => { placeSeg(); spyUpdate(); });
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? restartAuto() : clearInterval(auto)), { threshold: .3 }).observe($('#tour'));
  let sx = null; const tp = $('#tourPhone');
  tp.addEventListener('pointerdown', e => sx = e.clientX);
  tp.addEventListener('pointerup', e => {
    if (sx === null) return; let dx = e.clientX - sx; sx = null;
    if (document.documentElement.dir === 'rtl') dx = -dx;
    if (Math.abs(dx) > 40) { setTour((ti + (dx < 0 ? 1 : -1) + TOUR_N) % TOUR_N, true); tp.dataset.swiped = 1; }
  });
  tp.addEventListener('click', () => { if (tp.dataset.swiped) { delete tp.dataset.swiped; return; } openLb(ti); });
  SHOTS.forEach(s => { const i = new Image(); i.loading = 'lazy'; setTimeout(() => i.src = s, 1500); });

  /* ---------- hero video: only plays while visible, never with reduced motion ---------- */
  const vid = $('#heroVid');
  if (vid) {
    if (reduce) { vid.removeAttribute('autoplay'); vid.pause(); }
    else new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) vid.play().catch(() => {}); else vid.pause(); }), { threshold: .2 }).observe(vid);
  }

  /* ---------- app icon picker, TV focus loop ---------- */
  $$('#icons .app-ic').forEach(b => b.addEventListener('click', () => $$('#icons .app-ic').forEach(x => x.classList.toggle('on', x === b))));
  const avs = $$('#tvAvs .av'); let fi = 1;
  if (!reduce) setInterval(() => { avs[fi].classList.remove('f'); fi = (fi + 1) % avs.length; avs[fi].classList.add('f'); }, 1600);

  /* ---------- accordions (delegated, so rendered ones work too) ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.acc-item > button'); if (!b) return;
    const item = b.parentElement, open = !item.classList.contains('open');
    $$('.acc-item', item.parentElement).forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
    if (open) { item.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });

  /* ---------- release notes ---------- */
  function renderRelease() {
    const cur = state.version;
    const known = RELEASES.find(r => r.v === cur);
    const main = $('#relMain'), older = $('#relOlder');
    $('#relH2').textContent = t('rel.h2').replace('{v}', cur.replace(/\.0$/, ''));
    let items, summary, date = known ? known.date : null;
    if (known && t('r.' + cur + '.i')) {
      summary = t('r.' + cur);
      const list = t('r.' + cur + '.i');
      const ic = REL_ICONS[cur] || [];
      items = Array.isArray(list[0]) ? list.map((x, k) => `<li><span class="n"><i data-lucide="${ic[k] || 'sparkles'}"></i></span><div><b>${x[0]}</b><span>${x[1]}</span></div></li>`).join('')
        : list.map(x => `<li><span class="n"><i data-lucide="check"></i></span><div><span style="color:var(--ink-2)">${x}</span></div></li>`).join('');
    } else if (state.liveNotes) {
      // A release newer than this page knows about: show its notes straight from version.json.
      const lines = state.liveNotes.split('\n').map(s => s.replace(/^[-\s]*/, '').replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').trim()).filter(Boolean);
      summary = esc(lines.shift() || '');
      items = lines.map(x => { const [h, ...rest] = x.split(':'); return `<li><span class="n"><i data-lucide="sparkles"></i></span><div><b>${esc(h)}</b><span>${esc(rest.join(':').trim())}</span></div></li>`; }).join('');
    }
    main.innerHTML = `
      <div class="top"><span class="chip pill-glass"><span class="dot"></span>${t('rel.latest')}</span><span class="rel-date">${fmtDate(date)}</span></div>
      <div class="ver" dir="ltr">v${cur}</div>
      <p class="sub">${summary || ''}</p>
      <ol class="rel-items">${items || ''}</ol>`;
    const prev = RELEASES.filter(r => cmp(r.v, cur) < 0);
    older.innerHTML = prev.map(r => {
      const list = t('r.' + r.v + '.i') || [];
      const body = list.length > 1 ? `<ul>${list.map(x => `<li>${Array.isArray(x) ? `<b>${x[0]}</b>: ${x[1]}` : x}</li>`).join('')}</ul>` : (Array.isArray(list[0]) ? list[0].join(': ') : list[0] || '');
      return `<div class="acc-item glass"><button aria-expanded="false"><span><span dir="ltr">v${r.v}</span><small>${t('r.' + r.v) || ''}${r.date ? ' · ' + fmtDate(r.date) : ''}</small></span><span class="chev"><i data-lucide="chevron-down"></i></span></button><div class="acc-body"><div><div class="in">${body}</div></div></div></div>`;
    }).join('') + `<a class="pill pill-glass" style="justify-self:start" href="${APK_REPO}/releases" target="_blank" rel="noopener"><span>${t('rel.all')}</span><i data-lucide="arrow-up-right" class="flip"></i></a>`;
    icons();
  }

  function applyVersion() {
    $$('[data-ver]').forEach(el => { el.textContent = 'v' + state.version; el.setAttribute('dir', 'ltr'); });
    $$('[data-apk]').forEach(a => a.href = state.url);
    $('#sha').textContent = state.sha;
    renderRelease();
  }

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let li = 0, lastFocus;
  function showLb() { lbImg.src = SHOTS[li]; const c = (t('cap') || [])[li] || ''; lbImg.alt = c; lbCap.textContent = c; $('#lbCount').textContent = `${li + 1} / ${SHOTS.length}`; }
  function openLb(i) { li = i; showLb(); lastFocus = document.activeElement; lb.classList.add('open'); document.body.style.overflow = 'hidden'; $('#lbX').focus(); }
  const closeLb = () => { lb.classList.remove('open'); document.body.style.overflow = ''; lastFocus && lastFocus.focus(); };
  const stepLb = d => { li = (li + d + SHOTS.length) % SHOTS.length; showLb(); };
  $$('[data-lb]').forEach(el => el.addEventListener('click', () => openLb(+el.dataset.lb)));
  $('#lbX').onclick = closeLb; $('#lbP').onclick = () => stepLb(-1); $('#lbN').onclick = () => stepLb(1);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowRight') stepLb(1); else if (e.key === 'ArrowLeft') stepLb(-1);
  });

  /* ---------- toast + copy ---------- */
  const toast = (m) => { $('#toastT').textContent = m; const el = $('#toast'); el.classList.add('show'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('show'), 2200); };
  $('#copySha').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#sha').textContent.trim()); toast(t('toast.copied')); }
    catch (e) { const r = document.createRange(); r.selectNodeContents($('#sha')); getSelection().removeAllRanges(); getSelection().addRange(r); toast(t('toast.selected')); }
  });

  /* ---------- start ---------- */
  const pick = () => {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && LANGS.some(l => l.code === q)) return q;
    try { const s = localStorage.getItem('raflix_lang'); if (s && LANGS.some(l => l.code === s)) return s; } catch (e) {}
    const nav = (navigator.languages || [navigator.language || 'en']).map(x => x.slice(0, 2).toLowerCase());
    return nav.find(c => LANGS.some(l => l.code === c)) || 'en';
  };
  applyLang(pick(), false);
  applyVersion();
  window.addEventListener('load', () => { icons(); placeSeg(); spyUpdate(); });

  // Follow the real release: version, APK link and checksum come from the release repo's version.json.
  fetch(MANIFEST, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(v => {
      if (!v || !v.latest_version) return;
      state.version = v.latest_version;
      if (v.download_url && /^https:\/\//.test(v.download_url)) state.url = v.download_url;
      if (v.sha256) state.sha = v.sha256;
      state.liveNotes = v.changelog || null;
      applyVersion();
    }).catch(() => {});
})();
