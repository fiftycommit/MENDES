/* Mnémosyne — application : vues, introduction, salles, vitrines, frise, visites, mémoire, fragments. */
{
  const M = window.MUSEE, $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const root = document.documentElement, body = document.body;
  const byId = Object.fromEntries(M.exhibits.map(e => [e.id, e]));
  const wingOf = id => M.wings.find(w => w.id === id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('mnemo.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('mnemo.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const wingExhibits = id => M.exhibits.filter(e => e.wing === id).sort((a, b) => a.year - b.year);

  /* ---------- état ---------- */
  const prefersCalm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = {
    name: store.get('name', ''),
    ticket: store.get('tno', 1000 + Math.floor(Math.random() * 9000)),
    mem: store.get('mem', 100),
    frags: new Set(store.get('frags', [])),
    seen: new Set(store.get('seen', [])),
    opts: Object.assign({ calm: prefersCalm, contrast: false, spaced: false, freeze: false, flat: false, voice: false, size: 0 }, store.get('opts', {})),
    introSeen: store.get('introSeen', false),
    guest: store.get('guest', null)
  };
  store.set('tno', S.ticket);
  let view = null, salle = null, heroStage = null, exStage = null, exCleanup = null, current = null, tour = null, bg = null;

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 3800); }

  /* ---------- emblèmes génératifs (une image unique par œuvre) ---------- */
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h) || 1; }
  function emblem(e, W, H) {
    const R = window.Scenes.rng(hash(e.id)), w = wingOf(e.wing), c = w.color, cx = W / 2, cy = H / 2, k = Math.min(W, H);
    const gid = 'g' + e.id.replace(/[^a-z0-9]/gi, '') + W;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="' + gid + '" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="' + c + '" stop-opacity=".45"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>';
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#' + gid + ')"/>';
    if (e.kind === 'real') {
      const rings = 3 + Math.floor(R() * 3);
      for (let i = 0; i < rings; i++) { const r = k * (0.12 + i * 0.07); s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" fill="none" stroke="#ffd27a" stroke-opacity="' + (0.85 - i * 0.12).toFixed(2) + '" stroke-width="' + (i === 0 ? 2.5 : 1.2) + '"' + (i % 2 ? ' stroke-dasharray="' + (2 + R() * 6).toFixed(1) + ' ' + (3 + R() * 5).toFixed(1) + '"' : '') + '/>'; }
      const rays = 8 + Math.floor(R() * 16), r0 = k * (0.12 + rings * 0.07), r1 = r0 + k * 0.12;
      for (let i = 0; i < rays; i++) { const a = i / rays * Math.PI * 2, l = r0 + (r1 - r0) * (0.4 + R() * 0.6); s += '<line x1="' + (cx + Math.cos(a) * r0).toFixed(1) + '" y1="' + (cy + Math.sin(a) * r0).toFixed(1) + '" x2="' + (cx + Math.cos(a) * l).toFixed(1) + '" y2="' + (cy + Math.sin(a) * l).toFixed(1) + '" stroke="#ffd27a" stroke-opacity=".55" stroke-width="1.2"/>'; }
      const n = 3 + Math.floor(R() * 4); let pts = '';
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; pts += (cx + Math.cos(a) * k * 0.08).toFixed(1) + ',' + (cy + Math.sin(a) * k * 0.08).toFixed(1) + ' '; }
      s += '<polygon points="' + pts + '" fill="' + c + '" fill-opacity=".9"/>';
      const oa = R() * Math.PI * 2, orr = k * (0.12 + 0.07 * Math.floor(R() * rings));
      s += '<circle cx="' + (cx + Math.cos(oa) * orr).toFixed(1) + '" cy="' + (cy + Math.sin(oa) * orr).toFixed(1) + '" r="' + (k * 0.022).toFixed(1) + '" fill="#fff4d6"/>';
    } else {
      for (let i = 0; i < 9; i++) { const y = cy + k * 0.18 + i * i * k * 0.012; if (y < H) s += '<line x1="0" x2="' + W + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#7af3ff" stroke-opacity="' + (0.08 + i * 0.03).toFixed(2) + '"/>'; }
      for (let i = -6; i <= 6; i++) s += '<line x1="' + cx + '" y1="' + (cy + k * 0.18) + '" x2="' + (cx + i * W * 0.14) + '" y2="' + H + '" stroke="#7af3ff" stroke-opacity=".12"/>';
      const n = 3 + Math.floor(R() * 5), r = k * (0.16 + R() * 0.08); let p1 = '', p2 = '';
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; p1 += (cx + Math.cos(a) * r).toFixed(1) + ',' + (cy - k * 0.04 + Math.sin(a) * r * 0.9).toFixed(1) + ' '; p2 += (cx + Math.cos(a + Math.PI / n) * r * 0.55).toFixed(1) + ',' + (cy - k * 0.04 + Math.sin(a + Math.PI / n) * r * 0.5).toFixed(1) + ' '; }
      s += '<g class="spin" style="transform-origin:' + cx + 'px ' + (cy - k * 0.04) + 'px"><polygon points="' + p1 + '" fill="none" stroke="#7af3ff" stroke-width="1.6"/><polygon points="' + p2 + '" fill="' + c + '" fill-opacity=".25" stroke="' + c + '" stroke-width="1.2"/></g>';
      const orbits = 1 + Math.floor(R() * 3);
      for (let i = 0; i < orbits; i++) { const rx = k * (0.26 + i * 0.07), ry = rx * (0.22 + R() * 0.2), rot = (R() * 60 - 30).toFixed(0); s += '<ellipse cx="' + cx + '" cy="' + (cy - k * 0.04) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="none" stroke="' + c + '" stroke-opacity=".6" stroke-dasharray="2 5" transform="rotate(' + rot + ' ' + cx + ' ' + (cy - k * 0.04) + ')"/>'; }
      for (let i = 0; i < 14; i++) s += '<circle cx="' + (R() * W).toFixed(1) + '" cy="' + (R() * H * 0.6).toFixed(1) + '" r="' + (0.6 + R() * 1.6).toFixed(1) + '" fill="#e6fdff" fill-opacity="' + (0.3 + R() * 0.6).toFixed(2) + '"/>';
    }
    return s + '</svg>';
  }

  /* ---------- préférences ---------- */
  const use3d = () => window.Scenes.ok && !S.opts.flat;
  function applyOpts() {
    root.classList.toggle('calm', !!S.opts.calm);
    root.classList.toggle('contrast', !!S.opts.contrast);
    root.classList.toggle('spaced', !!S.opts.spaced);
    root.classList.toggle('freeze', !!S.opts.freeze);
    root.dataset.size = S.opts.size || 0;
    window.Voice.set(!!S.opts.voice);
    $$('#a11y [data-opt]').forEach(i => { i.checked = !!S.opts[i.dataset.opt]; });
    $$('#a11y [data-size]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.size === +(S.opts.size || 0))));
    $('#voiceToggle').checked = !!S.opts.voice;
    if (!window.Voice.available) { $('#voiceToggle').disabled = true; $('#voiceToggle').parentNode.title = 'Synthèse vocale indisponible dans ce navigateur'; }
    set3d();
    store.set('opts', S.opts);
  }
  function set3d() {
    const on = use3d();
    body.classList.toggle('no3d', !on);
    $('#bg').classList.toggle('off', !on);
    if (on && !bg) {
      try {
        bg = window.Scenes.Background($('#bg'), M.wings, {
          onProject: placeTags,
          onPortal: id => enterWing(id),
          onChrono: () => collect(1)
        });
      } catch (e) { console.warn(e); window.Scenes.ok = false; return set3d(); }
    }
    if (bg) bg.stage.paused = !on;
    layoutTags();
  }

  /* ---------- mémoire ---------- */
  let warned = 0;
  function renderMem() {
    const m = Math.max(0, Math.min(100, S.mem)), el = $('#memory');
    el.querySelector('i').style.width = m + '%';
    el.querySelector('.m-val').textContent = Math.round(m) + ' %';
    el.setAttribute('aria-valuenow', Math.round(m));
    el.classList.toggle('low', m < 30);
    root.style.setProperty('--fade', Math.max(0, (70 - m) / 70).toFixed(3));
  }
  function addMem(v) { S.mem = Math.min(100, S.mem + v); if (S.mem > 55) warned = 0; renderMem(); store.set('mem', S.mem); }
  setInterval(() => {
    if (S.opts.freeze || view === 'intro' || !view || document.hidden) return;
    S.mem = Math.max(0, S.mem - 0.1); renderMem();
    if (Math.round(S.mem * 10) % 50 === 0) store.set('mem', S.mem);
    if (S.mem < 50 && warned < 1) { warned = 1; toast('Vos souvenirs du futur s\'estompent. Ouvrez de nouvelles vitrines pour les raviver.'); }
    if (S.mem < 20 && warned < 2) { warned = 2; toast('Mémoire à ' + Math.round(S.mem) + ' % : les vitrines du futur deviennent floues. Les archives réelles, elles, ne s\'effacent pas.', 5200); }
  }, 1000);

  /* ---------- fragments ---------- */
  function renderFrags() {
    const n = S.frags.size, b = $('#fragBtn');
    b.querySelector('span').textContent = n + '/7';
    b.setAttribute('aria-label', 'Fragments de mémoire retrouvés : ' + n + ' sur 7');
    $$('[data-frag]').forEach(f => { const got = S.frags.has(+f.dataset.frag); f.classList.toggle('got', got); if (got) f.setAttribute('aria-label', 'Fragment déjà retrouvé'); });
  }
  function collect(n) {
    if (S.frags.has(n)) return;
    S.frags.add(n); store.set('frags', Array.from(S.frags)); renderFrags();
    window.Sound.ui('fragment'); addMem(15);
    const b = $('#fragBtn'); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse');
    toast('Fragment de mémoire retrouvé (' + S.frags.size + '/7). Vos souvenirs se ravivent.');
    if (S.frags.size === 7) setTimeout(openLetter, 1400);
  }
  document.addEventListener('click', e => { const f = e.target.closest('[data-frag]'); if (f) collect(+f.dataset.frag); });
  $('#fragBtn').addEventListener('click', () => {
    if (S.frags.size === 7) return openLetter();
    const hints = ['la chronosphère, au centre de la Rotonde', 'la cellule qui remonte le temps', "le trait « aujourd'hui » de la frise", 'la courbe qui manque', "l'œuvre qui parle de ce musée", "une salle qui ne figure sur aucun plan", 'le livre des visiteurs'];
    const left = hints.filter((h, i) => !S.frags.has(i + 1));
    toast(S.frags.size + '/7 fragments. Cherchez encore : ' + left.join(' ; ') + '.', 7000);
  });
  function openLetter() {
    const n = S.name ? esc(S.name) : 'Nuitudiant·e';
    $('#letterText').innerHTML = '<p>À ' + n + ',</p>' + M.letter.map(p => '<p>' + esc(p) + '</p>').join('');
    const d = $('#letter'); if (!d.open) d.showModal();
  }

  /* ---------- HUD ---------- */
  $('#menuBtn').addEventListener('click', () => { const o = $('#nav').classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', String(o)); });
  $$('#nav a').forEach(a => a.addEventListener('click', () => { $('#nav').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }));
  $('#soundBtn').addEventListener('click', () => {
    const on = !window.Sound.on; window.Sound.set(on); $('#soundBtn').setAttribute('aria-pressed', String(on));
    if (on) { droneFor(); toast('Son activé : chaque salle a sa propre nappe sonore.'); }
  });
  function droneFor() {
    if (!window.Sound.on) return;
    if (view === 'salle' && salle) window.Sound.drone(wingOf(salle).chord);
    else if (view === 'reserve') window.Sound.drone([55, 82.4, 116.5, 155.6]);
    else window.Sound.drone([65.4, 98, 130.8, 196]);
  }
  $('#a11yBtn').addEventListener('click', () => $('#a11y').showModal());
  $$('#a11y [data-opt]').forEach(i => i.addEventListener('change', () => { S.opts[i.dataset.opt] = i.checked; applyOpts(); if (i.dataset.opt === 'flat') rerender(); }));
  $$('#a11y [data-size]').forEach(b => b.addEventListener('click', () => { S.opts.size = +b.dataset.size; applyOpts(); }));
  $('#voiceToggle').addEventListener('change', e => { S.opts.voice = e.target.checked; applyOpts(); if (S.opts.voice) window.Voice.speak('Bonjour, je suis Mnémo. Je lirai les commentaires de la visite.'); });
  $$('dialog [data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  /* ---------- rotonde : étiquettes des portails ---------- */
  const tags = $('#portalTags');
  tags.innerHTML = M.wings.map(w => {
    const n = M.exhibits.filter(e => e.wing === w.id).length;
    return '<a class="portal-tag" role="listitem" href="#salle-' + w.id + '" data-w="' + w.id + '" style="--c:' + w.color + '"><b>' + w.name + '</b><span>' + w.tagline + ' · ' + n + ' œuvres</span></a>';
  }).join('');
  $$('.portal-tag').forEach(a => {
    a.addEventListener('click', e => { e.preventDefault(); enterWing(a.dataset.w); });
    a.addEventListener('focus', () => bg && bg.focusPortal(a.dataset.w));
    a.addEventListener('mouseenter', () => bg && bg.hover(a.dataset.w));
    a.addEventListener('mouseleave', () => bg && bg.hover(null));
  });
  let flatTags = true;
  function layoutTags() { flatTags = !use3d() || window.innerWidth < 760; tags.classList.toggle('flat', flatTags); if (flatTags) $$('.portal-tag').forEach(t => { t.style.transform = ''; t.classList.remove('hidden'); }); }
  window.addEventListener('resize', layoutTags);
  function placeTags(project) {
    if (flatTags || view !== 'hall') return;
    const head = $('.hall-head').getBoundingClientRect(), foot = $('.hall-foot').getBoundingClientRect(), placed = [{ l: head.left - 10, r: head.right + 10, t: head.top, b: head.bottom + 8 }];
    $$('.portal-tag').map(t => ({ t, p: project(t.dataset.w), w: t.offsetWidth, h: t.offsetHeight })).sort((a, b) => a.p.depth - b.p.depth).forEach(o => {
      let x = o.p.x, y = o.p.y - o.h; const box = () => ({ l: x - o.w / 2, r: x + o.w / 2, t: y, b: y + o.h });
      for (let k = 0; k < 8; k++) { const b = box(), hit = placed.find(q => b.l < q.r && b.r > q.l && b.t < q.b && b.b > q.t); if (!hit) break; y = hit.b + 6; }
      const b = box(), off = !o.p.visible || o.p.depth > 0.995 || b.b > foot.top - 6;
      if (!off) placed.push(b);
      o.t.style.transform = 'translate(' + (x - o.w / 2).toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      o.t.classList.toggle('hidden', off);
    });
  }
  let entering = false;
  function enterWing(id) {
    if (entering) return;
    window.Sound.ui('portal');
    if (!bg || !use3d() || view !== 'hall' || S.opts.calm) { location.hash = 'salle-' + id; return; }
    entering = true;
    root.style.setProperty('--wing', wingOf(id).color);
    bg.focusPortal(id);
    setTimeout(() => {
      bg.flyInto(id, () => { location.hash = 'salle-' + id; entering = false; setTimeout(() => $('#veil').classList.remove('on'), 120); });
      setTimeout(() => $('#veil').classList.add('on'), 1000);
    }, 500);
  }

  /* ---------- salles ---------- */
  const heroCaps = { earth: 'Pièce maîtresse : la Terre réparée', helix: "Pièce maîtresse : la double hélice d'ADN", brain: 'Pièce maîtresse : un réseau de neurones en activité', blackhole: "Pièce maîtresse : l'ombre d'un trou noir, d'après M87*", web: 'Pièce maîtresse : le tissu des liens humains', graphene: "Pièce maîtresse : un feuillet de graphène, un atome d'épaisseur" };
  function renderSalle(id) {
    const w = wingOf(id), list = wingExhibits(id), i = M.wings.indexOf(w);
    salle = id; root.style.setProperty('--wing', w.color);
    $('#salle-title').textContent = w.name; $('#salleTag').textContent = w.tagline; $('#salleIntro').textContent = w.intro;
    $('#salleIdx').textContent = 'Salle ' + (i + 1) + ' sur 6';
    const nr = list.filter(e => e.kind === 'real').length;
    $('#salleStats').innerHTML = '<div><b>' + list.length + '</b><span>œuvres</span></div><div><b style="color:var(--brass)">' + nr + '</b><span>archives réelles</span></div><div><b style="color:var(--holo)">' + (list.length - nr) + '</b><span>souvenirs du futur</span></div><div><b>' + list[0].year + '–' + list[list.length - 1].year + '</b><span>période</span></div>';
    const prev = M.wings[(i + 5) % 6], next = M.wings[(i + 1) % 6];
    $('#sallePrev').href = '#salle-' + prev.id; $('#sallePrev').textContent = '‹ ' + prev.name;
    $('#salleNext').href = '#salle-' + next.id; $('#salleNext').textContent = next.name + ' ›';
    // pièce maîtresse
    if (heroStage) { heroStage.dispose(); heroStage = null; }
    $('#heroCap').textContent = heroCaps[w.obj] + (use3d() ? ' · faites-la tourner' : '');
    if (use3d()) { try { heroStage = new window.Scenes.Stage($('#heroCanvas'), { dist: 6.2 }); heroStage.set(window.Scenes.builders[w.obj](w.color)); } catch (e) { console.warn(e); } }
    else $('#heroFallback').innerHTML = emblem({ id: 'hero-' + id, wing: id, kind: 'real' }, 400, 400);
    // couloir
    let html = '', nowDone = false;
    list.forEach(e => {
      if (e.kind === 'future' && !nowDone) { nowDone = true; html += '<li data-k="now"><div class="now-card"><b>Aujourd\'hui</b><p>Ici s\'arrête l\'archive vérifiée. Au-delà, ce sont vos souvenirs du futur : des projections imaginées, et elles s\'effacent si on ne les regarde pas.</p></div></li>'; }
      html += '<li data-k="' + e.kind + '">' + card(e) + '</li>';
    });
    $('#corridor').innerHTML = html; $('#corridor').scrollLeft = 0;
    setFilter('all');
  }
  function card(e) {
    const label = e.year + ', ' + (e.kind === 'real' ? 'archive réelle' : 'souvenir du futur, projection imaginée') + ' : ' + e.title;
    return '<button class="vitrine ' + e.kind + '" type="button" data-id="' + e.id + '" aria-label="' + esc(label) + '">' +
      '<span class="v-art">' + emblem(e, 300, 150) + '</span>' + (S.seen.has(e.id) ? '<span class="seen">vue</span>' : '') +
      '<span class="v-text"><span class="badge ' + e.kind + '">' + (e.kind === 'real' ? 'Archive réelle' : 'Souvenir du futur') + '</span>' +
      '<span class="v-year">' + e.year + '</span><span class="v-title">' + esc(e.title) + '</span><span class="v-lead">' + esc(e.lead) + '</span>' +
      '<span class="v-open">Ouvrir la vitrine</span></span></button>';
  }
  function setFilter(f) {
    $$('#v-salle .filters .chip').forEach(c => { const on = c.dataset.f === f; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
    $$('#corridor > li').forEach(li => li.classList.toggle('hide', f !== 'all' && li.dataset.k !== f));
  }
  $$('#v-salle .filters .chip').forEach(c => c.addEventListener('click', () => setFilter(c.dataset.f)));
  $('#corridor').addEventListener('click', e => { const v = e.target.closest('.vitrine'); if (v) openExhibit(v.dataset.id); });
  $('#corridor').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const items = $$('#corridor > li:not(.hide) .vitrine'), i = items.indexOf(document.activeElement); if (i < 0) return;
    const n = items[Math.max(0, Math.min(items.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)))]; e.preventDefault();
    n.focus(); n.scrollIntoView({ behavior: S.opts.calm ? 'auto' : 'smooth', inline: 'nearest', block: 'nearest' });
  });
  const scrollCor = d => { const c = $('#corridor'); c.scrollBy({ left: d * c.clientWidth * 0.8, behavior: S.opts.calm ? 'auto' : 'smooth' }); };
  $('#corPrev').addEventListener('click', () => scrollCor(-1));
  $('#corNext').addEventListener('click', () => scrollCor(1));

  /* ---------- vitrine ouverte ---------- */
  const actions = { helix: 'Couper avec Cas9', jwst: 'Plier ou déplier le miroir' };
  function openExhibit(id, opts) {
    const e = byId[id]; if (!e) return;
    opts = opts || {};
    const w = wingOf(e.wing), d = $('#exhibit'), ex = d.querySelector('.ex');
    closeMedia();
    current = id;
    d.style.setProperty('--wing', w.color);
    ex.className = 'ex ' + e.kind;
    $('#exBadge').className = 'badge ' + e.kind;
    $('#exBadge').textContent = e.kind === 'real' ? 'Archive réelle, vérifiée' : 'Souvenir du futur, projection imaginée';
    $('#exWing').textContent = w.name + (e.serendip ? ' · Hasard heureux' : '');
    $('#exYear').textContent = e.year;
    $('#ex-title').textContent = e.title;
    $('#exLead').textContent = e.lead;
    $('#exStory').innerHTML = e.story.map(p => '<p>' + esc(p) + '</p>').join('');
    $('#exPath').innerHTML = '<div><b>' + esc(e.before[0]) + '</b><span>' + esc(e.before[1]) + '</span></div><div class="arrow" aria-hidden="true">→</div><div class="after"><b>' + esc(e.after[0]) + '</b><span>' + esc(e.after[1]) + '</span></div>';
    $('#exPath').setAttribute('aria-label', 'Le chemin parcouru');
    $('#exFacts').innerHTML = '<dt>Qui</dt><dd>' + esc(e.people) + '</dd>' + (e.kind === 'real' ? '<dt>Source</dt><dd>' + esc(e.source) + '</dd>' : '<dt>Statut</dt><dd>Projection imaginée pour ce musée. Elle n\'est pas encore arrivée.</dd>');
    // média : objet 3D manipulable, ou emblème
    const cv = $('#exCanvas'), act = $('#exAction');
    $('#exActionMsg').textContent = '';
    if (e.obj && use3d()) {
      cv.hidden = false; $('#exEmblem').innerHTML = '';
      try { exStage = new window.Scenes.Stage(cv, { dist: e.obj === 'blackhole' ? 7.5 : 6.4 }); exStage.set(window.Scenes.builders[e.obj](w.color)); } catch (err) { console.warn(err); }
      if (actions[e.obj]) { act.hidden = false; act.textContent = actions[e.obj]; } else act.hidden = true;
      $('#exActionMsg').textContent = 'Objet en 3D : faites-le tourner.';
    } else {
      cv.hidden = true; act.hidden = true; $('#exEmblem').innerHTML = emblem(e, 400, 400);
    }
    // expérience
    $('#exFx').innerHTML = ''; $('#exFxSide').innerHTML = '';
    const side = e.fx && !e.obj && window.innerWidth > 960;
    if (side) $('#exEmblem').innerHTML = '';
    if (e.fx && window.FX[e.fx]) exCleanup = window.FX[e.fx](side ? $('#exFxSide') : $('#exFx'), { stage: exStage }) || null;
    // fragment
    $('#exFrag').innerHTML = e.fragment ? '<button class="frag-big' + (S.frags.has(e.fragment) ? ' got' : '') + '" type="button" data-frag="' + e.fragment + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"/></svg>' + (S.frags.has(e.fragment) ? 'Fragment déjà retrouvé' : 'Un fragment de mémoire brille dans cette vitrine. Le ramasser') + '</button>' : '';
    // navigation
    const list = wingExhibits(e.wing), i = list.indexOf(e);
    $('#exPrev').hidden = !!tour || i === 0; $('#exNext').hidden = !!tour || i === list.length - 1;
    $('#exPrev').onclick = () => openExhibit(list[i - 1].id); $('#exNext').onclick = () => openExhibit(list[i + 1].id);
    // visite guidée
    $('#tourbar').hidden = !tour;
    if (tour) narrate();
    // première visite
    if (!S.seen.has(id)) { S.seen.add(id); store.set('seen', Array.from(S.seen)); addMem(10); const v = document.querySelector('.vitrine[data-id="' + id + '"]'); if (v && !v.querySelector('.seen')) v.insertAdjacentHTML('afterbegin', '<span class="seen">vue</span>'); }
    if (!d.open) { d.showModal(); window.Sound.ui('open'); }
    d.querySelector('.ex-body').scrollTop = 0;
    history.replaceState(null, '', '#oeuvre-' + id);
    if (!opts.keepFocus) d.querySelector('.close').focus();
  }
  $('#exAction').addEventListener('click', () => { if (exStage) { const m = exStage.action(); if (m) $('#exActionMsg').textContent = m; } });
  function closeMedia() {
    if (exCleanup) { try { exCleanup(); } catch (e) {} exCleanup = null; }
    if (exStage) { exStage.dispose(); exStage = null; }
  }
  $('#exhibit').addEventListener('close', () => {
    closeMedia(); window.Sound.ui('close'); window.Voice.stop();
    const was = current; current = null; tour = null; $('#tourbar').hidden = true;
    history.replaceState(null, '', '#' + viewHash());
    const v = was && document.querySelector('.vitrine[data-id="' + was + '"]'); if (v && view === 'salle') v.focus();
  });

  /* ---------- visites guidées ---------- */
  $('#tours').innerHTML = M.tours.map(t => '<article class="tour"><span class="dur">' + t.stops.length + ' étapes · environ ' + t.minutes + ' minutes</span><h2>' + t.name + '</h2><p>' + t.desc + '</p><ol>' + t.stops.map(s => '<li>' + byId[s].year + ' · ' + esc(byId[s].title) + '</li>').join('') + '</ol><button class="btn" type="button" data-tour="' + t.id + '">Commencer la visite</button></article>').join('');
  $$('[data-tour]').forEach(b => b.addEventListener('click', () => startTour(b.dataset.tour)));
  function startTour(id) { const t = M.tours.find(x => x.id === id); tour = { t, i: 0 }; openExhibit(t.stops[0], { keepFocus: true }); $('#tbNext').focus(); }
  function narrate() {
    const { t, i } = tour, e = byId[t.stops[i]], last = i === t.stops.length - 1;
    const base = t.kids ? (e.kids || e.lead) : e.lead;
    const tag = e.kind === 'real' ? 'Ceci est une archive réelle. ' : 'Attention : ceci est un souvenir du futur, une projection imaginée. ';
    let say = (i === 0 ? 'Bienvenue dans la visite « ' + t.name + ' ». ' : '') + 'En ' + e.year + '. ' + tag + base;
    if (last) say += ' C\'est la fin de notre visite. Merci pour votre attention. Le reste du futur, c\'est à vous de le construire.';
    $('#tbStep').textContent = 'Visite « ' + t.name + ' » · étape ' + (i + 1) + ' sur ' + t.stops.length;
    $('#tbSay').textContent = say;
    $('#tbPrev').disabled = i === 0;
    $('#tbNext').textContent = last ? 'Terminer' : 'Suivant';
    window.Voice.speak(say);
  }
  $('#tbNext').addEventListener('click', () => {
    if (!tour) return;
    if (tour.i >= tour.t.stops.length - 1) { $('#exhibit').close(); toast('Visite terminée. Vous pouvez continuer librement.'); return; }
    tour.i++; openExhibit(tour.t.stops[tour.i], { keepFocus: true });
  });
  $('#tbPrev').addEventListener('click', () => { if (tour && tour.i > 0) { tour.i--; openExhibit(tour.t.stops[tour.i], { keepFocus: true }); } });
  $('#tbQuit').addEventListener('click', () => $('#exhibit').close());

  /* ---------- frise ---------- */
  const COL = 130, X0 = 70, LANE = 104, TOP = 40;
  const fx = y => X0 + (y - 2006) * COL;
  let friseBuilt = false;
  const hiddenWings = new Set();
  function buildFrise() {
    if (friseBuilt) return; friseBuilt = true;
    const f = $('#frise'); f.style.width = (fx(2046) + 200) + 'px'; f.style.height = (TOP + LANE * 6 + 10) + 'px';
    let h = '<div class="future-zone" style="left:' + fx(2026.5) + 'px"></div>';
    for (let y = 2006; y <= 2046; y++) h += '<div class="yr' + (y % 10 === 6 ? ' dec' : '') + '" style="left:' + fx(y) + 'px">' + y + '</div>';
    M.wings.forEach((w, i) => {
      h += '<div class="lane" data-w="' + w.id + '" style="top:' + (TOP + i * LANE) + 'px;--c:' + w.color + '"><span class="lane-name">' + w.short + '</span>';
      const rows = [-1e9, -1e9];
      wingExhibits(w.id).forEach(e => {
        const x = fx(e.year); let r = x - rows[0] > COL + 8 ? 0 : x - rows[1] > COL + 8 ? 1 : 0; rows[r] = x;
        h += '<button type="button" class="pill ' + e.kind + '" data-id="' + e.id + '" style="left:' + x + 'px;top:' + (26 + r * 38) + 'px;--c:' + w.color + '" title="' + esc(e.title) + '">' + e.year + ' · ' + esc(e.title) + '</button>';
      });
      h += '</div>';
    });
    h += '<div class="now" style="left:' + fx(2026.5) + 'px"><span>Aujourd\'hui</span><button class="frag" type="button" data-frag="3" aria-label="Fragment de mémoire caché"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"/></svg></button></div><div class="cursor" id="friseCursor"></div>';
    f.innerHTML = h;
    f.addEventListener('click', e => { const p = e.target.closest('.pill'); if (p) openExhibit(p.dataset.id); });
    $('#friseFilters').innerHTML = M.wings.map(w => '<button class="chip on" type="button" aria-pressed="true" data-w="' + w.id + '" style="--c:' + w.color + '"><span style="width:10px;height:10px;border-radius:50%;background:' + w.color + '"></span>' + w.short + '</button>').join('');
    $$('#friseFilters .chip').forEach(c => c.addEventListener('click', () => {
      const id = c.dataset.w, on = hiddenWings.has(id); on ? hiddenWings.delete(id) : hiddenWings.add(id);
      c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on));
      $$('.frise .lane[data-w="' + id + '"] .pill').forEach(p => p.hidden = !on); scrub();
    }));
    renderFrags(); scrub(true);
  }
  function scrub(noScroll) {
    const y = +$('#scrub').value; $('#scrubOut').textContent = y;
    const c = $('#friseCursor'); if (c) c.style.left = fx(y) + 'px';
    if (!noScroll) { const sc = $('#friseScroll'); sc.scrollTo({ left: fx(y) - sc.clientWidth / 2, behavior: S.opts.calm ? 'auto' : 'smooth' }); }
    const items = M.exhibits.filter(e => e.year === y && !hiddenWings.has(e.wing));
    $('#scrubList').innerHTML = items.length ? items.map(e => '<button type="button" data-id="' + e.id + '" style="border-color:' + wingOf(e.wing).color + '"><b>' + esc(e.title) + '</b><span>' + (e.kind === 'real' ? 'Archive réelle' : 'Souvenir du futur') + ' · ' + wingOf(e.wing).name + '</span></button>').join('') : '<p class="sample-note">Aucune œuvre exposée pour ' + y + '. Le musée attend peut-être la vôtre, dans le livre des visiteurs.</p>';
  }
  $('#scrub').addEventListener('input', () => scrub());
  $('#scrubList').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) openExhibit(b.dataset.id); });

  /* ---------- chemin parcouru ---------- */
  let chartsBuilt = false;
  function buildCharts() { if (chartsBuilt) return; chartsBuilt = true; window.Charts.render($('#charts')); }

  /* ---------- livre des visiteurs ---------- */
  const samples = [
    { title: 'Le parapluie à nuages', year: 2038, wing: 'terre', text: "Un petit drone qui condense l'humidité de l'air au-dessus des cultures et fait pleuvoir doucement, juste là où il faut. Les agriculteurs du Sahel l'appellent « le nuage de poche ».", sign: 'Exemple · Inès, Nuitudiante de Lille', sample: true },
    { title: "Le traducteur d'émotions", year: 2031, wing: 'esprit', text: "Une application qui aide les personnes autistes et leurs proches à se comprendre, en traduisant les signaux de chacun sans jamais rien enregistrer.", sign: 'Exemple · Tom, Nuitudiant de Rennes', sample: true }
  ];
  if (!S.guest) S.guest = samples.slice();
  $('#gWing').innerHTML = M.wings.map(w => '<option value="' + w.id + '">' + w.name + '</option>').join('');
  function renderGuest() {
    $('#guestList').innerHTML = S.guest.map((g, i) => '<li><span class="g-year">' + esc(g.year) + '</span><h3>' + esc(g.title) + '</h3><p>' + esc(g.text) + '</p><span class="g-sign">' + esc((wingOf(g.wing) || M.wings[0]).name) + ' · ' + esc(g.sign || 'Anonyme') + '</span><button class="chip del" type="button" data-del="' + i + '" aria-label="Retirer « ' + esc(g.title) + ' »">Retirer</button></li>').join('') || '<li><p>La collection est vide. Soyez la première ou le premier.</p></li>';
    if (S.guest.some(g => g.sample)) $('#guestList').insertAdjacentHTML('afterend', $('#sampleNote') ? '' : '<p class="sample-note" id="sampleNote">Les entrées marquées « Exemple » sont des démonstrations.</p>');
  }
  $('#guestList').addEventListener('click', e => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    const [removed] = S.guest.splice(+b.dataset.del, 1); store.set('guest', S.guest); renderGuest();
    toast('« ' + removed.title + ' » a été retiré de la collection.');
  });
  $('#guestForm').addEventListener('submit', e => {
    e.preventDefault();
    const t = $('#gTitle').value.trim(), y = +$('#gYear').value, x = $('#gText').value.trim(), msg = $('#gMsg');
    if (!t) { msg.textContent = 'Donnez un nom à votre invention.'; $('#gTitle').focus(); return; }
    if (!(y >= 2027 && y <= 2046)) { msg.textContent = "L'année doit être comprise entre 2027 et 2046."; $('#gYear').focus(); return; }
    if (x.length < 10) { msg.textContent = 'Racontez-la en au moins une phrase.'; $('#gText').focus(); return; }
    S.guest.unshift({ title: t, year: y, wing: $('#gWing').value, text: x, sign: $('#gSign').value.trim() || S.name || 'Anonyme' });
    store.set('guest', S.guest); renderGuest();
    msg.textContent = ''; $('#gTitle').value = ''; $('#gText').value = '';
    toast('Votre souvenir du futur rejoint la collection. Merci !');
    collect(7);
  });

  /* ---------- réserve ---------- */
  $('#reserve').innerHTML = M.reserve.map((r, i) => '<li style="--r:' + (i % 2 ? 0.6 : -0.6) + 'deg"><b>' + r.year + '</b><span class="badge ' + r.kind + '">' + (r.kind === 'real' ? 'Archive réelle' : 'Souvenir du futur') + '</span><h3>' + r.title + '</h3><p>' + r.text + '</p></li>').join('');

  /* ---------- introduction ---------- */
  let introTok = 0;
  const wait = (ms, tok) => new Promise((res, rej) => setTimeout(() => tok === introTok ? res() : rej('skip'), S.opts.calm ? Math.min(ms, 120) : ms));
  async function type(el, text, tok, cls) {
    const p = document.createElement('p'); if (cls) p.className = cls; el.appendChild(p);
    if (S.opts.calm) { p.textContent = text; return; }
    for (let i = 0; i <= text.length; i += 2) { if (tok !== introTok) throw 'skip'; p.textContent = text.slice(0, i); await new Promise(r => setTimeout(r, 16)); }
    p.textContent = text;
  }
  async function countYear(from, to, ms, tok) {
    const y = $('#bigYear'), t0 = performance.now();
    while (true) { if (tok !== introTok) throw 'skip'; const k = Math.min(1, (performance.now() - t0) / ms); y.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k >= 1) break; await new Promise(r => requestAnimationFrame(r)); }
  }
  async function runIntro() {
    const tok = ++introTok, term = $('#term'), y = $('#bigYear'), fl = $('#flash');
    $('#skipIntro').hidden = false;
    term.innerHTML = ''; fl.textContent = ''; $('#introEnd').hidden = true; $('.year-wrap').hidden = false; y.className = 'year past'; y.textContent = '2026';
    $('#ticketNo').textContent = '2026-' + S.ticket;
    bg && bg.warpSpeed(20);
    try {
      await wait(500, tok);
      await type(term, '> nuitdelinfo --sujet 2026', tok);
      await type(term, '> prompt : « montre-moi n\'importe quoi »', tok);
      await wait(400, tok);
      bg && bg.warpSpeed(420); window.Sound.ui('portal');
      y.classList.add('glitch');
      await type(term, 'ERREUR : dérive temporelle de +20 ans', tok, 'err');
      y.className = 'year glitch'; await countYear(2026, 2046, 1300, tok); y.className = 'year';
      bg && bg.warpSpeed(40);
      await type(term, '> destination : 2046. Mémoriser tout ce qui est visible…', tok);
      const fut = M.exhibits.filter(e => e.kind === 'future').sort(() => Math.random() - 0.5).slice(0, 7);
      for (const e of fut) { fl.textContent = e.year + ' · ' + e.title; await wait(520, tok); }
      fl.textContent = '';
      await type(term, '> retour forcé', tok, 'err');
      bg && bg.warpSpeed(520); y.className = 'year glitch';
      await countYear(2046, 2026, 2000, tok);
      y.className = 'year past'; bg && bg.warpSpeed(18);
      await type(term, '> jeudi 3 décembre 2026, 16 h 39. La vidéo du sujet touche à sa fin.', tok);
      await wait(700, tok);
      endIntro();
    } catch (e) { if (e !== 'skip') console.warn(e); }
  }
  function endIntro() {
    introTok++;
    $('.year-wrap').hidden = true; $('#introEnd').hidden = false; $('#skipIntro').hidden = true;
    $('#ticketNo').textContent = '2026-' + S.ticket;
    $('#visitorName').value = S.name || '';
    bg && bg.warpSpeed(14);
    setTimeout(() => $('#visitorName').focus(), 50);
  }
  $('#skipIntro').addEventListener('click', endIntro);
  $('#ticketForm').addEventListener('submit', e => {
    e.preventDefault();
    S.name = $('#visitorName').value.trim().slice(0, 40); store.set('name', S.name);
    S.introSeen = true; store.set('introSeen', true);
    if (!$('#gSign').value) $('#gSign').value = S.name;
    location.hash = 'hall';
    toast('Bienvenue' + (S.name ? ', ' + S.name : '') + '. Vos souvenirs s\'effacent : ouvrez des vitrines pour les raviver.', 5000);
  });
  $('#replayIntro').addEventListener('click', () => { location.hash = 'accueil'; });

  /* ---------- routeur ---------- */
  const views = ['intro', 'hall', 'salle', 'frise', 'chemin', 'visites', 'livre', 'reserve'];
  function viewHash() { return view === 'salle' ? 'salle-' + salle : view === 'intro' ? 'accueil' : view || 'hall'; }
  function show(v, param, force) {
    const same = v === view && (v !== 'salle' || param === salle);
    if (same && !force) return;
    if (v !== 'salle' && heroStage) { heroStage.dispose(); heroStage = null; }
    view = v;
    body.classList.toggle('hall-mode', v === 'hall');
    $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
    $('#hud').hidden = v === 'intro'; $('#foot').hidden = v === 'intro';
    $$('#nav a').forEach(a => { if (a.dataset.v === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (v !== 'salle') root.style.setProperty('--wing', '#ffd27a');
    if (bg) { bg.mode(v === 'intro' ? 'warp' : v === 'hall' ? 'hall' : 'ambient'); }
    if (v === 'salle') renderSalle(param);
    if (bg && v !== 'intro' && v !== 'hall') bg.ambient(v === 'salle' ? wingOf(param).color : v === 'reserve' ? '#ff6f91' : v === 'frise' ? '#ffd27a' : '#7af3ff');
    if (v === 'intro') runIntro(); else { introTok++; $('#skipIntro').hidden = false; }
    if (v === 'frise') buildFrise();
    if (v === 'chemin') buildCharts();
    if (v === 'livre') renderGuest();
    if (v === 'hall') layoutTags();
    droneFor();
    window.scrollTo(0, 0);
    const h1 = document.querySelector('#v-' + v + ' h1'); if (h1 && v !== 'intro') { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    const titles = { intro: 'Mnémosyne, musée du futur', hall: 'La Rotonde · Mnémosyne', frise: 'La frise · Mnémosyne', chemin: 'Le chemin parcouru · Mnémosyne', visites: 'Visites guidées · Mnémosyne', livre: 'Livre des visiteurs · Mnémosyne', reserve: 'La Réserve · Mnémosyne' };
    document.title = v === 'salle' ? wingOf(param).name + ' · Mnémosyne' : titles[v];
  }
  function rerender() { show(view, salle, true); }
  function route() {
    let h = decodeURIComponent(location.hash.slice(1));
    if (!h) h = S.introSeen ? 'hall' : 'accueil';
    if (h === 'accueil') { if ($('#exhibit').open) $('#exhibit').close(); return show('intro'); }
    let m = h.match(/^oeuvre-(.+)$/);
    if (m && byId[m[1]]) { const e = byId[m[1]]; if (view === 'intro' || !view) show('salle', e.wing); if (current !== e.id) openExhibit(e.id); return; }
    if ($('#exhibit').open) $('#exhibit').close();
    m = h.match(/^salle-(.+)$/);
    if (m && wingOf(m[1])) return show('salle', m[1]);
    if (views.includes(h) && h !== 'salle' && h !== 'intro') return show(h);
    show('hall');
  }
  window.addEventListener('hashchange', route);

  /* ---------- secrets ---------- */
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let keys = [], typed = '';
  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    keys.push(e.key.length === 1 ? e.key.toLowerCase() : e.key); keys = keys.slice(-10);
    if (keys.join() === konami.join()) { keys = []; location.hash = 'reserve'; toast('Une porte sans numéro s\'ouvre au sous-sol…'); }
    if (/^\d$/.test(e.key)) { typed = (typed + e.key).slice(-4); if (typed === '2046') { typed = ''; body.classList.add('glitch'); setTimeout(() => body.classList.remove('glitch'), 900); addMem(5); toast('2046… Un souvenir remonte à la surface. Mémoire +5 %.'); } }
  });
  window.mnemosyne = { reserve() { location.hash = 'reserve'; return 'La Réserve est ouverte.'; }, memoire() { return Math.round(S.mem) + ' %'; } };
  console.log('%cMnémosyne%c\nVous lisez le code ? Une salle secrète existe. Essayez mnemosyne.reserve() ou le code des anciens joueurs.', 'font:800 28px Syne,sans-serif;color:#ffd27a', 'color:#7af3ff');

  /* ---------- démarrage ---------- */
  applyOpts(); renderMem(); renderFrags();
  $('#gSign').value = S.name;
  route();
}
