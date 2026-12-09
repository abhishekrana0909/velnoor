// Hero: the paper is torn open and the face shows from behind it. Plus a short text scramble on the heading.
const hero = document.querySelector('.hero');
const sheet = document.getElementById('sheet'), grainy = document.getElementById('grainy');
const rims = ['rim', 'rim2', 'rim3'].map(id => document.getElementById(id));

// Smooth, repeatable wobble for a torn edge: a few slow waves plus small jitter.
function wobble(seed) {
  let s = seed;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const waves = [0, 1, 2, 3].map(i => ({ f: (i + 1) * (1.3 + r()), p: r() * 6.28, a: 1 / (i + 1.2) }));
  const jit = Array.from({ length: 400 }, r);
  return (t, i) => waves.reduce((sum, w) => sum + Math.sin(t * w.f * 6.28 + w.p) * w.a, 0) * .55 + (jit[i % 400] - .5) * .3;
}
const edge = wobble(11), layer = [wobble(29), wobble(41), wobble(57)];
// How far each torn layer reaches past the paper: thin light fibres, then flakes, then the thick core.
const REACH = [[3, 8], [12, 14], [22, 30]];

function tear() {
  const w = hero.clientWidth, h = hero.clientHeight;
  sheet.ownerSVGElement.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const wide = w > 760, step = 5;
  // Noise is stretched along the tear, so swap its axes when the tear runs sideways on phones.
  document.querySelectorAll('.paper feTurbulence').forEach(f => {
    const [x, y = x] = (f.dataset.f ||= f.getAttribute('baseFrequency')).split(' ');
    f.setAttribute('baseFrequency', wide ? `${x} ${y}` : `${y} ${x}`);
  });
  document.querySelectorAll('.paper feDisplacementMap').forEach(d => {
    const s = +(d.dataset.s ||= d.getAttribute('scale'));
    d.setAttribute('scale', wide ? s : Math.round(s * .55));
  });
  const len = wide ? h : w, n = Math.ceil(len / step);
  const main = [], outs = REACH.map(() => []);
  const top = wide ? 0 : hero.querySelector('.portrait').offsetHeight - 40;
  for (let i = 0; i <= n; i++) {
    const u = Math.min(len, i * step), t = u / len;
    // Vertical tear bows open in the middle, like a hole torn in the paper.
    const base = wide ? w * (.44 + .09 * Math.pow((t - .5) * 2, 2)) + edge(t, i) * 40 : top + edge(t, i) * 22;
    main.push(base);
    REACH.forEach(([min, spread], k) => outs[k].push(base + (wide ? 1 : -1) * (min + (layer[k](t, i) + .7) * spread)));
  }
  const pt = (v, i) => wide ? `${v.toFixed(1)} ${Math.min(h, i * step)}` : `${Math.min(w, i * step)} ${v.toFixed(1)}`;
  const shape = line => wide
    ? `M-40 -40 L${line[0].toFixed(1)} -40 ${line.map((v, i) => 'L' + pt(v, i)).join(' ')} L${line.at(-1).toFixed(1)} ${h + 40} L-40 ${h + 40}Z`
    : `M-40 ${h + 40} L-40 ${line[0].toFixed(1)} ${line.map((v, i) => 'L' + pt(v, i)).join(' ')} L${w + 40} ${line.at(-1).toFixed(1)} L${w + 40} ${h + 40}Z`;
  sheet.setAttribute('d', shape(main));
  rims.forEach((r, k) => r.setAttribute('d', shape(outs[k])));
  grainy.setAttribute('d', shape(main));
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
