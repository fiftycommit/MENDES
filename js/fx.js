/* Mnémosyne — son, voix et expériences interactives des vitrines. */
window.Sound = (function () {
  let ctx = null, master = null, drone = null, enabled = false;
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      try { ctx = new C(); master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(f, dur, type, vol, when) {
    const c = ac(); if (!c) return; const t = c.currentTime + (when || 0);
    const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.value = f;
    env(g, t, 0.01, vol || 0.15, dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  const api = {
    get on() { return enabled; },
    set(v) { enabled = v; if (v) ac(); if (!v) api.stopDrone(); },
    ui(kind) {
      if (!enabled) return;
      if (kind === 'open') { tone(660, 0.25, 'sine', 0.08); tone(990, 0.35, 'sine', 0.05, 0.06); }
      else if (kind === 'close') tone(440, 0.2, 'sine', 0.06);
      else if (kind === 'fragment') [523.3, 659.3, 784, 1046.5].forEach((f, i) => tone(f, 0.6, 'triangle', 0.08, i * 0.09));
      else if (kind === 'portal') { const c = ac(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(900, t + 1.4); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1200; env(g, t, 0.3, 0.06, 1.2); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + 1.6); }
      else tone(880, 0.08, 'sine', 0.04);
    },
    drone(chord) {
      if (!enabled) return; const c = ac(); if (!c) return;
      api.stopDrone();
      const out = c.createGain(); out.gain.value = 0.0001; out.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 2.5);
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 0.7;
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 300; lfo.connect(lg).connect(f.frequency); lfo.start();
      const oscs = chord.map((fr, i) => { const o = c.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = fr; o.detune.value = (i - 1.5) * 6; o.connect(f); o.start(); return o; });
      f.connect(out).connect(master);
      drone = { out, oscs: oscs.concat([lfo]) };
    },
    stopDrone() {
      if (!drone || !ctx) return; const d = drone; drone = null;
      d.out.gain.cancelScheduledValues(ctx.currentTime); d.out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
      setTimeout(() => d.oscs.forEach(o => { try { o.stop(); } catch (e) {} }), 1500);
    },
    chirp(onProgress) {
      const c = ac(); if (!c) return 0;
      const t = c.currentTime + 0.05, dur = 1.6, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(140, t + dur * 0.7); o.frequency.exponentialRampToValueAtTime(520, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.3, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
      o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.3);
      return dur + 0.25;
    },
    clicks(pattern) {
      const c = ac(); if (!c) return;
      const t0 = c.currentTime + 0.05;
      pattern.forEach(dt => {
        const t = t0 + dt, len = Math.floor(c.sampleRate * 0.012), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 2;
        const g = c.createGain(); g.gain.value = 0.9; s.connect(f).connect(g).connect(master); s.start(t);
      });
    },
    boom() { const c = ac(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.6); env(g, t, 0.005, 0.3, 0.7); o.connect(g).connect(master); o.start(t); o.stop(t + 0.8); }
  };
  return api;
})();

window.Voice = (function () {
  const synth = window.speechSynthesis; let on = false, voice = null;
  function pick() { if (!synth) return; const v = synth.getVoices(); voice = v.find(x => /^fr/i.test(x.lang) && /google|natural|amélie|thomas|audrey/i.test(x.name)) || v.find(x => /^fr/i.test(x.lang)) || null; }
  if (synth) { pick(); try { synth.onvoiceschanged = pick; } catch (e) {} }
  return {
    available: !!synth,
    get on() { return on; },
    set(v) { on = v && !!synth; if (!on) this.stop(); },
    speak(text) { if (!on || !synth) return; try { synth.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; if (voice) u.voice = voice; u.rate = 1.02; u.pitch = 1; synth.speak(u); } catch (e) {} },
    stop() { try { synth && synth.cancel(); } catch (e) {} }
  };
})();

window.FX = (function () {
  const h = (tag, attrs, html) => { const e = document.createElement(tag); if (attrs) Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (html != null) e.innerHTML = html; return e; };
  const reduced = () => document.documentElement.classList.contains('calm');
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const fx = {};

  /* LIGO : la forme d'onde GW150914 (stylisée) et son chirp transposé */
  fx.chirp = function (el) {
    el.innerHTML = '<div class="fx-head"><strong>Le chirp de GW150914</strong><span>Forme d\'onde stylisée · son accéléré et transposé pour être audible</span></div>' +
      '<div class="fx-canvas"><canvas aria-hidden="true"></canvas></div><div class="fx-row"><button class="btn" type="button">Écouter la fusion des deux trous noirs</button><span class="fx-read" aria-live="polite">Signal réel : 0,2 seconde, de 35 à 250 Hz.</span></div>';
    const cv = el.querySelector('canvas'), btn = el.querySelector('button'), out = el.querySelector('.fx-read');
    let prog = -1, raf, start = 0, dur = 1.85;
    const wave = x => { const tc = 0.86; if (x < tc) { const tau = tc - x; const a = 0.12 / Math.pow(tau + 0.03, 0.25); return a * Math.cos(95 * Math.pow(tau + 0.004, 0.625)); } const d = x - tc; return 0.62 * Math.exp(-d * 28) * Math.cos(95 * Math.pow(0.004, 0.625) + d * 160); };
    function draw() {
      const w = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = H * dpr;
      const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, w, H);
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(w, H / 2); g.stroke();
      const grad = g.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, '#5aa9ff'); grad.addColorStop(0.85, '#7af3ff'); grad.addColorStop(1, '#ffffff');
      g.lineWidth = 2; g.strokeStyle = grad; g.beginPath();
      for (let i = 0; i <= w; i++) { const x = i / w, y = H / 2 - wave(x) * H * 0.7; i ? g.lineTo(i, y) : g.moveTo(i, y); }
      g.stroke();
      if (prog >= 0) { g.fillStyle = 'rgba(122,243,255,.15)'; g.fillRect(0, 0, prog * w, H); g.fillStyle = '#fff'; g.fillRect(prog * w - 1, 0, 2, H); }
      g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '13px "Atkinson Hyperlegible", sans-serif';
      g.fillText('spirale', 8, 18); g.textAlign = 'right'; g.fillText('fusion', w - 8, 18); g.fillText('vibration finale', w - 8, H - 8); g.textAlign = 'left';
    }
    const ro = new ResizeObserver(draw); ro.observe(cv);
    btn.addEventListener('click', () => {
      dur = window.Sound.chirp() || 1.85; start = performance.now(); out.textContent = 'Deux trous noirs de 36 et 29 masses solaires fusionnent. 3 masses solaires partent en ondes gravitationnelles.';
      cancelAnimationFrame(raf);
      const step = now => { prog = Math.min(1, (now - start) / 1000 / dur); draw(); if (prog < 1) raf = requestAnimationFrame(step); else { prog = -1; setTimeout(draw, 400); } };
      raf = requestAnimationFrame(step);
    });
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  };

  /* CRISPR : trouver la cible de l'ARN guide */
  fx.crispr = function (el, ctx) {
    const R = window.Scenes.rng(2012), L = 'ACGT', chunks = [];
    for (let i = 0; i < 6; i++) { let s = ''; for (let k = 0; k < 8; k++) s += L[Math.floor(R() * 4)]; chunks.push(s); }
    const target = 3, guide = chunks[target];
    el.innerHTML = '<div class="fx-head"><strong>Jouez le rôle de Cas9</strong><span>L\'ARN guide indique où couper. Trouvez la séquence identique.</span></div>' +
      '<p class="fx-guide">ARN guide : <code>' + guide.replace(/T/g, 'U') + '</code> <small>(dans l\'ARN, U remplace T)</small></p>' +
      '<div class="dna" role="group" aria-label="Brin d\'ADN en six segments">' + chunks.map((c, i) => '<button type="button" class="seg" data-i="' + i + '" aria-label="Segment ' + (i + 1) + ' : ' + c.split('').join(' ') + '">' + c + '</button>').join('') + '</div>' +
      '<p class="fx-read" aria-live="polite">Astuce : comparez lettre à lettre, en remplaçant U par T.</p>';
    const out = el.querySelector('.fx-read');
    el.querySelectorAll('.seg').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (i !== target) { b.classList.add('miss'); out.textContent = 'Cas9 glisse sur ce segment sans s\'accrocher : la séquence ne correspond pas.'; setTimeout(() => b.classList.remove('miss'), 700); window.Sound.ui('close'); return; }
      b.classList.add('cut'); window.Sound.ui('fragment');
      out.textContent = 'Coupé ! La cellule répare la cassure, et c\'est là qu\'on peut corriger ou désactiver un gène. Vous venez de refaire l\'expérience de 2012.';
      if (ctx && ctx.stage) ctx.stage.action();
    }));
  };

  /* AlphaGo : le coup 37 (représentation stylisée) */
  fx.go = function (el) {
    const n = 19, R = window.Scenes.rng(37), stones = [];
    const pts = [[3, 3, 1], [15, 3, 0], [3, 15, 0], [15, 15, 1], [2, 13, 1], [5, 16, 0], [16, 5, 1], [13, 2, 0], [16, 9, 0], [2, 5, 0], [9, 3, 1], [15, 11, 1], [14, 16, 0], [10, 15, 1], [4, 9, 1], [16, 13, 0], [12, 3, 1], [17, 7, 0]];
    pts.forEach(p => stones.push(p)); for (let i = 0; i < 8; i++) stones.push([Math.floor(R() * 19), Math.floor(R() * 19), i % 2]);
    const cell = 20, pad = 16, W = pad * 2 + cell * (n - 1);
    let svg = '<svg viewBox="0 0 ' + W + ' ' + W + '" role="img" aria-label="Goban stylisé avec la pierre noire du coup 37 en surbrillance, sur la cinquième ligne"><rect width="' + W + '" height="' + W + '" rx="10" fill="#d9a85b"/>';
    for (let i = 0; i < n; i++) { const p = pad + i * cell; svg += '<line x1="' + pad + '" y1="' + p + '" x2="' + (W - pad) + '" y2="' + p + '" stroke="#5a3d17" stroke-width="1"/><line x1="' + p + '" y1="' + pad + '" x2="' + p + '" y2="' + (W - pad) + '" stroke="#5a3d17" stroke-width="1"/>'; }
    [3, 9, 15].forEach(x => [3, 9, 15].forEach(y => { svg += '<circle cx="' + (pad + x * cell) + '" cy="' + (pad + y * cell) + '" r="3" fill="#5a3d17"/>'; }));
    stones.forEach(([x, y, c]) => { if (x === 13 && y === 4) return; svg += '<circle cx="' + (pad + x * cell) + '" cy="' + (pad + y * cell) + '" r="9" fill="' + (c ? '#141414' : '#f4f1ea') + '" stroke="' + (c ? '#000' : '#a9a294') + '"/>'; });
    svg += '<circle class="go37" cx="' + (pad + 13 * cell) + '" cy="' + (pad + 4 * cell) + '" r="9" fill="#141414" stroke="#7af3ff" stroke-width="2.5"/><text x="' + (pad + 13 * cell) + '" y="' + (pad + 4 * cell + 4) + '" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">37</text></svg>';
    el.innerHTML = '<div class="fx-head"><strong>Le coup 37</strong><span>Représentation stylisée, ce n\'est pas la position exacte de la partie</span></div><div class="go-wrap">' + svg + '<div><p>Au go, on apprend qu\'il ne faut pas jouer si tôt sur la cinquième ligne : c\'est donner trop de territoire à l\'adversaire.</p><button class="btn" type="button" aria-expanded="false">Pourquoi ce coup était fou</button><p class="fx-reveal" hidden>AlphaGo estimait lui-même qu\'un joueur humain n\'aurait choisi ce coup qu\'<strong>une fois sur dix mille</strong>. Cent coups plus tard, la pierre 37 se trouve exactement là où il fallait pour gagner. Lee Sedol a quitté la salle un quart d\'heure pour reprendre ses esprits.</p></div></div>';
    const b = el.querySelector('button'), rv = el.querySelector('.fx-reveal');
    b.addEventListener('click', () => { rv.hidden = !rv.hidden; b.setAttribute('aria-expanded', String(!rv.hidden)); });
  };

  /* AlphaFold : de la chaîne au repliement */
  fx.fold = function (el) {
    const N = 26, line = [], fold = [];
    for (let i = 0; i < N; i++) line.push([20 + i * (360 / (N - 1)), 110]);
    // repliement : une hélice (8), une boucle, un feuillet en épingle (2×7), une queue
    for (let i = 0; i < N; i++) {
      let x, y;
      if (i < 9) { const a = i * 1.75; x = 95 + Math.cos(a) * 26 + i * 4; y = 60 + Math.sin(a) * 26; }
      else if (i < 12) { x = 140 + (i - 9) * 26; y = 85 + (i - 9) * 18; }
      else if (i < 19) { x = 220 + (i - 12) * 18; y = 150 + ((i % 2) ? -6 : 6); }
      else { x = 328 - (i - 19) * 18; y = 178 + ((i % 2) ? -6 : 6); }
      fold.push([x, y]);
    }
    const cols = ['#ff6f91', '#ffc857', '#4fd18b', '#5aa9ff', '#b18cff'];
    el.innerHTML = '<div class="fx-head"><strong>Replier une protéine</strong><span>Glissez le curseur : la chaîne d\'acides aminés prend sa forme</span></div>' +
      '<svg class="fold" viewBox="0 0 400 220" role="img" aria-label="Chaîne de 26 acides aminés qui se replie en hélice et en feuillet"></svg>' +
      '<label class="range"><span>Calcul</span><input type="range" min="0" max="100" value="0" id="fx-fold-r"><output>0 %</output></label>' +
      '<p class="fx-read" aria-live="polite">Avant 2020 : des mois à des années de laboratoire pour une seule structure. AlphaFold : quelques minutes.</p>';
    const svg = el.querySelector('svg'), r = el.querySelector('input'), o = el.querySelector('output');
    function draw(k) {
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const P = line.map((p, i) => [p[0] + (fold[i][0] - p[0]) * e, p[1] + (fold[i][1] - p[1]) * e]);
      let s = '<polyline points="' + P.map(p => p.join(',')).join(' ') + '" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linejoin="round"/>';
      P.forEach((p, i) => { s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="7" fill="' + cols[i % 5] + '" stroke="#0b1030" stroke-width="2"/>'; });
      if (e > 0.98) s += '<text x="200" y="212" text-anchor="middle" fill="#7af3ff" font-size="13">hélice α · boucle · feuillet β</text>';
      svg.innerHTML = s;
    }
    r.addEventListener('input', () => { o.textContent = r.value + ' %'; draw(r.value / 100); });
    draw(0);
  };

  /* Cachalots : codas (rythmes réels) et traductions imaginées */
  fx.whale = function (el) {
    const codas = [
      { name: '1+1+3', t: [0, 0.22, 0.44, 0.52, 0.6], tr: '« Nous sommes la famille du grand courant. »' },
      { name: '5R1', t: [0, 0.12, 0.24, 0.36, 0.48], tr: '« Restez près de nous, il fait profond ici. »' },
      { name: '4D', t: [0, 0.16, 0.3, 0.6], tr: '« Le calmar est descendu. Je vais le chercher. »' },
      { name: 'Coda 2033', t: [0, 0.1, 0.35, 0.45, 0.55, 0.8], tr: '« Nous sommes là. » La première phrase humaine, et la réponse : « Vous êtes petits, mais vous êtes là. »' }
    ];
    el.innerHTML = '<div class="fx-head"><strong>Le répertoire des codas</strong><span>Rythmes inspirés de codas réelles · traductions imaginées</span></div>' +
      '<div class="codas">' + codas.map((c, i) => '<button class="btn ghost" type="button" data-i="' + i + '">' + c.name + '</button>').join('') + '</div>' +
      '<svg class="clicks" viewBox="0 0 400 40" aria-hidden="true"></svg><p class="fx-read" aria-live="polite">Choisissez une coda pour l\'écouter.</p>';
    const svg = el.querySelector('svg'), out = el.querySelector('.fx-read');
    el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      const c = codas[+b.dataset.i]; window.Sound.clicks(c.t);
      svg.innerHTML = '<line x1="10" y1="20" x2="390" y2="20" stroke="rgba(255,255,255,.2)"/>' + c.t.map((t, i) => '<circle cx="' + (20 + t * 420) + '" cy="20" r="6" fill="#b18cff"><animate attributeName="r" values="2;9;6" dur="0.3s" begin="' + t + 's" fill="freeze"/></circle>').join('');
      out.textContent = 'Coda ' + c.name + ' : ' + c.tr;
    }));
  };

  /* Courbe de Keeling */
  fx.keeling = function (el) {
    const K = window.MUSEE.keeling, all = K.real.concat(K.proj.slice(1));
    el.innerHTML = '<div class="fx-head"><strong>Courbe de Keeling, 2006 → 2046</strong><span>CO₂ atmosphérique au Mauna Loa · trait plein : mesures réelles · pointillés : futur imaginé</span></div>' +
      '<div class="fig keel"><svg role="img" aria-label="Concentration de CO2 de 2006 à 2046, avec un pic imaginé en 2041"></svg></div>' +
      '<label class="range"><span>Année</span><input type="range" min="2006" max="2046" value="2024" id="fx-keel-r"><output>2024</output></label><p class="fx-read" aria-live="polite"></p>';
    const svg = el.querySelector('svg'), r = el.querySelector('input'), o = el.querySelector('output'), out = el.querySelector('.fx-read');
    const val = y => { for (let i = 0; i < all.length - 1; i++) if (y >= all[i][0] && y <= all[i + 1][0]) { const k = (y - all[i][0]) / (all[i + 1][0] - all[i][0]); return all[i][1] + (all[i + 1][1] - all[i][1]) * k; } return all[all.length - 1][1]; };
    function draw() {
      const W = svg.clientWidth || 400, H = svg.clientHeight || 220, m = { l: 44, r: 14, t: 14, b: 26 };
      const x = y => m.l + (y - 2006) / 40 * (W - m.l - m.r), y = v => m.t + (1 - (v - 375) / (450 - 375)) * (H - m.t - m.b);
      const yr = +r.value;
      let s = '';
      [380, 400, 420, 440].forEach(v => { s += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(255,255,255,.08)"/><text x="' + (m.l - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="12" fill="rgba(255,255,255,.6)">' + v + '</text>'; });
      [2006, 2016, 2026, 2036, 2046].forEach(v => { s += '<text x="' + x(v) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="12" fill="rgba(255,255,255,.6)">' + v + '</text>'; });
      s += '<line x1="' + x(2026) + '" x2="' + x(2026) + '" y1="' + m.t + '" y2="' + (H - m.b) + '" stroke="rgba(255,255,255,.35)" stroke-dasharray="2 4"/><text x="' + (x(2026) + 4) + '" y="' + (m.t + 12) + '" font-size="12" fill="rgba(255,255,255,.7)">aujourd\'hui</text>';
      s += '<polyline fill="none" stroke="#ffd27a" stroke-width="3" points="' + K.real.map(p => x(p[0]) + ',' + y(p[1])).join(' ') + '"/>';
      s += '<polyline fill="none" stroke="#7af3ff" stroke-width="3" stroke-dasharray="6 6" points="' + K.proj.map(p => x(p[0]) + ',' + y(p[1])).join(' ') + '"/>';
      s += '<circle cx="' + x(2041) + '" cy="' + y(445.6) + '" r="5" fill="none" stroke="#7af3ff" stroke-width="2"/><text x="' + x(2041) + '" y="' + (y(445.6) - 10) + '" text-anchor="middle" font-size="12" fill="#7af3ff">pic 2041</text>';
      s += '<circle cx="' + x(yr) + '" cy="' + y(val(yr)) + '" r="6" fill="#fff"/>';
      svg.innerHTML = s;
      o.textContent = yr; out.textContent = 'En ' + yr + ' : ' + val(yr).toFixed(1).replace('.', ',') + ' ppm' + (yr <= 2024 ? ' (mesure réelle, arrondie).' : ' (projection imaginée).');
    }
    const ro = new ResizeObserver(draw); ro.observe(svg); r.addEventListener('input', draw);
    return () => ro.disconnect();
  };

  /* Solaire : prix d'un panneau de 400 W */
  fx.solar = function (el) {
    const S = window.MUSEE.series.find(s => s.id === 'solaire').real;
    el.innerHTML = '<div class="fx-head"><strong>Combien coûte un panneau de 400 W ?</strong><span>Prix des modules seuls, moyenne mondiale arrondie</span></div>' +
      '<label class="range"><span>Année</span><input type="range" min="0" max="' + (S.length - 1) + '" value="0" id="fx-sol-r"><output></output></label>' +
      '<div class="solar-bar"><div></div></div><p class="fx-big" aria-live="polite"></p>';
    const r = el.querySelector('input'), o = el.querySelector('output'), bar = el.querySelector('.solar-bar div'), big = el.querySelector('.fx-big');
    function up() { const [yr, p] = S[+r.value]; o.textContent = yr; bar.style.width = (p / 4 * 100) + '%'; big.textContent = 'En ' + yr + ' : environ ' + Math.round(p * 400).toLocaleString('fr-FR') + ' $ (' + String(p).replace('.', ',') + ' $/W)'; }
    r.addEventListener('input', up); up();
  };

  /* DART : dévier Dimorphos (échelle exagérée) */
  fx.dart = function (el) {
    el.innerHTML = '<div class="fx-head"><strong>Mission DART</strong><span>Simulation à échelle très exagérée</span></div><div class="fx-canvas tall"><canvas aria-hidden="true"></canvas></div>' +
      '<div class="fx-row"><button class="btn" type="button">Lancer l\'impacteur</button><span class="fx-read" aria-live="polite">Orbite de Dimorphos : 11 h 55</span></div>';
    const cv = el.querySelector('canvas'), btn = el.querySelector('button'), out = el.querySelector('.fx-read');
    let a = 0, rad = 1, target = 1, imp = null, flash = 0, raf, last = performance.now(), done = false;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const w = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = H * dpr; }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, H);
      const cx = w / 2, cy = H / 2, R0 = Math.min(w, H) * 0.36;
      rad += (target - rad) * dt * 1.5; const R = R0 * rad;
      a += dt * (reduced() ? 0.2 : 0.7) / Math.pow(rad, 1.5);
      g.strokeStyle = 'rgba(255,255,255,.15)'; g.setLineDash([3, 5]); g.beginPath(); g.ellipse(cx, cy, R, R * 0.45, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      const gr = g.createRadialGradient(cx - 10, cy - 10, 4, cx, cy, 34); gr.addColorStop(0, '#b9a58a'); gr.addColorStop(1, '#5d4c3a');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 30, 0, Math.PI * 2); g.fill();
      const mx = cx + Math.cos(a) * R, my = cy + Math.sin(a) * R * 0.45;
      g.fillStyle = '#9c8b74'; g.beginPath(); g.arc(mx, my, 9, 0, Math.PI * 2); g.fill();
      if (imp) {
        imp.k += dt / 1.2; const ix = w + 20 - (w + 20 - mx) * imp.k, iy = -20 + (my + 20) * imp.k;
        g.strokeStyle = '#7af3ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(ix, iy); g.lineTo(ix + 26, iy - 20); g.stroke(); g.lineWidth = 1;
        if (imp.k >= 1) { imp = null; flash = 1; target = 0.86; window.Sound.boom(); done = true; out.textContent = 'Impact ! L\'orbite passe de 11 h 55 à 11 h 23 : 32 minutes de moins.'; }
      }
      if (flash > 0) { flash -= dt * 1.2; g.fillStyle = 'rgba(255,240,200,' + Math.max(0, flash) + ')'; g.beginPath(); g.arc(mx, my, 40 * (1.2 - flash), 0, Math.PI * 2); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '13px "Atkinson Hyperlegible", sans-serif'; g.fillText('Didymos', cx - 26, cy + 50); g.fillText('Dimorphos', mx + 12, my - 10);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    btn.addEventListener('click', () => { if (imp) return; if (done) { target = 1; done = false; out.textContent = 'Orbite de Dimorphos : 11 h 55'; btn.textContent = 'Lancer l\'impacteur'; return; } imp = { k: 0 }; btn.textContent = 'Recommencer'; });
    return () => cancelAnimationFrame(raf);
  };

  return fx;
})();
