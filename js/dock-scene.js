// The docking scene: SYK kinase with its inhibitor, from PDB entry 4YJR unless opts.data gives another.
// opts.surface draws the protein as a white molecular surface with a blue pocket that turns to glass on zoom.
// opts.path is where the inhibitor starts, relative to the pocket.
// DockScene(canvas) returns { pose(options), labels(), size(w, h) }.
function DockScene(canvas, opts = {}) {
  const T = THREE, D = opts.data || window.SYK, V = (a) => new T.Vector3(a[0], a[1], a[2]);
  const mix = (a, b, k) => a + (b - a) * k, ss = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.keep });
  gl.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 600), world = new T.Group(), prot = new T.Group();
  scene.add(world); world.add(prot); scene.fog = new T.Fog(0x060914, 118, 215);
  scene.add(new T.HemisphereLight(0xdfe8ff, 0x101a3a, .75));
  const key = new T.DirectionalLight(0xffffff, .85); key.position.set(-40, 70, 90); scene.add(key);
  const rim = new T.DirectionalLight(0xf6c636, .45); rim.position.set(70, 10, -50); scene.add(rim);

  // Ribbon
  const lin = h => new T.Color(h).convertSRGBToLinear();
  const COL = { H: lin(0x3f74f2), E: lin(0x25b183), C: lin(0x8d9abb) }, SUB = 8, N = 12;
  const ribbon = new T.Group(); prot.add(ribbon); const chains = []; let cur = [];
  D.res.forEach((r, i) => { if (i && V(r.slice(1)).distanceTo(V(D.res[i - 1].slice(1))) > 4.3) { chains.push(cur); cur = []; } cur.push(r); }); chains.push(cur);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .08, side: T.DoubleSide });
  for (const c of chains) {
    if (c.length < 3) continue;
    const n = c.length, P = c.map(r => V(r.slice(1))), sm = P.map((p, i) => c[i][7] === 'E' && i && i < n - 1 ? p.clone().multiplyScalar(2).add(P[i - 1]).add(P[i + 1]).multiplyScalar(.25) : p);
    const O = []; c.forEach((r, i) => { const t = sm[Math.min(n - 1, i + 1)].clone().sub(sm[Math.max(0, i - 1)]).normalize(), o = V(r.slice(4)); o.addScaledVector(t, -o.dot(t)).normalize(); if (i && o.dot(O[i - 1]) < 0) o.negate(); O.push(o); });
    const curve = new T.CatmullRomCurve3(sm, false, 'centripetal'), pos = [], col = [], idx = [], M = (n - 1) * SUB;
    const dims = i => { const s = c[i][7]; return s === 'H' ? [1.45, .3] : s === 'E' ? [1.3, .3] : [.34, .34]; };
    for (let k = 0; k <= M; k++) {
      const u = k / SUB, i = Math.min(n - 1, Math.round(u)), a = Math.min(n - 2, Math.floor(u)), f = u - a, p = curve.getPoint(k / M), t = curve.getTangent(k / M);
      const w = O[a].clone().lerp(O[a + 1], f); w.addScaledVector(t, -w.dot(t)).normalize(); const h = t.clone().cross(w);
      const d0 = dims(a), d1 = dims(a + 1), q = ss(.25, .75, f); let W = mix(d0[0], d1[0], q), H = mix(d0[1], d1[1], q);
      if (c[a][7] === 'E' && (a + 1 >= n || c[a + 1][7] !== 'E')) { W = mix(2.3, .34, f); H = .3; }
      for (let j = 0; j < N; j++) { const g = j / N * Math.PI * 2, x = Math.cos(g), y = Math.sin(g), v = p.clone().addScaledVector(w, W * Math.sign(x) * Math.pow(Math.abs(x), .7)).addScaledVector(h, H * Math.sign(y) * Math.pow(Math.abs(y), .7)); pos.push(v.x, v.y, v.z); const K = COL[c[i][7]]; col.push(K.r, K.g, K.b); if (k < M) { const A = k * N + j, B = k * N + (j + 1) % N; idx.push(A, B, A + N, B, B + N, A + N); } }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); ribbon.add(new T.Mesh(g, mat));
  }

  // Ball-and-stick models
  const ball = new T.SphereGeometry(1, 20, 14), rod = new T.CylinderGeometry(1, 1, 1, 12), up = new T.Vector3(0, 1, 0);
  const paint = (c, o) => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(o ? o.emissive : 0), roughness: .35, metalness: .1 });
  const LM = { C: paint(0xf6c636, { emissive: 0x4a3500 }), N: paint(0x9db8ff, { emissive: 0x16265a }), O: paint(0xff6b5e, { emissive: 0x4a100a }) }, SM = { C: paint(0xd7deee), N: paint(0x9db8ff), O: paint(0xff6b5e) };
  const stick = (a, b, r, m) => { const s = new T.Mesh(rod, m), d = b.clone().sub(a); s.position.copy(a).addScaledVector(d, .5); s.quaternion.setFromUnitVectors(up, d.clone().normalize()); s.scale.set(r, d.length(), r); return s; };
  const model = (atoms, bonds, r, br, M, off) => { const g = new T.Group(), P = atoms.map(a => V(a).sub(off)); atoms.forEach((a, i) => { const s = new T.Mesh(ball, M[a[3]] || M.C); s.position.copy(P[i]); s.scale.setScalar(r); g.add(s); }); for (const [i, j] of bonds) { const m = P[i].clone().lerp(P[j], .5); g.add(stick(P[i], m, br, M[atoms[i][3]] || M.C), stick(m, P[j], br, M[atoms[j][3]] || M.C)); } return g; };
  const home = D.lig.reduce((s, a) => s.add(V(a)), new T.Vector3()).multiplyScalar(1 / D.lig.length);
  const lig = model(D.lig, D.lb, .52, .24, LM, home); world.add(lig);
  const sides = new T.Group(); D.side.forEach(s => sides.add(model(s.a, s.b, .27, .17, SM, new T.Vector3()))); prot.add(sides);

  // Hydrogen bonds, drawn as short dashes
  const bm = new T.MeshBasicMaterial({ color: 0xffffff }), bonds = D.hb.map(h => { const a = V(D.lig[h[0]]), b = V(h[1]), g = new T.Group(), n = 6; for (let i = 0; i < n; i++) g.add(stick(a.clone().lerp(b, .14 + .76 * i / n), a.clone().lerp(b, .14 + .76 * (i + .55) / n), .1, bm)); world.add(g); return g; });

  // White surface, blue pocket and dark outline
  const SF = opts.surface, FROM = opts.path || [-24, 3, 33]; let skin = null; const contacts = [];
  if (SF) {
    const raw = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer, ip = new Int16Array(raw(SF.pos)), ic = new Uint8Array(raw(SF.col)), g = new T.BufferGeometry(), n = ip.length / 3, col = new Float32Array(n * 3), white = lin(0xf3f5fb), blue = lin(0x1f7bf2), shade = new T.Color();
    for (let i = 0; i < n; i++) { const a = .3 + .7 * Math.pow(ic[i * 2] / 255, .8), k = ic[i * 2 + 1] / 255; shade.copy(white).lerp(blue, k).multiplyScalar(mix(a, 1, k * .35)); col.set([shade.r, shade.g, shade.b], i * 3); }
    g.setAttribute('position', new T.Float32BufferAttribute(Float32Array.from(ip, v => v / 100), 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(raw(SF.idx)), 1)); g.computeVertexNormals();
    const first = new T.Mesh(g, new T.MeshBasicMaterial({ colorWrite: false })), body = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, transparent: true, depthFunc: T.LessEqualDepth })), om = new T.MeshBasicMaterial({ color: 0x05070f, side: T.BackSide });
    om.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal) * .3;'); };
    const line = new T.Mesh(g, om); first.renderOrder = 5; body.renderOrder = 6; prot.add(first, body, line); skin = { first, body, line };
    SF.contacts.forEach(c => { const G = new T.Group(), a = V(D.lig[c.l]), b = V(c.p); G.add(model(c.a, c.b, .27, .17, { C: paint(0x57d6a8, { emissive: 0x06281c }), S: paint(0xffe08a) }, new T.Vector3())); const dm = new T.MeshBasicMaterial({ color: lin(0x57d6a8) }); for (let i = 0; i < 7; i++) { const s = new T.Mesh(ball, dm); s.position.copy(a.clone().lerp(b, .18 + .64 * i / 6)); s.scale.setScalar(.11); G.add(s); } contacts.push(G); prot.add(G); });
    scene.children[0].intensity = .5; rim.intensity = .12; key.intensity = .82;
  }

  // Solvent and glow
  let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const dot = (stops) => { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(([o, c]) => r.addColorStop(o, c)); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(k); };
  const sg = new T.BufferGeometry(), sp = [], sc = []; for (let i = 0; i < 700; i++) { sp.push((rnd() - .5) * 230, (rnd() - .5) * 130, (rnd() - .5) * 150 - 25); const c = lin([0x6f96ff, 0x6f96ff, 0x4fc79c, 0xf6c636, 0xdfe6ff][rnd() * 5 | 0]); sc.push(c.r, c.g, c.b); }
  sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new T.Float32BufferAttribute(sc, 3));
  const sol = new T.Points(sg, new T.PointsMaterial({ size: 1.1, map: dot([[0, '#fff'], [.4, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']]), vertexColors: true, transparent: true, depthWrite: false, opacity: .6 })); scene.add(sol);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: dot([[0, 'rgba(246,198,54,.55)'], [1, 'rgba(246,198,54,0)']]), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glow.scale.setScalar(20); world.add(glow);

  let W = 1, H = 1, bind = 0;
  const api = {
    parts: { scene, world, prot, lig, home, glow, sol, cam, LM, lin, key, rim, sky: scene.children[0] },
    size(w, h, dpr = 1) { W = w; H = h; gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h; },
    // dock 0..1, t seconds, yaw and pitch in radians, zoom 0..1 towards the pocket, shift in screen widths/heights
    pose({ dock = 1, t = 0, yaw = 0, pitch = .1, zoom = 0, shiftX = 0, shiftY = 0, dist = 128, before }) {
      const e = ss(0, 1, dock), free = 1 - (SF ? ss(.25, .72, dock) : ss(.45, .97, dock)), far = 1 - e;
      const drift = SF ? new T.Vector3(FROM[0] * far + 1.2 * free * Math.sin(t * .8), FROM[1] * far + 1.2 * free * Math.sin(t * 1.1 + 1), FROM[2] * far) : new T.Vector3(23 * far + 1.6 * free * Math.sin(t * .8), 5 * far + 1.6 * free * Math.sin(t * 1.1 + 1), 34 * (1 - ss(0, 1, dock)));
      lig.position.copy(home).add(drift); lig.rotation.set(free * (1.1 + .5 * Math.sin(t * .5)), free * t * .45, free * (.8 + .4 * Math.sin(t * .37)));
      glow.position.copy(lig.position); bind = ss(.94, 1, dock); if (skin) { const q = ss(.35, .95, zoom), op = 1 - .9 * q; skin.body.material.opacity = op; skin.first.visible = true; skin.line.visible = q < .25; ribbon.visible = sides.visible = q > .02; contacts.forEach(c => { c.visible = q > .3 && bind > .5; }); } glow.material.opacity = SF ? .35 * (1 - bind) : .5 + .3 * bind;
      bonds.forEach(b => { b.visible = bind > .5 && (!SF || zoom > .3); });
      world.rotation.set(pitch, yaw, 0); world.updateMatrixWorld();
      const p = home.clone().applyMatrix4(world.matrixWorld).multiplyScalar(zoom);
      cam.position.set(p.x, p.y, p.z + mix(dist, SF ? 40 : 46, zoom)); cam.lookAt(p); sol.rotation.y = t * .012;
      scene.fog.near = mix(dist - 12, 46, zoom); scene.fog.far = mix(dist + 85, 105, zoom);
      cam.setViewOffset(W, H, -shiftX * W, shiftY * H, W, H); cam.updateProjectionMatrix(); if (before) before(); gl.render(scene, cam);
    },
    labels() { const seen = {}; return D.hb.filter(h => !seen[h[2]] && (seen[h[2]] = 1)).map(h => { const v = V(h[1]).applyMatrix4(world.matrixWorld).project(cam); return { name: h[2], x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, on: bind }; }).concat(!SF ? [] : SF.contacts.map(c => { const v = V(c.p).applyMatrix4(world.matrixWorld).project(cam); return { name: c.n, soft: true, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, on: bind }; })); },
    centre() { const v = home.clone().applyMatrix4(world.matrixWorld).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
  };
  return api;
}
