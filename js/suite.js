// The Prosanable Suite: a small animation for every feature.
// Each scene gets (W, H, t): the canvas size in pixels and the seconds since the feature started.
{
const GOLD = '#f6c636', GREEN = '#4fd0a0', BLUE = '#7f9fff', INK = '#f1f4fc', SOFT = '#b3bfdb', LINE = '#2a3866', RED = '#ff8478';
const ease = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const rand = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const byId = id => POOL.find(m => m.id === id), GSK = byId('3srv');
let g;
const font = (W, s) => Math.max(13, s * W / 720);
const say = (W, s, x, y, size = 17, c = INK, al = 'left', w = 600) => { g.font = `${w} ${font(W, size)}px Montserrat, Arial, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
const alpha = a => { g.globalAlpha = Math.max(0, Math.min(1, a)); };
const hexa = (x, y, r) => { g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + Math.PI / 6; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.closePath(); };

// Ball-and-stick molecule, turned by yaw and pitch
const turn = (p, yaw, pitch) => { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), x = p[0] * a + p[2] * b, z = p[2] * a - p[0] * b; return [x, p[1] * c - z * d, z * c + p[1] * d]; };
function molecule(m, x, y, s, yaw, pitch, carbon = GOLD, flip = 1) {
  const P = m.a.map(a => { const q = turn([a[0], a[1], a[2]], yaw, pitch); return { x: x + q[0] * s * flip, y: y - q[1] * s, z: q[2], e: a[3] }; });
  g.lineCap = 'round'; for (const [i, j] of m.b) { g.strokeStyle = '#8d9abb'; g.lineWidth = Math.max(1.2, s * .28); g.beginPath(); g.moveTo(P[i].x, P[i].y); g.lineTo(P[j].x, P[j].y); g.stroke(); }
  for (const p of [...P].sort((a, b) => a.z - b.z)) { g.beginPath(); g.arc(p.x, p.y, Math.max(1.6, s * .42), 0, 7); g.fillStyle = p.e === 'N' ? BLUE : p.e === 'O' ? RED : p.e === 'S' ? '#ffe08a' : p.e === 'F' || p.e === 'CL' ? GREEN : carbon; g.fill(); }
  return P;
}
// Protein backbone, from PDB 4YJR
const CEN = [0, 0, 0], HOME = SYK.lig.reduce((s, a) => [s[0] + a[0] / SYK.lig.length, s[1] + a[1] / SYK.lig.length, s[2] + a[2] / SYK.lig.length], CEN);
function protein(x, y, s, yaw, dim = 1) {
  const P = SYK.res.map(r => { const q = turn([r[1], r[2], r[3]], yaw, .08); return [x + q[0] * s, y - q[1] * s, q[2], r[7], r]; }), seg = [];
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (Math.hypot(a[4][1] - b[4][1], a[4][2] - b[4][2], a[4][3] - b[4][3]) < 4.3) seg.push([a, b, (a[2] + b[2]) / 2]); }
  seg.sort((a, b) => a[2] - b[2]); g.lineCap = 'round';
  for (const [a, b, z] of seg) { alpha(dim * (.35 + .65 * (z + 28) / 56)); g.strokeStyle = b[3] === 'H' ? '#4a78ee' : b[3] === 'E' ? '#2fb487' : '#8d9abb'; g.lineWidth = s * (b[3] === 'C' ? .7 : 1.5); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  alpha(1); const h = turn(HOME, yaw, .08); return [x + h[0] * s, y - h[1] * s];
}
const LIG = { a: SYK.lig.map(a => [a[0] - HOME[0], a[1] - HOME[1], a[2] - HOME[2], a[3]]), b: SYK.lb };
// Caption along the bottom, on two lines when it is too wide
const note = (W, H, s) => { const f = font(W, 13), y = H - f * 1.2, c = s.indexOf('. ') + 1; g.font = `600 ${f}px Montserrat, Arial, sans-serif`; if (c && g.measureText(s).width > W * .94) { say(W, s.slice(0, c), W / 2, y - f * 1.25, 13, SOFT, 'center'); say(W, s.slice(c + 1), W / 2, y, 13, SOFT, 'center'); } else say(W, s, W / 2, y, 13, SOFT, 'center'); };

// GSK143 moved so that its centre of mass is the origin
const MASS = { C: 12.01, N: 14.01, O: 16 }, wt = GSK.a.map(a => MASS[a[3]] || 12), sumW = wt.reduce((a, b) => a + b, 0), com = [0, 1, 2].map(k => GSK.a.reduce((s, a, i) => s + a[k] * wt[i], 0) / sumW);
const CEN_M = { a: GSK.a.map(a => [a[0] - com[0], a[1] - com[1], a[2] - com[2], a[3]]), b: GSK.b };

const scenes = {
  // MolCache
  hand(W, H, t) {
    const s = W * .017, y = H * .3, a = .5 * Math.sin(t * .9);
    molecule(GSK, W * .25, y, s, a, .25, GOLD); molecule(GSK, W * .75, y, s, a, .25, GREEN, -1);
    g.strokeStyle = SOFT; g.setLineDash([7, 7]); g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, H * .06); g.lineTo(W / 2, H * .56); g.stroke(); g.setLineDash([]);
    [[0, GOLD, 'One form'], [1, GREEN, 'Its mirror image']].forEach(([k, c, l]) => { const x0 = W * (.07 + .5 * k), bw = W * .36 / 12; say(W, l, W * (.25 + .5 * k), H * .585, 16, c, 'center', 700); for (let i = 0; i < 12; i++) { const chiral = i > 8, v = .25 + .75 * rand(i + (chiral ? 40 * (k + 1) : 0)), q = ease(.5 + i * .12, 1.2 + i * .12, t), h = H * .16 * v * q; g.fillStyle = chiral ? c : '#4a5f97'; g.fillRect(x0 + i * bw, H * .8 - h, bw - 3, h); } });
    note(W, H, 'Only the coloured descriptors differ. Values illustrative.');
  },
  shells(W, H, t) {
    const s = H * .046, x = W * .32, y = H * .5, r = 1 + (t * 1.55) % 9, P = CEN_M.a, n = P.filter(a => Math.hypot(a[0], a[1], a[2]) <= r).length;
    for (let k = 1; k <= 10; k++) { g.beginPath(); g.arc(x, y, k * s, 0, 7); g.strokeStyle = k <= r ? '#5a78d8' : LINE; g.lineWidth = 1.4; g.stroke(); }
    g.beginPath(); g.arc(x, y, r * s, 0, 7); g.fillStyle = 'rgba(246,198,54,.13)'; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke();
    molecule(CEN_M, x, y, s, t * .35, .3, GOLD);
    g.beginPath(); g.arc(x, y, 5, 0, 7); g.fillStyle = '#fff'; g.fill();
    const X = W * .66; say(W, `${Math.floor(r)} Å`, X, H * .3, 44, GOLD, 'left', 700); say(W, 'from the centre', X, H * .41, 15, SOFT); say(W, 'of mass', X, H * .465, 15, SOFT); say(W, String(n), X, H * .62, 44, INK, 'left', 700); say(W, 'atoms inside', X, H * .73, 15, SOFT);
  },
  count(W, H, t) {
    const C = [['Charge', 38052], ['Discrete shells', 29274], ['Spatial counts', 27468], ['Topology', 25788], ['Nine others', 3015]], k = ease(.2, 2.8, t), y0 = H * .4, dy = H * .115;
    say(W, Math.round(123597 * k).toLocaleString('en-US'), W * .06, H * .17, 58, GOLD, 'left', 700); say(W, 'descriptors in 13 classes', W * .06, H * .29, 17, INK);
    C.forEach(([n, v], i) => { const q = ease(.3 + i * .3, 1.8 + i * .3, t), y = y0 + i * dy; say(W, n, W * .06, y, 15); g.fillStyle = '#1a2550'; g.fillRect(W * .42, y - dy * .24, W * .37, dy * .48); g.fillStyle = BLUE; g.fillRect(W * .42, y - dy * .24, W * .37 * v / 38052 * q, dy * .48); say(W, Math.round(v * q).toLocaleString('en-US'), W * .94, y, 15, INK, 'right', 700); });
  },
  clean(W, H, t) {
    const R = 9, C = 22, x0 = W * .06, y0 = H * .1, w = W * .88 / C, h = H * .58 / R, f = t * 60; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c, q = ease(i, i + 12, f), v = rand(i + 5); g.fillStyle = '#121c44'; g.fillRect(x0 + c * w, y0 + r * h, w - 2, h - 2); if (q) { alpha(q); g.fillStyle = c > 18 ? `rgb(${90 + 150 * v},${72 + 120 * v},${20 + 34 * v})` : `rgb(${30 + 90 * v},${44 + 112 * v},${100 + 150 * v})`; g.fillRect(x0 + c * w, y0 + r * h, w - 2, h - 2); alpha(1); } }
    const q = ease(3.2, 3.9, t); alpha(q); say(W, '0', x0, H * .82, 50, GOLD, 'left', 700); say(W, 'missing values, ready for modelling', x0 + font(W, 50) * .95, H * .825, 17, INK); alpha(1);
  },
  // PyChem-Dock
  pocket(W, H, t) {
    const s = H * .0148, yaw = -.9 + 1.2 * ease(0, 3.4, t) + .12 * Math.sin(t), [x, y] = protein(W * .4, H * .47, s, yaw, 1 - .35 * ease(2.2, 3.2, t));
    if (t < 2.6) { const yy = H * (.06 + .88 * ((t / 2.6) % 1)); g.fillStyle = 'rgba(79,208,160,.22)'; g.fillRect(W * .08, yy - 16, W * .64, 16); g.fillStyle = GREEN; g.fillRect(W * .08, yy, W * .64, 2); }
    const q = ease(2.6, 3.4, t); if (q) { alpha(q); const r = s * 7 * (1 + .05 * Math.sin(t * 4)), k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, 'rgba(246,198,54,.75)'); k.addColorStop(1, 'rgba(246,198,54,.12)'); g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.moveTo(x + r, y); g.lineTo(W * .73, H * .3); g.stroke(); say(W, 'Active site', W * .745, H * .3, 19, GOLD, 'left', 700); alpha(1); }
    note(W, H, 'SYK, from PDB 4YJR');
  },
  screen(W, H, t) {
    const L = POOL, N = 7, step = 1.05, cur = Math.floor(t / step), x = W * .3, y = H * .42, sc = i => .25 + .7 * rand(i * 3 + 2);
    hexa(x, y, H * .3); g.fillStyle = '#0d1430'; g.fill(); g.strokeStyle = GREEN; g.lineWidth = 4; g.stroke();
    for (let i = Math.max(0, cur - 1); i <= cur + 1; i++) { const u = t / step - i, X = x - (u < .25 ? (1 - ease(-1, .25, u)) * W * .5 : 0) + (u > .8 ? ease(.8, 1.6, u) * W * .3 : 0); alpha(ease(-1, 0, u) * (1 - ease(.8, 1.3, u))); molecule(L[(i * 5 + 1) % L.length], X, y, H * .028, u * .8 + i, .3, '#b4c0de'); } alpha(1);
    const done = []; for (let i = 0; i < cur; i++) done.push([i, sc(i)]); const top = done.sort((a, b) => b[1] - a[1]).slice(0, N), X = W * .6, dy = H * .095;
    say(W, `${cur} screened`, X, H * .1, 19, INK, 'left', 700); top.forEach(([i, v], k) => { const yy = H * .2 + k * dy; g.fillStyle = '#1a2550'; g.fillRect(X, yy, W * .34, dy * .6); g.fillStyle = k ? BLUE : GOLD; g.fillRect(X, yy, W * .34 * v, dy * .6); });
    note(W, H, 'Best scores rise to the top. Scores illustrative.');
  },
  pose(W, H, t) {
    const s = Math.min(H * .043, W * .027), x = W * .3, y = H * .42, k = ease(.4, 4, t), wob = (1 - k);
    alpha(.9); SYK.side.forEach(r => { const P = r.a.map(a => turn([a[0] - HOME[0], a[1] - HOME[1], a[2] - HOME[2]], .25, .1)); g.strokeStyle = '#6f80b4'; g.lineWidth = s * .2; for (const [i, j] of r.b) { g.beginPath(); g.moveTo(x + P[i][0] * s, y - P[i][1] * s); g.lineTo(x + P[j][0] * s, y - P[j][1] * s); g.stroke(); } const e = P[0]; say(W, r.n, x + e[0] * s, y - e[1] * s + (e[1] > 0 ? -18 : 22), 14, SOFT, 'center'); }); alpha(1);
    const P = molecule(LIG, x + wob * W * .09 * Math.sin(t * 2.3), y - wob * H * .12 * Math.cos(t * 1.9), s, .25 + wob * 2.4 * Math.sin(t * 1.3), .1 + wob * 1.4, GOLD), b = ease(4, 4.6, t);
    if (b) { alpha(b); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.setLineDash([5, 5]); for (const h of SYK.hb) { const q = turn([h[1][0] - HOME[0], h[1][1] - HOME[1], h[1][2] - HOME[2]], .25, .1); g.beginPath(); g.moveTo(P[h[0]].x, P[h[0]].y); g.lineTo(x + q[0] * s, y - q[1] * s); g.stroke(); } g.setLineDash([]); alpha(1); }
    const X = W * .76, w = W * .2, y1 = H * .24, h = H * .42; say(W, 'Pose score', X, H * .14, 17, INK, 'left', 700); g.strokeStyle = LINE; g.lineWidth = 2; g.strokeRect(X, y1, w, h); g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, T = u * 5; if (T > t) break; const e = ease(.4, 4, T), v = .12 + .76 * e + (1 - e) * .14 * Math.sin(T * 7); g.lineTo(X + w * u, y1 + h * (1 - v)); } g.stroke();
    note(W, H, 'Final pose from PDB 4YJR. Score illustrative.');
  },
  // PyChem-Pro
  shap(W, H, t) {
    const F = [['Chirality', .84], ['Shell density', .58], ['Charge spread', .41], ['Steric clash', -.5]], x = W * .6, u = W * .4, dy = H * .155; let sum = 0;
    say(W, 'Lowers activity', x - 10, H * .08, 14, RED, 'right', 700); say(W, 'Raises activity', x + 10, H * .08, 14, GREEN, 'left', 700); g.fillStyle = SOFT; g.fillRect(x - 1, H * .13, 2, H * .62);
    F.forEach(([n, v], i) => { const q = ease(.4 + i * .7, 1.2 + i * .7, t), y = H * .22 + i * dy; sum += v * q; say(W, n, W * .04, y, 15); g.fillStyle = v > 0 ? GREEN : RED; const w = u * Math.abs(v) * q; g.fillRect(v > 0 ? x : x - w, y - dy * .2, w, dy * .42); });
    alpha(ease(3.4, 4, t)); say(W, 'Predicted activity: higher', W * .04, H * .83, 20, GOLD, 'left', 700); alpha(1); note(W, H, 'Illustrative values');
  },
  splits(W, H, t) {
    const k = Math.floor(t / 1) % 7, C = 14, R = 7, w = W * .84 / C, h = H * .62 / R; for (let i = 0; i < C * R; i++) { const c = i % C, r = i / C | 0, on = rand(i + 100 * k) < .22, was = rand(i + 100 * ((k + 6) % 7)) < .22, q = ease(0, .35, t % 1), v = mix(was ? 1 : 0, on ? 1 : 0, t < 1 ? 1 : q); hexa(W * .08 + (c + .5) * w, H * .07 + (r + .5) * h, Math.min(w, h) * (.36 + .1 * v)); g.fillStyle = v > .5 ? GOLD : '#4a68c4'; g.fill(); }
    say(W, `Split ${k + 1} of 7`, W * .08, H * .8, 24, INK, 'left', 700); g.fillStyle = '#4a68c4'; g.fillRect(W * .47, H * .775, 14, 14); say(W, 'Train', W * .47 + 20, H * .8, 15); g.fillStyle = GOLD; g.fillRect(W * .68, H * .775, 14, 14); say(W, 'Test', W * .68 + 20, H * .8, 15);
    note(W, H, 'Illustrative dataset');
  },
  outlier(W, H, t) {
    const x = W * .06, y = H * .06, w = W * .88, h = H * .72, R = Math.min(17, H * .042), out = [[.87, .22], [.13, .915]]; g.strokeStyle = LINE; g.lineWidth = 2; g.strokeRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let i = 0; i < 130; i++) { const a = rand(i) * 6.28, r = Math.pow(rand(i + 300), .7) * .27; g.beginPath(); g.arc(x + w * (.5 + r * Math.cos(a) * 1.1), y + h * (.5 + r * Math.sin(a) * 1.3), 4, 0, 7); g.fillStyle = BLUE; g.fill(); }
    [[.72, 0, .72, 1, .4], [.72, .34, 1, .34, 1.2], [0, .74, .72, .74, 2], [.27, .74, .27, 1, 2.8]].forEach(l => { const q = ease(l[4], l[4] + .7, t); if (!q) return; g.strokeStyle = '#dfe6fa'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w * l[0], y + h * l[1]); g.lineTo(x + w * mix(l[0], l[2], q), y + h * mix(l[1], l[3], q)); g.stroke(); }); g.restore();
    out.forEach((o, i) => { const q = ease(1.9 + i * 1.6, 2.4 + i * 1.6, t), X = x + w * o[0], Y = y + h * o[1]; g.beginPath(); g.arc(X, Y, 4 + R * .15 * q, 0, 7); g.fillStyle = q > .5 ? GOLD : BLUE; g.fill(); if (q) { alpha(q); g.strokeStyle = GOLD; g.lineWidth = 2.5; g.beginPath(); g.arc(X, Y, R + 1.5 * Math.sin(t * 4), 0, 7); g.stroke(); say(W, 'Outlier', X, Y - R - font(W, 16) * .75, 16, GOLD, 'center', 700); alpha(1); } });
    note(W, H, 'Odd points separate in few cuts. Illustrative data.');
  },
  rama(W, H, t) {
    const S = Math.min(W * .56, H * .78), x = W * .1, y = H * .05, names = Object.keys(RAMA), col = [GOLD, GREEN, BLUE], P = (a, b) => [x + S * (a + 180) / 360, y + S * (180 - b) / 360];
    g.fillStyle = '#0d1638'; g.fillRect(x, y, S, S); g.fillStyle = '#1b2a63'; [[-160, -45, 175, 95], [-160, -40, 0, -70]].forEach(([a, b, c, d]) => { const p = P(a, c), q = P(b, d); g.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]); });
    g.strokeStyle = '#46558a'; g.lineWidth = 1.5; g.strokeRect(x, y, S, S); g.beginPath(); g.moveTo(x + S / 2, y); g.lineTo(x + S / 2, y + S); g.moveTo(x, y + S / 2); g.lineTo(x + S, y + S / 2); g.stroke();
    names.forEach((n, k) => { const A = RAMA[n], m = Math.floor(A.length * ease(.3 + k * 1.4, 1.7 + k * 1.4, t)); g.fillStyle = col[k]; for (let i = 0; i < m; i++) { const p = P(...A[i]); g.beginPath(); g.arc(p[0], p[1], 2.6, 0, 7); g.fill(); } alpha(ease(.3 + k * 1.4, .8 + k * 1.4, t)); const Y = H * (.2 + k * .13); g.beginPath(); g.arc(W * .74, Y, 7, 0, 7); g.fillStyle = col[k]; g.fill(); say(W, `PDB ${n}`, W * .74 + 18, Y, 17, INK, 'left', 700); alpha(1); });
    say(W, 'Helix', P(-38, -45)[0] + 4, P(-38, -45)[1], 13, SOFT); say(W, 'Sheet', P(-43, 135)[0] + 4, P(-43, 135)[1], 13, SOFT); note(W, H, 'Backbone angles of three SYK structures');
  }
};

const LEN = 6.5, still = matchMedia('(prefers-reduced-motion:reduce)').matches; let paused = still;
const units = [...document.querySelectorAll('[data-tool]')].map(el => {
  const cv = el.querySelector('canvas'), btn = [...el.querySelectorAll('.feats button')], u = { el, cv, btn, i: 0, t: still ? 5.6 : 0, on: false, hold: still };
  u.pick = (i, hold) => { u.i = i; u.t = still || paused ? 5.6 : 0; if (hold) u.hold = true; btn.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.style.setProperty('--p', 0); }); u.draw(); };
  u.draw = () => { const k = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); } g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.globalAlpha = 1; scenes[btn[u.i].dataset.scene](W, H, u.t); g.globalAlpha = 1; };
  btn.forEach((b, i) => { b.onclick = () => u.pick(i, true); });
  const seen = new IntersectionObserver(([e]) => { u.on = e.isIntersecting; }, { threshold: .2 }); seen.observe(cv);
  const size = new ResizeObserver(() => u.draw()); size.observe(cv); u.pick(0); return u;
});
document.addEventListener('motion', () => { paused = still || !!window.STILL; units.forEach(u => u.pick(u.i)); });
let last = 0;
const tick = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!paused && !document.hidden) for (const u of units) if (u.on) { u.t += dt; if (u.t >= LEN) { if (u.hold) u.t = 0; else { u.pick((u.i + 1) % u.btn.length); } } u.btn[u.i].style.setProperty('--p', u.t / LEN); u.draw(); } requestAnimationFrame(tick); };
if (!still) requestAnimationFrame(tick);
if (document.fonts) document.fonts.ready.then(() => units.forEach(u => u.draw()));
window.SUITE = { units, LEN };
}
