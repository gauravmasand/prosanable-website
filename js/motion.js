// Motion outside the hero and the suite: scroll progress and the turning mirror images.
// Everything is complete and readable without it, and it stays still when the visitor prefers reduced motion.
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = v => Math.max(0, Math.min(1, v));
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

// Mirror images: two forms of one carbon centre, turning side by side. Blue is always the S form, rust always the R form.
{
  const cv = $('twins'), rad = a => a * Math.PI / 180;
  const arms = [[0, 1, 0, .3, '#FFFFFF', 'H', '#1B2430'], ...[[200, '#1B2430', .44, 'R\u00b9', '#FFFFFF'], [320, '#7D8A9C', .4, 'R\u00b2', '#1B2430'], [80, '#C5CEDA', .36, 'R\u00b3', '#1B2430']].map(([a, c, r, l, k]) => [.943 * Math.cos(rad(a)), -.333, .943 * Math.sin(rad(a)), r, c, l, k])];
  const flip = arms.map(a => [-a[0], a[1], a[2], a[3], a[4], a[5], a[6]]);
  let spin = .5, tilt = .3, drag = null;
  const turn = (a, y) => { const c = Math.cos(y), s = Math.sin(y), x = a[0] * c + a[2] * s, z = a[2] * c - a[0] * s, C = Math.cos(tilt), S = Math.sin(tilt); return [x, a[1] * C - z * S, z * C + a[1] * S]; };
  const ball = (g, x, y, r, c) => { g.fillStyle = c; g.strokeStyle = '#1B2430'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); };
  const draw = (t, dt) => {
    if (!drag && dt) spin += dt * .55;
    const [g, W, H] = paper(cv), s = Math.min(H * .27, W * .155), y0 = H * .5;
    g.strokeStyle = '#4A5564'; g.lineWidth = 1; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.setLineDash([]);
    [arms, flip].forEach((A, m) => {
      const form = m ? '#B84E24' : '#1F4E9E'; g.fillStyle = form; g.font = '600 18px "Source Sans 3", Arial, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(m ? 'R form' : 'S form', m ? W / 2 + Math.max(16, Math.min(32, innerWidth * .03)) : 0, 16);
      const x0 = W * (m ? .75 : .25), items = [{ z: 0, x: x0, y: y0, r: s * .24, c: form, l: 'C', k: '#FFFFFF' }];
      A.forEach(a => { const q = turn(a, m ? -spin : spin), f = 1 + q[2] * .14; items.push({ z: q[2], arm: true, x: x0 + q[0] * s * f, y: y0 - q[1] * s * f, r: a[3] * s * f, c: a[4], l: a[5], k: a[6] }); });
      for (const o of items.sort((a, b) => a.z - b.z)) { if (o.arm) { const L = Math.hypot(o.x - x0, o.y - y0) || 1; g.lineCap = 'round'; g.strokeStyle = form; g.lineWidth = s * .09; g.beginPath(); g.moveTo(x0 + (o.x - x0) / L * s * .1, y0 + (o.y - y0) / L * s * .1); g.lineTo(o.x, o.y); g.stroke(); } ball(g, o.x, o.y, o.r, o.c); if (o.l) { g.fillStyle = o.k; g.font = '600 ' + Math.max(12, Math.round(o.r * .7)) + 'px "Source Sans 3", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.l, o.x, o.y); } }
    });
  };
  add(cv, draw, 0);
  cv.onpointerdown = e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drag) return; spin += (e.clientX - drag[0]) * .01; tilt = Math.max(-.9, Math.min(.9, tilt + (e.clientY - drag[1]) * .008)); drag = [e.clientX, e.clientY]; if (calm || window.STILL) draw(0, 0); };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; };
}

if (document.fonts) document.fonts.ready.then(() => parts.forEach(p => p.draw(p.t, 0)));
window.MOTION = parts;
}
