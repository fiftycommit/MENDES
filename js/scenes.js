/* Mnémosyne — scènes 3D (Three.js r128).
   Stage : un renderer attaché à un <canvas>, avec rotation au glisser et au clavier.
   Builders : objets procéduraux (aucun modèle externe). */
window.Scenes = (function () {
  const T = window.THREE;
  let ok = !!T;
  if (ok) {
    try {
      const c = document.createElement('canvas');
      ok = !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch (e) { ok = false; }
  }
  const reduced = () => document.documentElement.classList.contains('calm');

  /* ---------- utilitaires ---------- */
  function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
  const texCache = {};
  function glowTex(hex) {
    if (texCache[hex]) return texCache[hex];
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.2, hex); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new T.CanvasTexture(c); texCache[hex] = t; return t;
  }
  function glow(hex, size, opacity) {
    const m = new T.SpriteMaterial({ map: glowTex(hex), color: 0xffffff, transparent: true, opacity: opacity == null ? 1 : opacity, blending: T.AdditiveBlending, depthWrite: false });
    const s = new T.Sprite(m); s.scale.set(size, size, 1); return s;
  }
  function stars(n, r, seed, size) {
    const R = rng(seed || 7), p = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = R() * 2 - 1, th = R() * Math.PI * 2, rr = r * (0.6 + R() * 0.4), s = Math.sqrt(1 - u * u);
      p[i * 3] = rr * s * Math.cos(th); p[i * 3 + 1] = rr * u; p[i * 3 + 2] = rr * s * Math.sin(th);
      const w = 0.6 + R() * 0.4, warm = R() < 0.25;
      col[i * 3] = w; col[i * 3 + 1] = w * (warm ? 0.85 : 0.95); col[i * 3 + 2] = w * (warm ? 0.6 : 1);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    return new T.Points(g, new T.PointsMaterial({ size: size || 0.06, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }));
  }
  function lights(scene, hex) {
    scene.add(new T.HemisphereLight(0xbfd4ff, 0x10132a, 0.7));
    const d = new T.DirectionalLight(0xffffff, 0.9); d.position.set(3, 4, 5); scene.add(d);
    const p = new T.PointLight(new T.Color(hex), 1.4, 20); p.position.set(-3, -1, 3); scene.add(p);
  }

  /* ---------- Stage ---------- */
  class Stage {
    constructor(canvas, opts) {
      opts = opts || {};
      this.canvas = canvas; this.alive = true; this.t = 0;
      this.renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setClearColor(0x000000, 0);
      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(opts.fov || 40, 1, 0.1, 2000);
      this.dist = opts.dist || 0; this.camera.position.set(0, 0, this.dist);
      this.rotX = 0.25; this.rotY = 0; this.vy = opts.spin == null ? 0.25 : opts.spin; this.drag = null;
      this.root = new T.Group(); this.scene.add(this.root);
      if (opts.interactive !== false) this.bindControls();
      this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas);
      this.resize();
      this.loop = this.loop.bind(this); this.last = performance.now();
      requestAnimationFrame(this.loop);
    }
    bindControls() {
      const c = this.canvas;
      c.addEventListener('pointerdown', e => { this.drag = { x: e.clientX, y: e.clientY, ry: this.rotY, rx: this.rotX }; c.setPointerCapture(e.pointerId); this.vyHold = this.vy; this.vy = 0; });
      c.addEventListener('pointermove', e => {
        if (!this.drag) return;
        this.rotY = this.drag.ry + (e.clientX - this.drag.x) * 0.01;
        this.rotX = Math.max(-1.2, Math.min(1.2, this.drag.rx + (e.clientY - this.drag.y) * 0.01));
      });
      const up = () => { if (this.drag) { this.drag = null; this.vy = this.vyHold || 0.25; } };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      c.addEventListener('keydown', e => {
        const k = e.key;
        if (k === 'ArrowLeft') this.rotY -= 0.2; else if (k === 'ArrowRight') this.rotY += 0.2;
        else if (k === 'ArrowUp') this.rotX = Math.max(-1.2, this.rotX - 0.2); else if (k === 'ArrowDown') this.rotX = Math.min(1.2, this.rotX + 0.2);
        else return; e.preventDefault();
      });
    }
    set(obj) {
      while (this.root.children.length) this.root.remove(this.root.children[0]);
      this.obj = obj; if (obj) this.root.add(obj);
      if (obj && obj.userData.lights !== false) lights(this.root, obj.userData.color || '#ffffff');
    }
    action() { if (this.obj && this.obj.userData.action) return this.obj.userData.action(); }
    resize() {
      const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
      this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
      if (this.dist) this.camera.position.z = this.dist * (w < h ? Math.min(1.8, Math.pow(h / w, 0.8)) : 1);
      this.camera.updateProjectionMatrix();
    }
    loop(now) {
      if (!this.alive) return;
      const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
      const calm = reduced();
      this.t += calm ? dt * 0.25 : dt;
      if (!this.drag) this.rotY += this.vy * dt * (calm ? 0.2 : 1);
      this.root.rotation.set(this.rotX, this.rotY, 0);
      if (this.obj && this.obj.userData.update) this.obj.userData.update(this.t, dt);
      if (this.onFrame) this.onFrame(this.t, dt);
      if (this.canvas.isConnected && this.canvas.getClientRects().length && !this.paused) this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(this.loop);
    }
    dispose() {
      this.alive = false; this.ro.disconnect();
      this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); } });
      this.renderer.dispose();
      if (this.renderer.forceContextLoss) this.renderer.forceContextLoss();
      // un canvas dont le contexte est perdu ne peut pas resservir : on le remplace par un clone neuf
      if (this.canvas.parentNode) this.canvas.replaceWith(this.canvas.cloneNode(false));
    }
  }

  /* ---------- builders ---------- */
  const B = {};

  B.earth = function (hex) {
    const g = new T.Group(); g.userData.color = hex;
    const geo = new T.IcosahedronGeometry(1.25, 5), pos = geo.attributes.position, n = pos.count;
    const col = new Float32Array(n * 3), land = new T.Color('#2f9e5f'), land2 = new T.Color('#c9b26b'), sea = new T.Color('#16407a'), ice = new T.Color('#e8f4ff');
    const noise = (x, y, z) => Math.sin(x * 3.1 + Math.sin(y * 2.3)) * Math.cos(y * 2.7 + z * 1.7) + 0.5 * Math.sin(z * 5.3 + x * 4.1) + 0.25 * Math.cos(x * 9.1 - y * 7.7);
    for (let f = 0; f < n; f += 3) {
      let cx = 0, cy = 0, cz = 0;
      for (let k = 0; k < 3; k++) { cx += pos.getX(f + k); cy += pos.getY(f + k); cz += pos.getZ(f + k); }
      cx /= 3; cy /= 3; cz /= 3;
      const v = noise(cx, cy, cz), lat = Math.abs(cy) / 1.25;
      const c = lat > 0.88 ? ice : v > 0.55 ? land2 : v > 0.25 ? land : sea;
      for (let k = 0; k < 3; k++) { col[(f + k) * 3] = c.r; col[(f + k) * 3 + 1] = c.g; col[(f + k) * 3 + 2] = c.b; }
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const planet = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8, metalness: 0.05 }));
    g.add(planet);
    const atmo = new T.Mesh(new T.SphereGeometry(1.36, 48, 48), new T.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.12, side: T.BackSide, blending: T.AdditiveBlending, depthWrite: false }));
    g.add(atmo);
    const clouds = stars(900, 1.42, 11, 0.035); clouds.material.opacity = 0.55; g.add(clouds);
    const ringPts = []; for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2; ringPts.push(new T.Vector3(Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9)); }
    const ring = new T.LineLoop(new T.BufferGeometry().setFromPoints(ringPts), new T.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.5 }));
    ring.rotation.x = 0.4; g.add(ring);
    const moon = glow(hex, 0.5); g.add(moon);
    g.add(stars(500, 18, 3));
    g.userData.update = t => { planet.rotation.y = t * 0.2; clouds.rotation.y = t * 0.26; const a = t * 0.6; moon.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9 * Math.sin(0.4) * -1, Math.sin(a) * 1.9 * Math.cos(0.4)); };
    return g;
  };

  B.helix = function (hex) {
    const g = new T.Group(); g.userData.color = hex;
    const N = 34, pairs = [new T.Color('#ff6f91'), new T.Color('#5aa9ff'), new T.Color('#ffc857'), new T.Color('#4fd18b')];
    const top = new T.Group(), bot = new T.Group(); g.add(top, bot);
    const sph = new T.SphereGeometry(0.075, 12, 12), rod = new T.CylinderGeometry(0.025, 0.025, 1, 8);
    const ptsA = [], ptsB = [];
    for (let i = 0; i < N; i++) {
      const a = i * 0.42, y = (i - N / 2) * 0.13, r = 0.7;
      const A = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), Bv = new T.Vector3(-Math.cos(a) * r, y, -Math.sin(a) * r);
      ptsA.push(A); ptsB.push(Bv);
      const holder = i < N / 2 ? bot : top, c = pairs[i % 4];
      const m1 = new T.Mesh(sph, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 })); m1.position.copy(A);
      const m2 = new T.Mesh(sph, new T.MeshStandardMaterial({ color: pairs[(i + 2) % 4], emissive: pairs[(i + 2) % 4], emissiveIntensity: 0.25 })); m2.position.copy(Bv);
      const rd = new T.Mesh(rod, new T.MeshStandardMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0.55 }));
      rd.position.set(0, y, 0); rd.scale.y = r * 2; rd.rotation.z = Math.PI / 2; rd.rotation.y = -a;
      holder.add(m1, m2, rd);
    }
    const tube = (pts) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 200, 0.035, 8, false), new T.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.35, roughness: 0.4 }));
    const half = Math.floor(N / 2);
    bot.add(tube(ptsA.slice(0, half + 1)), tube(ptsB.slice(0, half + 1)));
    top.add(tube(ptsA.slice(half)), tube(ptsB.slice(half)));
    const flash = glow('#ffffff', 0.1, 0); g.add(flash);
    g.add(stars(400, 16, 5));
    let cut = -1;
    g.userData.action = () => { cut = 0; return 'Cas9 coupe… puis la cellule répare l\'ADN.'; };
    g.userData.update = (t, dt) => {
      g.rotation.y = t * 0.4;
      if (cut >= 0) {
        cut += dt; const k = cut < 1 ? cut : cut < 2 ? 1 : Math.max(0, 3 - cut);
        top.position.y = k * 0.35; bot.position.y = -k * 0.35;
        flash.material.opacity = cut < 0.4 ? cut * 2.5 : cut > 2 && cut < 2.6 ? (2.6 - cut) * 1.6 : 0;
        flash.scale.setScalar(0.4 + k * 1.6);
        if (cut > 3) { cut = -1; top.position.y = bot.position.y = 0; }
      }
    };
    return g;
  };

  B.brain = function (hex) {
    const g = new T.Group(); g.userData.color = hex;
    const R = rng(42), N = 360, P = [];
    while (P.length < N) {
      const v = new T.Vector3(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1);
      const e = (v.x * v.x) / 1 + (v.y * v.y) / 0.62 + (v.z * v.z) / 0.8;
      if (e < 1 && e > 0.55 && Math.abs(v.x) > 0.05) P.push(v.multiplyScalar(1.5));
    }
    const pos = new Float32Array(N * 3); P.forEach((p, i) => { pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; });
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.add(new T.Points(pg, new T.PointsMaterial({ color: hex, size: 0.07, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false })));
    const edges = [];
    for (let i = 0; i < N; i++) {
      const d = P.map((q, j) => [j, P[i].distanceToSquared(q)]).filter(x => x[0] !== i && Math.sign(P[x[0]].x) === Math.sign(P[i].x)).sort((a, b) => a[1] - b[1]);
      for (let k = 0; k < 3; k++) if (d[k] && d[k][0] > i) edges.push([i, d[k][0]]);
    }
    const lp = new Float32Array(edges.length * 6);
    edges.forEach((e, i) => { lp.set([P[e[0]].x, P[e[0]].y, P[e[0]].z, P[e[1]].x, P[e[1]].y, P[e[1]].z], i * 6); });
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3));
    g.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.28, blending: T.AdditiveBlending, depthWrite: false })));
    const pulses = [];
    for (let i = 0; i < 40; i++) { const s = glow('#ffffff', 0.22, 0.9); g.add(s); pulses.push({ s, e: edges[Math.floor(R() * edges.length)], k: R(), v: 0.6 + R() }); }
    const core = glow(hex, 2.6, 0.25); g.add(core);
    g.add(stars(400, 16, 9));
    g.userData.update = (t, dt) => {
      pulses.forEach(p => {
        p.k += dt * p.v;
        if (p.k > 1) { p.k = 0; const nx = edges.filter(e => e[0] === p.e[1] || e[1] === p.e[1]); p.e = nx.length ? nx[Math.floor(R() * nx.length)] : edges[Math.floor(R() * edges.length)]; }
        p.s.position.lerpVectors(P[p.e[0]], P[p.e[1]], p.k);
      });
      core.material.opacity = 0.18 + 0.08 * Math.sin(t * 2);
    };
    return g;
  };

  const diskShader = (inner, outer, hex) => new T.ShaderMaterial({
    transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { t: { value: 0 }, c: { value: new T.Color(hex) }, ri: { value: inner }, ro: { value: outer } },
    vertexShader: 'varying vec3 vp; void main(){ vp = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float t; uniform vec3 c; uniform float ri; uniform float ro; varying vec3 vp;' +
      'void main(){ float r = length(vp.xy); float a = atan(vp.y, vp.x); float k = (r-ri)/(ro-ri);' +
      'float sw = 0.55 + 0.45*sin(a*7.0 - t*2.2 + r*9.0) * sin(a*3.0 + t*1.3 - r*4.0);' +
      'float fall = pow(1.0-k, 1.6) * smoothstep(0.0, 0.08, k);' +
      'vec3 hot = mix(vec3(1.0,0.97,0.88), c, smoothstep(0.0,0.6,k));' +
      'float dop = 0.65 + 0.45*cos(a);' +
      'gl_FragColor = vec4(hot * sw * dop * 1.4, fall * sw); }'
  });
  B.blackhole = function (hex) {
    const g = new T.Group(); g.userData.color = '#ffb36b'; g.userData.lights = false;
    g.add(new T.Mesh(new T.SphereGeometry(0.95, 48, 48), new T.MeshBasicMaterial({ color: 0x000000 })));
    const diskMat = diskShader(1.25, 3.3, '#ff9a3d');
    const disk = new T.Mesh(new T.RingGeometry(1.25, 3.3, 160, 12), diskMat); disk.rotation.x = -Math.PI / 2 + 0.18; g.add(disk);
    const haloMat = diskShader(1.0, 1.75, '#ffcf8a');
    const halo = new T.Mesh(new T.RingGeometry(1.0, 1.75, 128, 6), haloMat); g.add(halo);
    const ring = new T.Mesh(new T.TorusGeometry(1.0, 0.018, 8, 128), new T.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0.9, blending: T.AdditiveBlending })); g.add(ring);
    g.add(stars(1200, 30, 13, 0.08));
    g.userData.update = t => {
      diskMat.uniforms.t.value = t; haloMat.uniforms.t.value = t * 1.3;
      const cam = g.parent && g.parent.parent; // le halo et l'anneau photonique font toujours face à la caméra
      if (cam) { const inv = new T.Quaternion(); g.getWorldQuaternion(inv); inv.invert(); halo.quaternion.copy(inv); ring.quaternion.copy(inv); }
    };
    return g;
  };

  B.web = function (hex) {
    const g = new T.Group(); g.userData.color = hex;
    const R = rng(77);
    g.add(new T.Mesh(new T.SphereGeometry(1.3, 32, 32), new T.MeshStandardMaterial({ color: '#141a3d', roughness: 0.9, transparent: true, opacity: 0.85 })));
    const wire = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(1.32, 2)), new T.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.12 })); g.add(wire);
    const nodes = [];
    for (let i = 0; i < 46; i++) { const u = R() * 2 - 1, th = R() * Math.PI * 2, s = Math.sqrt(1 - u * u); const v = new T.Vector3(s * Math.cos(th), u * 0.85, s * Math.sin(th)).normalize().multiplyScalar(1.33); nodes.push(v); const d = glow(hex, 0.22); d.position.copy(v); g.add(d); }
    const arcs = [];
    for (let i = 0; i < 70; i++) {
      const a = nodes[Math.floor(R() * nodes.length)], b = nodes[Math.floor(R() * nodes.length)]; if (a === b) continue;
      const mid = a.clone().add(b).multiplyScalar(0.5); const lift = 1.33 + a.distanceTo(b) * 0.45; mid.normalize().multiplyScalar(lift);
      const curve = new T.QuadraticBezierCurve3(a, mid, b);
      g.add(new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(40)), new T.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.35, blending: T.AdditiveBlending })));
      const dot = glow('#ffffff', 0.12, 0.95); g.add(dot); arcs.push({ curve, dot, k: R(), v: 0.15 + R() * 0.3 });
    }
    g.add(stars(400, 16, 21));
    g.userData.update = (t, dt) => { arcs.forEach(a => { a.k = (a.k + dt * a.v) % 1; a.dot.position.copy(a.curve.getPoint(a.k)); }); };
    return g;
  };

  B.graphene = function (hex) {
    const g = new T.Group(); g.userData.color = hex;
    const atoms = [], a = 0.26, Rr = 2.1;
    for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) {
      const x = a * 1.5 * i, y = a * Math.sqrt(3) * (j + (i % 2 ? 0.5 : 0));
      [[x, y], [x + a, y]].forEach(p => { if (Math.hypot(p[0], p[1]) < Rr) atoms.push(new T.Vector3(p[0], p[1], 0)); });
    }
    // dédoublonnage + liaisons par distance
    const uniq = []; atoms.forEach(p => { if (!uniq.some(q => q.distanceToSquared(p) < 0.001)) uniq.push(p); });
    const bonds = []; for (let i = 0; i < uniq.length; i++) for (let j = i + 1; j < uniq.length; j++) { const d = uniq[i].distanceTo(uniq[j]); if (d > a * 0.9 && d < a * 1.1) bonds.push([i, j]); }
    const mesh = new T.InstancedMesh(new T.SphereGeometry(0.055, 10, 10), new T.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.4, metalness: 0.4, roughness: 0.3 }), uniq.length);
    g.add(mesh);
    const lp = new Float32Array(bonds.length * 6), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3));
    const lines = new T.LineSegments(lg, new T.LineBasicMaterial({ color: '#ffe2cf', transparent: true, opacity: 0.6 })); g.add(lines);
    const dummy = new T.Object3D(), cur = uniq.map(p => p.clone());
    g.rotation.x = -0.9;
    g.add(stars(400, 16, 31));
    g.userData.update = t => {
      cur.forEach((p, i) => { const o = uniq[i]; p.z = 0.18 * Math.sin(o.x * 2.2 + t * 1.6) * Math.cos(o.y * 1.8 - t * 1.1); dummy.position.copy(p); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); });
      mesh.instanceMatrix.needsUpdate = true;
      bonds.forEach((b, i) => { const p = cur[b[0]], q = cur[b[1]]; lp[i * 6] = p.x; lp[i * 6 + 1] = p.y; lp[i * 6 + 2] = p.z; lp[i * 6 + 3] = q.x; lp[i * 6 + 4] = q.y; lp[i * 6 + 5] = q.z; });
      lg.attributes.position.needsUpdate = true;
    };
    return g;
  };

  B.tokamak = function (hex) {
    const g = new T.Group(); g.userData.color = hex;
    const R0 = 1.5, r0 = 0.55;
    const vessel = new T.Mesh(new T.TorusGeometry(R0, r0, 32, 96), new T.MeshStandardMaterial({ color: '#8aa0c8', metalness: 0.85, roughness: 0.35, transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false }));
    vessel.rotation.x = Math.PI / 2; g.add(vessel);
    for (let i = 0; i < 18; i++) {
      const coil = new T.Mesh(new T.TorusGeometry(r0 + 0.16, 0.05, 8, 32), new T.MeshStandardMaterial({ color: '#c6862f', metalness: 0.9, roughness: 0.3 }));
      const a = i / 18 * Math.PI * 2; coil.position.set(Math.cos(a) * R0, 0, Math.sin(a) * R0); coil.rotation.y = -a; g.add(coil);
    }
    g.add(new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 2.2, 32), new T.MeshStandardMaterial({ color: '#3c4a6e', metalness: 0.8, roughness: 0.4 })));
    const N = 1400, P = new Float32Array(N * 3), C = new Float32Array(N * 3), R = rng(5), ph = [];
    for (let i = 0; i < N; i++) { ph.push([R() * Math.PI * 2, R() * Math.PI * 2, 0.05 + R() * 0.32, 0.5 + R()]); const c = new T.Color().setHSL(0.9 - R() * 0.12, 1, 0.65); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(P, 3)); pg.setAttribute('color', new T.BufferAttribute(C, 3));
    g.add(new T.Points(pg, new T.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
    const glowRing = []; for (let i = 0; i < 12; i++) { const s = glow('#ff7ad9', 1.1, 0.25); const a = i / 12 * Math.PI * 2; s.position.set(Math.cos(a) * R0, 0, Math.sin(a) * R0); g.add(s); glowRing.push(s); }
    g.add(stars(400, 16, 41));
    g.rotation.x = 0.5;
    g.userData.update = (t) => {
      for (let i = 0; i < N; i++) {
        const p = ph[i], u = p[0] + t * 0.9 * p[3], v = p[1] + t * 3.2 * p[3], rr = p[2];
        P[i * 3] = (R0 + rr * Math.cos(v)) * Math.cos(u); P[i * 3 + 1] = rr * Math.sin(v); P[i * 3 + 2] = (R0 + rr * Math.cos(v)) * Math.sin(u);
      }
      pg.attributes.position.needsUpdate = true;
      glowRing.forEach((s, i) => { s.material.opacity = 0.18 + 0.1 * Math.sin(t * 3 + i); });
    };
    return g;
  };

  B.jwst = function () {
    const g = new T.Group(); g.userData.color = '#ffd27a';
    const gold = new T.MeshStandardMaterial({ color: '#f2c45a', metalness: 0.45, roughness: 0.3, emissive: '#6b4500', emissiveIntensity: 0.55 });
    const hex = new T.CylinderGeometry(0.3, 0.3, 0.05, 6);
    const mirror = new T.Group(), left = new T.Group(), right = new T.Group(); g.add(mirror); mirror.add(left, right);
    const w = 0.3 * Math.sqrt(3) + 0.02, cells = [];
    // grille hexagonale à sommets pointus vers le haut : 3 anneaux moins le centre = 18 segments
    for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) {
      const s = -q - r; if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) > 2 || (q === 0 && r === 0)) continue;
      const x = w * (q + r / 2), y = 0.47 * r;
      cells.push([x, y]);
    }
    cells.forEach(([x, y]) => {
      const m = new T.Mesh(hex, gold); m.rotation.x = Math.PI / 2;
      if (x > w * 1.2) { m.position.set(x - w * 1.25, y, 0); right.add(m); }
      else if (x < -w * 1.2) { m.position.set(x + w * 1.25, y, 0); left.add(m); }
      else { m.position.set(x, y, 0); mirror.add(m); }
    });
    left.position.x = -w * 1.25; right.position.x = w * 1.25;
    const strutMat = new T.MeshStandardMaterial({ color: '#c9d1e6', metalness: 0.6, roughness: 0.4 });
    const sec = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.04, 6), gold); sec.rotation.x = Math.PI / 2; sec.position.z = 1.5; mirror.add(sec);
    [[0, 1.1], [-0.95, -0.55], [0.95, -0.55]].forEach(([x, y]) => {
      const a = new T.Vector3(x, y, 0.05), b = new T.Vector3(0, 0, 1.5), len = a.distanceTo(b);
      const st = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, len, 6), strutMat); st.position.copy(a).add(b).multiplyScalar(0.5); st.lookAt(b); st.rotateX(Math.PI / 2); mirror.add(st);
    });
    const shield = new T.Group(); g.add(shield);
    const shape = new T.Shape(); shape.moveTo(-2.4, 0); shape.lineTo(-1.2, 1.2); shape.lineTo(1.2, 1.2); shape.lineTo(2.4, 0); shape.lineTo(1.2, -1.2); shape.lineTo(-1.2, -1.2); shape.closePath();
    for (let i = 0; i < 5; i++) { const l = new T.Mesh(new T.ShapeGeometry(shape), new T.MeshStandardMaterial({ color: i % 2 ? '#c7a9e8' : '#e3d6f5', metalness: 0.7, roughness: 0.3, side: T.DoubleSide, transparent: true, opacity: 0.85 })); l.rotation.x = -Math.PI / 2; l.position.y = -1.35 - i * 0.07; l.scale.setScalar(1 - i * 0.04); shield.add(l); }
    mirror.position.y = 0.1;
    g.add(stars(800, 20, 51));
    let k = 0, target = 1;
    const setFold = f => { left.rotation.y = -f * 1.9; right.rotation.y = f * 1.9; shield.scale.set(1 - f * 0.75, 1, 1 - f * 0.75); sec.position.z = 1.5 - f * 1.0; };
    g.userData.action = () => { target = target === 1 ? 0 : 1; return target === 1 ? 'Déploiement terminé : 18 segments alignés.' : 'Repliage pour tenir sous la coiffe d\'Ariane 5.'; };
    g.userData.update = (t, dt) => { k += (target - k) * Math.min(1, dt * 1.8); setFold(1 - k); };
    k = 0; target = 1;
    return g;
  };

  B.sail = function (hex) {
    const g = new T.Group(); g.userData.color = hex || '#5aa9ff';
    const geo = new T.RingGeometry(0.05, 1.6, 64, 16), base = geo.attributes.position.array.slice();
    const sail = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#dfe9ff', metalness: 0.4, roughness: 0.25, side: T.DoubleSide, emissive: '#2a4a9a', emissiveIntensity: 0.45 }));
    sail.rotation.x = -Math.PI / 2.3; g.add(sail);
    const chip = new T.Mesh(new T.BoxGeometry(0.12, 0.02, 0.12), new T.MeshStandardMaterial({ color: '#ffc857', metalness: 0.8, roughness: 0.2 })); chip.position.y = 0.03; g.add(chip);
    const beam = new T.Mesh(new T.CylinderGeometry(1.4, 0.05, 6, 32, 1, true), new T.MeshBasicMaterial({ color: '#7af3ff', transparent: true, opacity: 0.08, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false }));
    beam.position.y = -3.2; g.add(beam);
    const prox = glow('#ffb36b', 1.6); prox.position.set(2.5, 3.2, -6); g.add(prox);
    const N = 600, P = new Float32Array(N * 3), R = rng(61); for (let i = 0; i < N; i++) { P[i * 3] = (R() - 0.5) * 20; P[i * 3 + 1] = (R() - 0.5) * 30; P[i * 3 + 2] = (R() - 0.5) * 20; }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(P, 3));
    g.add(new T.Points(sg, new T.PointsMaterial({ color: '#ffffff', size: 0.05, transparent: true, opacity: 0.8 })));
    g.userData.update = (t, dt) => {
      const a = geo.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) { const x = base[i], y = base[i + 1], r = Math.hypot(x, y); a[i + 2] = Math.sin(r * 4 - t * 3) * 0.04 * r + r * r * 0.06; }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
      for (let i = 1; i < P.length; i += 3) { P[i] -= dt * 6; if (P[i] < -15) P[i] += 30; }
      sg.attributes.position.needsUpdate = true;
      beam.material.opacity = 0.06 + 0.03 * Math.sin(t * 8);
    };
    return g;
  };

  /* ---------- Fond partagé : distorsion temporelle, rotonde, ambiance ---------- */
  function Background(canvas, wings, handlers) {
    const st = new Stage(canvas, { fov: 60, interactive: false, spin: 0, dist: 0 });
    st.rotX = 0; st.rotY = 0;
    const cam = st.camera; const scenes = {}; let mode = null;

    /* -- warp : étoiles étirées -- */
    (function () {
      const s = new T.Group(), N = 1800, R = rng(99);
      const P = new Float32Array(N * 6), C = new Float32Array(N * 6), data = [];
      for (let i = 0; i < N; i++) {
        const a = R() * Math.PI * 2, r = 1.5 + Math.pow(R(), 0.6) * 40; data.push([Math.cos(a) * r, Math.sin(a) * r, -R() * 900]);
        const c = new T.Color().setHSL(R() < 0.5 ? 0.52 : 0.12, 0.9, 0.6 + R() * 0.3);
        C.set([c.r, c.g, c.b, c.r * 0.1, c.g * 0.1, c.b * 0.2], i * 6);
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('color', new T.BufferAttribute(C, 3));
      s.add(new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
      const core = glow('#7af3ff', 30, 0.5); core.position.z = -300; s.add(core);
      s.userData = { speed: 30, target: 30, update(t, dt) {
        this.speed += (this.target - this.speed) * Math.min(1, dt * 1.5);
        const sp = reduced() ? Math.min(this.speed, 40) : this.speed;
        for (let i = 0; i < N; i++) {
          const d = data[i]; d[2] += sp * dt * 8; if (d[2] > 5) d[2] -= 900;
          const len = Math.max(0.5, sp * 0.25);
          P.set([d[0], d[1], d[2], d[0], d[1], d[2] - len], i * 6);
        }
        geo.attributes.position.needsUpdate = true;
        core.material.opacity = Math.min(0.9, 0.2 + sp / 400);
        s.rotation.z += dt * 0.05 * (sp / 100);
      } };
      scenes.warp = s;
    })();

    /* -- hall : rotonde aux six portails -- */
    const portals = [];
    (function () {
      const s = new T.Group();
      s.add(new T.HemisphereLight(0x9fb7ff, 0x0a0d20, 0.6));
      const dl = new T.DirectionalLight(0xffffff, 0.5); dl.position.set(4, 10, 6); s.add(dl);
      const floor = new T.Mesh(new T.CircleGeometry(16, 96), new T.MeshStandardMaterial({ color: '#0a0f2c', metalness: 0.7, roughness: 0.45 }));
      floor.rotation.x = -Math.PI / 2; s.add(floor);
      [3.2, 5.6, 10.5, 13].forEach((r, i) => { const m = new T.Mesh(new T.RingGeometry(r, r + 0.03, 128), new T.MeshBasicMaterial({ color: i === 0 ? '#ffd27a' : '#3b4c8f', transparent: true, opacity: i === 0 ? 0.7 : 0.35 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.01; s.add(m); });
      // frise circulaire : 41 années, or pour le passé réel, cyan pour le futur imaginé
      for (let y = 2006; y <= 2046; y++) {
        const a = (y - 2006) / 41 * Math.PI * 2 - Math.PI / 2, real = y <= 2026, big = y % 10 === 6;
        const tick = new T.Mesh(new T.BoxGeometry(0.06, big ? 0.5 : 0.22, 0.06), new T.MeshBasicMaterial({ color: real ? '#ffd27a' : '#7af3ff' }));
        tick.position.set(Math.cos(a) * 3.6, (big ? 0.25 : 0.11), Math.sin(a) * 3.6); s.add(tick);
      }
      // chronosphère
      const chrono = new T.Group(); chrono.position.y = 2.6; s.add(chrono);
      const ico = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(1.15, 1)), new T.LineBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.85 })); chrono.add(ico);
      const ico2 = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(0.75, 0)), new T.LineBasicMaterial({ color: '#7af3ff', transparent: true, opacity: 0.9 })); chrono.add(ico2);
      chrono.add(glow('#ffe6a8', 3.2, 0.55));
      const r1 = new T.Mesh(new T.TorusGeometry(1.6, 0.012, 6, 128), new T.MeshBasicMaterial({ color: '#7af3ff' })); chrono.add(r1);
      const r2 = new T.Mesh(new T.TorusGeometry(1.85, 0.012, 6, 128), new T.MeshBasicMaterial({ color: '#ffd27a' })); chrono.add(r2);
      const hit = new T.Mesh(new T.SphereGeometry(1.3, 12, 12), new T.MeshBasicMaterial({ visible: false })); hit.userData.kind = 'chrono'; chrono.add(hit);
      const beam = new T.Mesh(new T.CylinderGeometry(0.6, 1.2, 2.6, 32, 1, true), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.06, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false })); beam.position.y = 1.3; s.add(beam);
      // portails
      wings.forEach((w, i) => {
        const a = i / wings.length * Math.PI * 2, R = 9;
        const p = new T.Group(); p.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); p.lookAt(p.position.x * 2, 0, p.position.z * 2);
        const col = new T.Color(w.color);
        const mat = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7, metalness: 0.5, roughness: 0.3 });
        const arch = new T.Mesh(new T.TorusGeometry(1.5, 0.09, 12, 64, Math.PI), mat); arch.position.y = 2.4; p.add(arch);
        [-1.5, 1.5].forEach(x => { const pil = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 2.4, 12), mat); pil.position.set(x, 1.2, 0); p.add(pil); });
        const sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
          uniforms: { t: { value: 0 }, c: { value: col }, h: { value: 0 } },
          vertexShader: 'varying vec2 vu; void main(){ vu = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
          fragmentShader: 'uniform float t; uniform vec3 c; uniform float h; varying vec2 vu; void main(){ vec2 p = vu-0.5; float r = length(p); float a = atan(p.y,p.x);' +
            'float sw = 0.5+0.5*sin(a*5.0 + r*22.0 - t*3.0); float v = (0.25 + 0.55*sw*(1.0-r*1.6)) * (0.55 + h*0.6); gl_FragColor = vec4(c*v + vec3(0.15)*h, v*0.9); }' });
        const surf = new T.Group();
        const rect = new T.Mesh(new T.PlaneGeometry(3, 2.4), sm); rect.position.y = 1.2; surf.add(rect);
        const top = new T.Mesh(new T.CircleGeometry(1.5, 48, 0, Math.PI), sm); top.position.y = 2.4; surf.add(top);
        surf.children.forEach(m => { m.userData.kind = 'portal'; m.userData.wing = w.id; });
        p.add(surf);
        const halo = glow(w.color, 5, 0.35); halo.position.set(0, 2, -0.8); p.add(halo);
        const ped = new T.Mesh(new T.CylinderGeometry(2.1, 2.3, 0.12, 6), new T.MeshStandardMaterial({ color: '#141b44', metalness: 0.8, roughness: 0.3 })); ped.position.y = 0.06; p.add(ped);
        s.add(p);
        portals.push({ id: w.id, group: p, mat: sm, angle: a, label: new T.Vector3(p.position.x, 4.4, p.position.z) });
      });
      // poussière
      const N = 700, P = new Float32Array(N * 3), R = rng(8); for (let i = 0; i < N; i++) { const a = R() * Math.PI * 2, r = R() * 14; P[i * 3] = Math.cos(a) * r; P[i * 3 + 1] = R() * 9; P[i * 3 + 2] = Math.sin(a) * r; }
      const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(P, 3));
      s.add(new T.Points(dg, new T.PointsMaterial({ color: '#ffe8b0', size: 0.05, transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending })));
      s.add(stars(1500, 60, 17, 0.25));
      s.userData = { update(t, dt) {
        ico.rotation.y = t * 0.2; ico.rotation.x = t * 0.1; ico2.rotation.y = -t * 0.35; r1.rotation.x = t * 0.5; r2.rotation.y = t * 0.4; r2.rotation.x = 1.2;
        portals.forEach(p => { p.mat.uniforms.t.value = t; p.mat.uniforms.h.value += ((p.hover ? 1 : 0) - p.mat.uniforms.h.value) * Math.min(1, dt * 6); });
        for (let i = 1; i < P.length; i += 3) { P[i] += dt * 0.15; if (P[i] > 9) P[i] = 0; }
        dg.attributes.position.needsUpdate = true;
        if (spinBurst > 0) { spinBurst -= dt; chrono.rotation.y += dt * spinBurst * 8; }
      } };
      s.userData.chrono = chrono;
      scenes.hall = s;
    })();
    let spinBurst = 0;

    /* -- ambiance de salle : particules teintées -- */
    (function () {
      const s = new T.Group(), N = 900, P = new Float32Array(N * 3), R = rng(4);
      for (let i = 0; i < N; i++) { P[i * 3] = (R() - 0.5) * 60; P[i * 3 + 1] = (R() - 0.5) * 40; P[i * 3 + 2] = -R() * 40 - 2; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3));
      const mat = new T.PointsMaterial({ color: '#ffffff', size: 0.12, transparent: true, opacity: 0.7, depthWrite: false, blending: T.AdditiveBlending });
      s.add(new T.Points(g, mat));
      const big = []; for (let i = 0; i < 6; i++) { const gl = glow('#ffffff', 18, 0.08); gl.position.set((R() - 0.5) * 40, (R() - 0.5) * 24, -25 - R() * 10); s.add(gl); big.push(gl); }
      s.userData = { setColor(hex) { mat.color.set(hex); big.forEach(b => b.material.color.set(hex)); }, update(t, dt) {
        for (let i = 1; i < P.length; i += 3) { P[i] += dt * 0.4; if (P[i] > 20) P[i] = -20; }
        g.attributes.position.needsUpdate = true; s.rotation.y = Math.sin(t * 0.05) * 0.1;
      } };
      scenes.ambient = s;
    })();

    Object.values(scenes).forEach(s => { s.visible = false; st.scene.add(s); });

    // caméra de la rotonde
    const hall = { angle: 0, targetAngle: null, drag: null, fly: null, auto: true };
    const ray = new T.Raycaster(), mouse = new T.Vector2();
    function hallCam(dt) {
      if (hall.fly) {
        hall.fly.k = Math.min(1, hall.fly.k + dt / 1.6);
        const e = hall.fly.k < 0.5 ? 4 * hall.fly.k ** 3 : 1 - (-2 * hall.fly.k + 2) ** 3 / 2;
        cam.position.lerpVectors(hall.fly.from, hall.fly.to, e);
        cam.lookAt(hall.fly.look); cam.fov = 52 - e * 20; cam.updateProjectionMatrix();
        if (hall.fly.k >= 1 && hall.fly.done) { const d = hall.fly.done; hall.fly.done = null; d(); }
        return;
      }
      if (hall.targetAngle != null) {
        let d = hall.targetAngle - hall.angle; d = Math.atan2(Math.sin(d), Math.cos(d));
        hall.angle += d * Math.min(1, dt * 3); if (Math.abs(d) < 0.002) hall.targetAngle = null;
      } else if (hall.auto && !hall.drag) hall.angle += dt * (reduced() ? 0.01 : 0.05);
      const R = 19; cam.position.set(Math.sin(hall.angle) * R, 6.5, Math.cos(hall.angle) * R);
      cam.lookAt(0, 1.6, 0); if (cam.fov !== 52) { cam.fov = 52; cam.updateProjectionMatrix(); }
    }
    st.onFrame = (t, dt) => {
      const s = scenes[mode]; if (!s) return;
      if (mode === 'hall') hallCam(dt);
      else if (mode === 'warp') { cam.position.set(0, 0, 5); cam.lookAt(0, 0, -100); }
      else { cam.position.set(0, 0, 10); cam.lookAt(0, 0, 0); }
      s.userData.update(t, dt);
      if (mode === 'hall' && handlers.onProject) handlers.onProject(project);
    };
    function project(id) {
      const p = portals.find(x => x.id === id); const v = p.label.clone().project(cam);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, visible: v.z < 1 && v.z > -1, depth: v.z };
    }
    function pick(e) {
      const r = canvas.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(mouse, cam); const hits = ray.intersectObjects(scenes.hall.children, true);
      const h = hits.find(x => x.object.userData.kind); return h ? h.object.userData : null;
    }
    canvas.addEventListener('pointerdown', e => { if (mode !== 'hall' || hall.fly) return; hall.drag = { x: e.clientX, a: hall.angle, moved: false }; });
    canvas.addEventListener('pointermove', e => {
      if (mode !== 'hall') return;
      if (hall.drag) { const dx = e.clientX - hall.drag.x; if (Math.abs(dx) > 4) hall.drag.moved = true; hall.angle = hall.drag.a - dx * 0.006; hall.targetAngle = null; }
      const u = pick(e); portals.forEach(p => p.hover = !!(u && u.kind === 'portal' && u.wing === p.id)); canvas.style.cursor = u ? 'pointer' : 'grab';
    });
    window.addEventListener('pointerup', e => {
      if (mode !== 'hall' || !hall.drag) return; const moved = hall.drag.moved; hall.drag = null; if (moved) return;
      const u = pick(e); if (!u) return;
      if (u.kind === 'portal' && handlers.onPortal) handlers.onPortal(u.wing);
      if (u.kind === 'chrono') { spinBurst = 1.5; if (handlers.onChrono) handlers.onChrono(); }
    });

    return {
      stage: st,
      mode(m) {
        mode = m; Object.keys(scenes).forEach(k => scenes[k].visible = k === m);
        if (m === 'hall') { hall.fly = null; cam.fov = 52; cam.updateProjectionMatrix(); }
      },
      warpSpeed(v) { scenes.warp.userData.target = v; },
      ambient(hex) { scenes.ambient.userData.setColor(hex); },
      focusPortal(id) { const p = portals.find(x => x.id === id); if (!p) return; hall.targetAngle = p.angle; portals.forEach(q => q.hover = q === p); },
      hover(id) { portals.forEach(q => q.hover = q.id === id); },
      flyInto(id, done) {
        const p = portals.find(x => x.id === id); if (!p) return done();
        if (reduced()) return done();
        const look = new T.Vector3(p.group.position.x, 1.8, p.group.position.z);
        const to = look.clone().multiplyScalar(0.8); to.y = 1.8;
        hall.fly = { k: 0, from: cam.position.clone(), to, look, done };
      },
      spin() { spinBurst = 1.5; }
    };
  }

  return { ok, Stage, builders: B, Background, rng };
})();
