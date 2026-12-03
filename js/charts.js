/* Mnémosyne — « Le chemin parcouru » : six courbes, du réel mesuré au futur imaginé. */
window.Charts = (function () {
  const fmt = {
    money: v => v >= 1e6 ? (v / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' M$' : v >= 1e3 ? (v / 1e3).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' k$' : v.toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' $',
    dec: v => v.toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' $',
    pct: v => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' %',
    yr: v => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' ans'
  };
  const observers = [];
  function chart(svg, S, readout) {
    const all = S.real.concat(S.proj);
    const vals = all.map(p => p[1]).filter(v => !S.log || v > 0);
    let lo = S.min != null ? S.min : (S.log ? Math.min(...vals) : 0), hi = S.max != null ? S.max : Math.max(...vals);
    if (S.log) { lo = Math.pow(10, Math.floor(Math.log10(lo))); hi = Math.pow(10, Math.ceil(Math.log10(hi))); }
    let hover = null;
    function draw() {
      const W = svg.clientWidth || 360, H = svg.clientHeight || 220, small = W < 420;
      const m = { l: small ? 46 : 56, r: 16, t: 16, b: 28 };
      const x = yr => m.l + (yr - 2006) / 40 * (W - m.l - m.r);
      const y = v => { const k = S.log ? (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) : (v - lo) / (hi - lo); return m.t + (1 - k) * (H - m.t - m.b); };
      let s = '<rect x="' + x(2026) + '" y="' + m.t + '" width="' + (x(2046) - x(2026)) + '" height="' + (H - m.t - m.b) + '" fill="rgba(122,243,255,.05)"/>';
      const ticks = [];
      if (S.log) { for (let e = Math.log10(lo); e <= Math.log10(hi) + 1e-9; e++) ticks.push(Math.pow(10, e)); }
      else { const step = (hi - lo) / 4; for (let i = 0; i <= 4; i++) ticks.push(lo + step * i); }
      const every = S.log && ticks.length > 5 ? 2 : 1;
      ticks.forEach((v, i) => { if (i % every) return; s += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(255,255,255,.08)"/><text x="' + (m.l - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + fmt[S.fmt](v).replace(' ', ' ') + '</text>'; });
      (small ? [2006, 2026, 2046] : [2006, 2016, 2026, 2036, 2046]).forEach(v => { s += '<text x="' + x(v) + '" y="' + (H - 8) + '" text-anchor="middle">' + v + '</text>'; });
      s += '<line x1="' + x(2026) + '" x2="' + x(2026) + '" y1="' + m.t + '" y2="' + (H - m.b) + '" stroke="rgba(255,255,255,.35)" stroke-dasharray="2 4"/>';
      const area = S.real.map(p => x(p[0]) + ',' + y(p[1])).join(' ');
      s += '<polygon points="' + x(S.real[0][0]) + ',' + (H - m.b) + ' ' + area + ' ' + x(S.real[S.real.length - 1][0]) + ',' + (H - m.b) + '" fill="rgba(255,210,122,.12)"/>';
      s += '<polyline points="' + area + '" fill="none" stroke="#ffd27a" stroke-width="3" stroke-linejoin="round"/>';
      s += '<polyline points="' + S.proj.map(p => x(p[0]) + ',' + y(p[1])).join(' ') + '" fill="none" stroke="#7af3ff" stroke-width="2.5" stroke-dasharray="6 6"/>';
      S.real.forEach(p => { s += '<circle cx="' + x(p[0]) + '" cy="' + y(p[1]) + '" r="2.5" fill="#ffd27a"/>'; });
      const f = S.real[0], l = S.real[S.real.length - 1];
      s += '<text class="lab" x="' + (x(f[0]) + 6) + '" y="' + (y(f[1]) + (y(f[1]) < m.t + 20 ? 16 : -8)) + '">' + fmt[S.fmt](f[1]) + '</text>';
      s += '<text class="lab" x="' + x(l[0]) + '" y="' + (y(l[1]) + (y(l[1]) > H - m.b - 24 ? -10 : 18)) + '" text-anchor="middle">' + fmt[S.fmt](l[1]) + '</text>';
      if (hover) { s += '<line x1="' + x(hover[0]) + '" x2="' + x(hover[0]) + '" y1="' + m.t + '" y2="' + (H - m.b) + '" stroke="#fff" stroke-opacity=".4"/><circle cx="' + x(hover[0]) + '" cy="' + y(hover[1]) + '" r="5" fill="#fff"/>'; }
      svg.innerHTML = s;
      svg._x = x; svg._m = m; svg._W = W;
    }
    const ro = new ResizeObserver(draw); ro.observe(svg); observers.push(ro);
    const pts = S.real.map(p => p.concat('real')).concat(S.proj.slice(1).map(p => p.concat('proj')));
    function at(clientX) {
      const r = svg.getBoundingClientRect(), m = svg._m; if (!m) return;
      const yr = 2006 + (clientX - r.left - m.l) / (svg._W - m.l - m.r) * 40;
      let best = pts[0]; pts.forEach(p => { if (Math.abs(p[0] - yr) < Math.abs(best[0] - yr)) best = p; });
      hover = best; draw();
      readout.textContent = best[0] + ' : ' + fmt[S.fmt](best[1]) + (best[2] === 'real' ? ' (mesure réelle, arrondie)' : ' (projection imaginée)');
    }
    svg.addEventListener('pointermove', e => at(e.clientX));
    svg.addEventListener('pointerleave', () => { hover = null; draw(); });
    svg.tabIndex = 0;
    let ki = S.real.length - 1;
    svg.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault();
      ki = Math.max(0, Math.min(pts.length - 1, ki + (e.key === 'ArrowRight' ? 1 : -1))); const p = pts[ki];
      hover = p; draw(); readout.textContent = p[0] + ' : ' + fmt[S.fmt](p[1]) + (p[2] === 'real' ? ' (mesure réelle, arrondie)' : ' (projection imaginée)');
    });
  }
  function render(root) {
    observers.splice(0).forEach(o => o.disconnect());
    const S = window.MUSEE.series;
    root.innerHTML = S.map((s, i) => '<figure class="chart" style="--d:' + i + '"><figcaption><h3>' + s.title + '</h3><p>' + s.unit + (s.log ? ' · échelle logarithmique' : '') + '</p></figcaption>' +
      '<div class="fig"><svg role="img" aria-label="' + s.title + '. Utilisez les flèches gauche et droite pour lire les valeurs."></svg></div>' +
      '<p class="readout" aria-live="polite">Survolez ou utilisez les flèches pour lire les valeurs.</p><p class="src">Source : ' + s.source + '. Après 2026 : projection imaginée.</p></figure>').join('');
    root.querySelectorAll('figure').forEach((f, i) => chart(f.querySelector('svg'), S[i], f.querySelector('.readout')));
  }
  return { render };
})();
