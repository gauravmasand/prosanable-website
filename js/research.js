// Research section: charts redrawn from the numbers printed in the papers. Edit the figures here.
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, still = () => calm || window.STILL;
const BRAND = '#1F4E9E', MARK = '#7D8A9C';

// Nitrogen atoms in each 1 Å shell around the centre of mass, 2,049 approved drugs (2023 paper, tables 2 and 3)
const SHELLS = { all: ['All nitrogen', [227, 723, 913, 794, 681, 490, 324, 205, 140]], ring: ['In a ring', [134, 468, 611, 462, 346, 269, 181, 109, 93]], open: ['Outside rings', [93, 262, 311, 341, 354, 234, 146, 96, 55]] };
const cv = $('shellmap'), cols = $('shellbars'), read = $('shellread'), pick = $('shellpick'); let kind = 'all', at = 2, from = SHELLS.all[1], k = 1;
const rand = n => { const v = Math.sin(n * 57.3 + 1.9) * 43758.5453; return v - Math.floor(v); };
const dots = [...Array(9).keys()].map(s => [...Array(190).keys()].map(i => ({ a: i * 2.39996 + s * 1.7, r: s + .14 + .72 * rand(s * 1000 + i) })));
const now = () => SHELLS[kind][1].map((v, i) => from[i] + (v - from[i]) * k);
const paint = () => {
  const q = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); }
  const g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); const x = W / 2, y = H / 2, s = Math.min(W, H) / 2 / 9.15, V = now();
  g.beginPath(); g.arc(x, y, s * (at + 1), 0, 7); if (at) g.arc(x, y, s * at, 7, 0, true); g.fillStyle = '#E9EEF5'; g.fill('evenodd');
  for (let i = 1; i <= 9; i++) { g.beginPath(); g.arc(x, y, i * s, 0, 7); g.strokeStyle = i === at + 1 || i === at ? '#1B2430' : '#C5CEDA'; g.lineWidth = i === at + 1 || i === at ? 1.4 : 1; g.stroke(); }
  dots.forEach((D, i) => { const n = Math.round(V[i] / 5); for (let j = 0; j < n && j < 190; j++) { const d = D[j], a = d.a ; g.beginPath(); g.arc(x + Math.cos(a) * d.r * s, y + Math.sin(a) * d.r * s, Math.max(1.5, s * .085), 0, 7); g.fillStyle = i === at ? BRAND : MARK; g.fill(); } });
  g.beginPath(); g.arc(x, y, 5, 0, 7); g.fillStyle = '#1B2430'; g.fill();
};
const text = () => { const V = SHELLS[kind][1]; [...cols.children].forEach((b, i) => { b.querySelector('i').style.height = V[i] / 913 * 84 + '%'; b.querySelector('small').textContent = V[i]; b.setAttribute('aria-pressed', i === at); b.setAttribute('aria-label', `${i} to ${i + 1} Å: ${V[i]} nitrogen atoms`); }); read.innerHTML = `<b>${V[at].toLocaleString('en-US')}</b> nitrogen atoms sit ${at} to ${at + 1} Å from the centre`; [...pick.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind)); };
cols.innerHTML = SHELLS.all[1].map((v, i) => `<button type="button"><span><i><small></small></i></span><em>${i + 1}</em></button>`).join('');
pick.innerHTML = Object.entries(SHELLS).map(([n, [l]]) => `<button type="button" data-k="${n}">${l}</button>`).join('');
const go = i => { at = i; text(); paint(); };
[...cols.children].forEach((b, i) => { b.onclick = b.onfocus = () => go(i); b.onpointerenter = e => { if (e.pointerType === 'mouse') go(i); }; });
// When a visitor picks another kind of nitrogen, the dots move to the new counts
let then = 0; const slide = t => { k = Math.min(1, k + Math.min(.05, (t - then) / 1000) * 1.8); then = t; paint(); if (k < 1) requestAnimationFrame(slide); };
pick.onclick = e => { const n = e.target.dataset.k; if (!n || n === kind) return; from = now(); kind = n; k = still() ? 1 : 0; text(); paint(); if (k < 1) requestAnimationFrame(slide); };
const size = new ResizeObserver(paint); size.observe(cv);
text();

// Nitrogen atoms per molecule, percent of each set (2023 paper, table 1; 2024 thrombin paper, table 1). Counts out of 2,049 and 4,359.
const DRUGS = [366, 474, 445, 306, 177, 118, 85, 46, 24, 5, 3], THROMBIN = [36, 35, 132, 526, 916, 1096, 868, 500, 140, 78, 32], pct = (a, n) => a.map(v => v / n * 100), D = pct(DRUGS, 2049), T = pct(THROMBIN, 4359);
const name = i => i === 10 ? '10 or more' : i, peak = [1, 5];
$('pairs').innerHTML = D.map((v, i) => `<button type="button" aria-label="${name(i)} nitrogen atoms: ${v.toFixed(1)}% of approved drugs, ${T[i].toFixed(1)}% of thrombin inhibitors"><span><i style="height:${v / 26 * 100}%">${i === peak[0] ? `<small>${Math.round(v)}%</small>` : ''}</i><i class="b" style="height:${T[i] / 26 * 100}%">${i === peak[1] ? `<small>${Math.round(T[i])}%</small>` : ''}</i></span><em>${i === 10 ? '10+' : i}</em></button>`).join('');
const tell = i => { $('pairread').textContent = `${name(i)} nitrogen atom${i === 1 ? '' : 's'}: ${D[i].toFixed(1)}% of approved drugs, ${T[i].toFixed(1)}% of thrombin inhibitors`; [...$('pairs').children].forEach((b, n) => b.classList.toggle('at', n === i)); };
[...$('pairs').children].forEach((b, i) => { b.onclick = b.onfocus = b.onpointerenter = () => tell(i); }); tell(5);

window.RESEARCH = { go };
}
