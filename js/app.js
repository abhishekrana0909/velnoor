import { PRODUCTS } from './products.js';
import { CONCERNS, LIBRARY, buildRoutine } from './rules.js';
import { AI_ENDPOINT } from './config.js?v=2';

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};

document.querySelectorAll('[data-p]').forEach(i => {
  i.src = `https://images.pexels.com/photos/${i.dataset.p}/pexels-photo-${i.dataset.p}.jpeg?auto=compress&cs=tinysrgb&w=${i.dataset.w}`;
});

$('#lib').append(...LIBRARY.map(([name, use, text]) => {
  const a = el('article', 'fade');
  a.append(el('span', 'cap mute', use), el('h3', '', name), el('p', '', text));
  return a;
}));

const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .12 });
document.querySelectorAll('.fade').forEach(e => io.observe(e));

// Choice chips
document.querySelectorAll('.chips').forEach(group => {
  const buttons = [...group.children];
  buttons.forEach(b => b.setAttribute('aria-pressed', 'false'));
  group.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    if ('single' in group.dataset) buttons.forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', String(on));
    $('#error').textContent = '';
  });
});
const chosen = name => [...document.querySelectorAll(`[data-name="${name}"] [aria-pressed="true"]`)].map(b => b.value);

// Photo: resized on the device before anything else happens
let photo = null;
$('#photoNote').textContent = AI_ENDPOINT
  ? 'Daylight, no makeup, no filter.'
  : 'Automatic photo reading is not switched on yet. Your photo stays on your device, and your routine is built from your answers.';

$('#photo').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 768 / Math.max(bmp.width, bmp.height));
    const c = el('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    const ctx = c.getContext('2d');
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let sum = 0, n = 0;
    for (let i = 0; i < d.length; i += 160, n++) sum += .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2];
    const light = sum / n;
    photo = c.toDataURL('image/jpeg', .85);
    $('#preview').src = photo;
    $('#preview').hidden = false;
    $('#dropText').hidden = true;
    $('#consentRow').hidden = !AI_ENDPOINT;
    const warn = light < 70 ? 'This photo looks dark. Try again facing a window.'
      : light > 215 ? 'This photo looks very bright. Try softer light.' : '';
    if (warn || AI_ENDPOINT) $('#photoNote').textContent = warn || 'Photo ready.';
  } catch {
    photo = null;
    $('#preview').hidden = true;
    $('#dropText').hidden = false;
    $('#consentRow').hidden = true;
    $('#photoNote').textContent = 'That file could not be opened. Try a JPG or PNG photo.';
  }
});

async function readPhoto() {
  const r = await fetch(AI_ENDPOINT, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: photo }), signal: AbortSignal.timeout(45000)
  });
  if (!r.ok) throw new Error('ai ' + r.status);
  return r.json();
}

$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target.elements;
  const answers = {
    type: chosen('type')[0], concerns: chosen('concerns'), age: chosen('age')[0],
    pregnant: f.pregnant.checked, sensitive: f.sensitive.checked, rx: f.rx.checked, allergy: f.allergy.checked
  };
  if (!answers.type || !answers.age) {
    $('#error').textContent = 'Please choose how your skin feels and your age.';
    return;
  }
  if (AI_ENDPOINT && photo && !$('#consent').checked) {
    $('#error').textContent = 'Tick the photo agreement, or remove the photo by reloading the page.';
    return;
  }
  $('#error').textContent = '';

  let ai = null, aiNote = '';
  if (AI_ENDPOINT && photo) {
    const btn = $('#submit');
    btn.disabled = true;
    btn.textContent = 'Reading your skin…';
    try {
      ai = await readPhoto();
      if (!ai.face_visible) { aiNote = 'No clear face was found in the photo, so this routine uses your answers only.'; ai = null; }
    } catch {
      aiNote = 'The photo could not be read just now, so this routine uses your answers only.';
    }
    btn.disabled = false;
    btn.textContent = 'Create my routine';
  }
  show(answers, ai, aiNote);
});

function show(answers, ai, aiNote) {
  const seen = ai ? ai.findings.filter(x => CONCERNS[x.key]) : [];
  const concerns = [...new Set([...answers.concerns, ...seen.map(x => x.key)])];
  const routine = buildRoutine({ ...answers, concerns });

  const box = el('div', 'summary');
  const head = el('div', 'head');
  head.append(el('span', 'cap mute', 'Your skin report'), el('h2', '', 'Your routine, curated'));
  const dl = el('dl');
  const row = (k, v) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); dl.append(d); };
  row('Skin type (your answer)', answers.type[0].toUpperCase() + answers.type.slice(1));
  row('Your goals', answers.concerns.map(c => CONCERNS[c]).join(', ') || 'Healthy daily care');
  if (ai) {
    row('Seen in your photo', seen.map(x => `${CONCERNS[x.key]} (${x.level})`).join(', ') || 'Nothing that stands out');
    if (ai.photo_quality === 'poor') aiNote = 'The photo quality was low, so treat the photo findings with caution.';
  }
  box.append(head, dl);

  const notes = [...routine.notes];
  if (aiNote) notes.unshift(aiNote);
  if (ai?.see_doctor) notes.unshift('Something in your photo is worth showing to a dermatologist before you try new products.');
  if (answers.allergy) notes.push('You have a known allergy: read each full ingredient list before buying.');
  notes.push('Patch test: apply a little behind your ear for 2 or 3 days before using it on your face. Add one new product at a time.');
  const alert = el('div', 'alert');
  alert.append(...notes.map(n => el('p', '', n)));
  box.append(alert);

  const out = $('#result');
  out.replaceChildren(box, part('Morning', routine.morning), part('Night', routine.night));
  const actions = el('div', 'actions');
  const print = el('button', 'btn cap', 'Save or print my routine');
  print.onclick = () => window.print();
  actions.append(print);
  out.append(actions);
  out.hidden = false;
  out.scrollIntoView();
}

function part(label, steps) {
  const wrap = el('div');
  wrap.append(el('h2', 'time', label));
  steps.forEach((s, i) => {
    const block = el('div', 'step');
    const head = el('header');
    const left = el('div');
    left.append(el('span', 'cap mute', `${label} · Step ${i + 1}`), el('h3', '', s.title));
    head.append(left, el('p', '', s.why));
    const grid = el('div', 'prod');
    grid.append(...PRODUCTS[s.cat].map((p, n, all) => {
      const card = el('article');
      const fig = el('figure');
      const img = el('img');
      img.src = p.img;
      img.alt = `${p.brand} ${p.name}`;
      img.loading = 'lazy';
      img.onerror = () => img.replaceWith(el('span', 'mute', 'Photo unavailable'));
      fig.append(img);
      const tier = all.length === 3 ? ['Budget', 'Mid', 'Premium'][n] + ' pick · ' : '';
      const link = el('a', 'link cap', 'Official page');
      link.href = p.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      card.append(fig, el('span', 'cap mute', p.brand), el('h4', '', p.name),
        el('p', 'mute', `${tier}about ₹${p.price}`), link);
      return card;
    }));
    block.append(head, grid);
    wrap.append(block);
  });
  return wrap;
}
