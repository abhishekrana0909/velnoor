// Hero: the paper is torn open and the face shows from behind it. Plus a short text scramble on the heading.
const hero = document.querySelector('.hero');
const sheet = document.getElementById('sheet'), rim = document.getElementById('rim'), grainy = document.getElementById('grainy');

// Smooth, repeatable wobble for a torn edge: a few slow waves plus small jitter.
function wobble(seed) {
  let s = seed;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const waves = [0, 1, 2, 3].map(i => ({ f: (i + 1) * (1.3 + r()), p: r() * 6.28, a: 1 / (i + 1.2) }));
  const jit = Array.from({ length: 400 }, r);
  return (t, i) => waves.reduce((sum, w) => sum + Math.sin(t * w.f * 6.28 + w.p) * w.a, 0) * .55 + (jit[i % 400] - .5) * .35;
}
const edge = wobble(11), fibre = wobble(29);

function tear() {
  const w = hero.clientWidth, h = hero.clientHeight;
  const svg = sheet.ownerSVGElement;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const pts = [], rimPts = [];
  if (w > 760) {
    // Vertical tear: paper on the left, face on the right.
    const step = 5, n = Math.ceil(h / step);
    for (let i = 0; i <= n; i++) {
      const y = Math.min(h, i * step), t = y / h;
      const x = w * (.455 + .03 * Math.sin(t * 3.1 + .6)) + edge(t, i) * 34;
      pts.push([x, y]);
      rimPts.push([x + 9 + (fibre(t, i) + .6) * 12, y]);
    }
    const d = p => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
    sheet.setAttribute('d', `M-20 -20 L${pts[0][0]} -20 ${d(pts).replace('M', 'L')} L${pts.at(-1)[0]} ${h + 20} L-20 ${h + 20}Z`);
    rim.setAttribute('d', `M-20 -20 L${rimPts[0][0]} -20 ${d(rimPts).replace('M', 'L')} L${rimPts.at(-1)[0]} ${h + 20} L-20 ${h + 20}Z`);
  } else {
    // Phones: horizontal tear under the photo, paper below.
    const top = hero.querySelector('.portrait').offsetHeight - 26, step = 5, n = Math.ceil(w / step);
    for (let i = 0; i <= n; i++) {
      const x = Math.min(w, i * step), t = x / w;
      const y = top + edge(t, i) * 16;
      pts.push([x, y]);
      rimPts.push([x, y - 6 - (fibre(t, i) + .6) * 7]);
    }
    const d = p => p.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join('');
    sheet.setAttribute('d', `M-20 ${h + 20} L-20 ${pts[0][1]} ${d(pts)} L${w + 20} ${pts.at(-1)[1]} L${w + 20} ${h + 20}Z`);
    rim.setAttribute('d', `M-20 ${h + 20} L-20 ${rimPts[0][1]} ${d(rimPts)} L${w + 20} ${rimPts.at(-1)[1]} L${w + 20} ${h + 20}Z`);
  }
  grainy.setAttribute('d', sheet.getAttribute('d'));
}
tear();
new ResizeObserver(tear).observe(hero);

// Letters flicker through random letters and settle, left to right.
function scramble() {
  const h1 = hero.querySelector('h1');
  h1.setAttribute('aria-label', h1.textContent);
  const chars = [];
  [...h1.childNodes].forEach(n => {
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    [...n.textContent].forEach(c => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = c;
      frag.append(s);
      chars.push({ s, c });
    });
    n.replaceWith(frag);
  });
  const G = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const t0 = performance.now();
  (function frame(now) {
    const p = (now - t0) / 1300;
    chars.forEach(({ s, c }, i) => {
      const local = (p - i / chars.length * .65) / .35;
      if (c === ' ' || local >= 1) { s.textContent = c; s.style.opacity = 1; }
      else if (local <= 0) s.style.opacity = 0;
      else { s.style.opacity = .4 + local * .6; s.textContent = G[Math.floor(Math.random() * G.length)]; }
    });
    if (p < 1.05) requestAnimationFrame(frame);
  })(t0);
}
if (matchMedia('(prefers-reduced-motion:no-preference)').matches) scramble();
