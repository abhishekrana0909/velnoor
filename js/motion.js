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

// Words rise softly out of their own line, one after another. Used on every heading.
function splitWords(root, start, step) {
  let n = 0;
  const walk = el => [...el.childNodes].forEach(node => {
    if (node.nodeType === 1 && node.tagName !== 'SMALL' && node.tagName !== 'BR') return walk(node);
    if (node.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach(part => {
      if (!part.trim()) { frag.append(part); return; }
      const outer = document.createElement('span'), inner = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      inner.className = 'wi';
      inner.style.setProperty('--d', (start + n++ * step).toFixed(2) + 's');
      inner.textContent = part;
      outer.append(inner);
      frag.append(outer);
    });
    node.replaceWith(frag);
  });
  root.setAttribute('aria-label', root.textContent.trim());
  walk(root);
  return n;
}

if (matchMedia('(prefers-reduced-motion:no-preference)').matches) {
  // Hero plays at once.
  const n = splitWords(hero.querySelector('h1'), .15, .14);
  hero.style.setProperty('--after', (.15 + n * .14 + .25) + 's');
  hero.classList.add('armed', 'play');

  // Every other section plays when it scrolls into view: heading words first, then its panels and cards.
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('play');
    io.unobserve(e.target);
  }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rest > section:not([hidden]), .rest footer').forEach(sec => {
    let words = 0;
    sec.querySelectorAll('.title h2, .sub-head').forEach(h => { words += splitWords(h, .05, .09); });
    sec.querySelectorAll('.title .no, .steps article, .tall, #form > *, #hf > *, .card, .pair, .lib article').forEach((item, i) => {
      item.classList.add('rv');
      item.style.setProperty('--d', (.2 + words * .06 + Math.min(i, 8) * .08).toFixed(2) + 's');
    });
    sec.classList.add('armed');
    io.observe(sec);
  });
}
