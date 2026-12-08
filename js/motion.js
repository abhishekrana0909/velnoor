// Hero text scramble, scroll tilt, and the ritual card stack. Desktop only, and never with reduced motion.
const fine = matchMedia('(min-width:861px) and (prefers-reduced-motion:no-preference)');
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => 1 - Math.pow(1 - x, 3);

// 1. Letters flicker through random letters and settle, left to right.
function scramble() {
  const h1 = document.querySelector('.hero h1');
  if (!h1) return;
  h1.setAttribute('aria-label', h1.textContent);
  const chars = [];
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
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
    } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
  });
  walk(h1);
  const G = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const t0 = performance.now(), dur = 1500;
  (function frame(now) {
    const p = (now - t0) / dur;
    chars.forEach(({ s, c }, i) => {
      const local = (p - i / chars.length * .65) / .35;
      if (c === ' ' || local >= 1) { s.textContent = c; s.style.opacity = 1; }
      else if (local <= 0) s.style.opacity = 0;
      else { s.style.opacity = .4 + local * .6; s.textContent = G[Math.floor(Math.random() * G.length)]; }
    });
    if (p < 1.05) requestAnimationFrame(frame);
  })(t0);
}

// 2. The hero leans back as the page rises over it.
// 3. The three ritual photos start as one stack and fan out into place.
const hero = document.querySelector('.hero');
const steps = [...document.querySelectorAll('.steps article')];
let ticking = false;
function onScroll() {
  ticking = false;
  if (!fine.matches) return;
  const k = clamp(scrollY / innerHeight);
  hero.style.transform = `translateY(${-k * 5}vh) scale(${1 - k * .12}) rotateX(${k * 12}deg)`;
  hero.style.filter = `brightness(${1 - k * .55})`;
  const box = document.querySelector('.steps').getBoundingClientRect();
  const f = ease(clamp((innerHeight - box.top) / (innerHeight * .75)));
  const gap = steps[1].offsetLeft - steps[0].offsetLeft;
  steps.forEach((a, i) => {
    const d = 1 - i; // 1, 0, -1: distance from the middle photo
    a.querySelector('figure').style.transform = d
      ? `translate(${d * gap * (1 - f)}px, ${70 * (1 - f)}px) rotate(${-d * 7 * (1 - f)}deg)`
      : 'none';
    a.querySelector('figure').style.zIndex = d ? 1 : 2;
    a.querySelectorAll(':scope > :not(figure)').forEach(t => { t.style.opacity = f; });
  });
}
function reset() {
  hero.style.transform = hero.style.filter = '';
  steps.forEach(a => {
    a.querySelector('figure').style.transform = '';
    a.querySelectorAll(':scope > :not(figure)').forEach(t => { t.style.opacity = ''; });
  });
}
if (fine.matches) scramble();
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
fine.addEventListener('change', () => (fine.matches ? onScroll() : reset()));
onScroll();
