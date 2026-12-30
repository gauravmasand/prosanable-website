// Motion outside the hero and the suite: scroll progress, mirror images, stages, evidence, team, contact.
// Everything is complete and readable without it, and it stays still when the visitor prefers reduced motion.
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
const rand = n => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v); };
const paper = cv => { const k = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight, w = Math.round(W * k), h = Math.round(H * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); return [g, W, H]; };

// One loop for all of it. A part runs only while it is on screen and motion is not paused.
const parts = [];
const add = (el, draw, still, enter) => { const p = { el, draw, t: calm || enter ? still : 0, on: false }; const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting && !p.on && enter && !calm && !window.STILL) { p.t = 0; enter(); } p.on = e.isIntersecting; }, { threshold: .25 }); seen.observe(el); const size = new ResizeObserver(() => draw(calm || window.STILL ? Math.max(p.t, still) : p.t, 0)); size.observe(el); parts.push(p); return p; };
let last = 0;
const tick = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!window.STILL && !document.hidden) for (const p of parts) if (p.on) { p.t += dt; p.draw(p.t, dt); } requestAnimationFrame(tick); };
if (!calm) requestAnimationFrame(tick);

// Scroll progress and current section in the header
const bar = $('progress'), links = [...document.querySelectorAll('#nav a:not(.btn)')], marks = links.map(a => document.querySelector(a.getAttribute('href')));
const onScroll = () => { const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${clamp(scrollY / max)})`; let now = -1; marks.forEach((m, i) => { if (m.getBoundingClientRect().top < innerHeight * .4) now = i; }); if ($('contact').getBoundingClientRect().top < innerHeight * .4) now = -1; links.forEach((a, i) => { if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

// Mirror images: two forms of one carbon centre, turning side by side
{
  const cv = $('twins'), rad = a => a * Math.PI / 180;
  const arms = [[0, 1, 0, .34, '#eef2fb', 'H'], ...[[200, '#4fd0a0', .44, 'R\u00b9'], [320, '#f6c636', .4, 'R\u00b2'], [80, '#7f9fff', .33, 'R\u00b3']].map(([a, c, r, l]) => [.943 * Math.cos(rad(a)), -.333, .943 * Math.sin(rad(a)), r, c, l])];
  const flip = arms.map(a => [-a[0], a[1], a[2], a[3], a[4], a[5]]);
  let spin = .5, tilt = .3, drag = null;
  const turn = (a, y) => { const c = Math.cos(y), s = Math.sin(y), x = a[0] * c + a[2] * s, z = a[2] * c - a[0] * s, C = Math.cos(tilt), S = Math.sin(tilt); return [x, a[1] * C - z * S, z * C + a[1] * S]; };
  const ball = (g, x, y, r, c) => { const q = g.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(.35, c); q.addColorStop(1, c); g.fillStyle = '#0d1430'; g.beginPath(); g.arc(x, y, r + 1.5, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const draw = (t, dt) => {
    if (!drag && dt) spin += dt * .55;
    const [g, W, H] = paper(cv), s = Math.min(H * .27, W * .155), y0 = H * .5;
    g.strokeStyle = '#5a6ca6'; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.setLineDash([]);
    [arms, flip].forEach((A, m) => {
      const x0 = W * (m ? .75 : .25), items = [{ z: 0, x: x0, y: y0, r: s * .24, c: '#7d8bb8', l: 'C' }];
      A.forEach(a => { const q = turn(a, m ? -spin : spin), f = 1 + q[2] * .14; items.push({ z: q[2], arm: true, x: x0 + q[0] * s * f, y: y0 - q[1] * s * f, r: a[3] * s * f, c: a[4], l: a[5] }); });
      for (const o of items.sort((a, b) => a.z - b.z)) { if (o.arm) { const L = Math.hypot(o.x - x0, o.y - y0) || 1; g.lineCap = 'round'; g.strokeStyle = '#c4cee8'; g.lineWidth = s * .1; g.beginPath(); g.moveTo(x0 + (o.x - x0) / L * s * .1, y0 + (o.y - y0) / L * s * .1); g.lineTo(o.x, o.y); g.stroke(); } ball(g, o.x, o.y, o.r, o.c); if (o.l) { g.fillStyle = '#0d1430'; g.font = '700 ' + Math.max(11, Math.round(o.r * .6)) + 'px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.l, o.x, o.y); } }
    });
  };
  add(cv, draw, 0);
  cv.onpointerdown = e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drag) return; spin += (e.clientX - drag[0]) * .01; tilt = Math.max(-.9, Math.min(.9, tilt + (e.clientY - drag[1]) * .008)); drag = [e.clientX, e.clientY]; if (calm || window.STILL) draw(0, 0); };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; };
}

// Stages: a molecule moves along the pipeline and lights up the tools in use
{
  const flow = $('flow'), rows = $('flows'), kids = [...flow.children], heads = kids.slice(1, 7), dot = document.createElement('i'); dot.className = 'mover'; dot.setAttribute('aria-hidden', 'true'); if (!calm) flow.append(dot);
  let was = -1; const show = t => { const i = Math.floor(t / 1.5) % 6; if (i === was) return; was = i; kids.forEach((c, n) => c.classList.toggle('now', n % 7 === i + 1)); [...rows.children].forEach((c, n) => c.classList.toggle('now', n === i)); const h = heads[i]; dot.style.transform = `translate(${h.offsetLeft + h.offsetWidth / 2 - 14}px,${h.offsetTop + h.offsetHeight - 17}px)`; };
  if (!calm) { add(flow, show, 0); add(rows, show, 0); const place = new ResizeObserver(() => { was = -1; }); place.observe(flow); }
}

// Evidence: the second bar falls from the first compound's value to its own
{
  const box = document.querySelector('.cliff'), n = box.querySelectorAll('b')[1], u = box.querySelectorAll('u')[1];
  const draw = t => { const e = ease((t - .7) / 1.8), v = mix(190, 6.5, e); n.textContent = (e < 1 ? Math.round(v) : 6.5) + ' nM'; u.style.width = v / 1.9 + '%'; };
  const p = add(box, draw, 9, () => draw(0)); p.finish = () => { p.t = 9; draw(9); };
}

// Team: portraits open from the logo's hexagon
if (!calm) { const open = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('open'); open.unobserve(e.target); } }), { threshold: .3 }); document.querySelectorAll('.team img').forEach((i, n) => { i.classList.add('hex'); i.style.transitionDelay = n * 140 + 'ms'; open.observe(i); }); }

// Contact: molecules from the SYK pool drift by and move away from the pointer
{
  const cv = $('drift'), sec = $('contact'); let at = null;
  const M = [...Array(16).keys()].map(i => ({ m: POOL[(i * 3 + 2) % POOL.length], x: rand(i), y: rand(i + 50), v: .008 + .014 * rand(i + 90), r: rand(i + 130) * 6, s: 5 + 5 * rand(i + 170), dx: 0, dy: 0 }));
  add(cv, (t, dt) => { const [g, W, H] = paper(cv), N = W < 700 ? 8 : 16; g.lineCap = 'round';
    for (const o of M.slice(0, N)) { o.x += o.v * (dt || 0); if (o.x > 1.1) o.x = -.1; let X = o.x * W, Y = o.y * H + 14 * Math.sin(t * .5 + o.r); if (at) { const a = X + o.dx - at[0], b = Y + o.dy - at[1], d = Math.hypot(a, b) || 1; if (d < 170) { o.dx += a / d * (170 - d) * .06; o.dy += b / d * (170 - d) * .06; } } o.dx *= .965; o.dy *= .965; X += o.dx; Y += o.dy;
      const w = t * .3 + o.r, c = Math.cos(w), s = Math.sin(w), P = o.m.a.map(a => [X + (a[0] * c + a[2] * s) * o.s, Y - a[1] * o.s]); g.strokeStyle = '#2c4391'; g.lineWidth = o.s * .3; g.beginPath(); for (const [i, j] of o.m.b) { g.moveTo(...P[i]); g.lineTo(...P[j]); } g.stroke(); g.fillStyle = '#34509f'; g.beginPath(); for (const q of P) { g.moveTo(q[0] + o.s * .4, q[1]); g.arc(q[0], q[1], o.s * .4, 0, 7); } g.fill(); }
  }, 2);
  sec.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); at = e.pointerType === 'mouse' ? [e.clientX - r.left, e.clientY - r.top] : null; }); sec.addEventListener('pointerleave', () => { at = null; });
}
window.MOTION = parts;
}
