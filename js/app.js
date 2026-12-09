import { el, photos, reveal, productGrid, budgetBar } from './cards.js?v=2';
import './guide.js?v=4';
import './checker.js?v=3';
import './motion.js?v=8';
import { CONCERNS, INSIGHTS, LIBRARY, buildRoutine } from './rules.js?v=3';
import { AI_ENDPOINT } from './config.js?v=2';
import { closeUps } from './zoom.js';

const $ = s => document.querySelector(s);
photos();

$('#lib').append(...LIBRARY.map(([name, use, text]) => {
  const a = el('article', 'fade');
  a.append(el('span', 'cap mute', use), el('h3', '', name), el('p', '', text));
  return a;
}));

reveal();

// Choice chips
document.querySelectorAll('#form .chips').forEach(group => {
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
let photo = null, full = null; // full: sharper copy for close-ups, never uploaded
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
    const big = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    full = el('canvas');
    full.width = Math.round(bmp.width * big);
    full.height = Math.round(bmp.height * big);
    full.getContext('2d').drawImage(bmp, 0, 0, full.width, full.height);
    $('#preview').src = photo;
    $('#preview').hidden = false;
    $('#dropText').hidden = true;
    $('#consentRow').hidden = !AI_ENDPOINT;
    const warn = light < 70 ? 'This photo looks dark. Try again facing a window.'
      : light > 215 ? 'This photo looks very bright. Try softer light.' : '';
    if (warn || AI_ENDPOINT) $('#photoNote').textContent = warn || 'Photo ready.';
  } catch {
    photo = full = null;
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

  let ai = null, aiNote = '', shots = null;
  if (AI_ENDPOINT && photo) {
    const btn = $('#submit');
    btn.disabled = true;
    btn.textContent = 'Reading your skin…';
    try {
      const cutting = closeUps(full);
      ai = await readPhoto();
      shots = await cutting;
      if (!ai.face_visible) { aiNote = 'No clear face was found in the photo, so this routine uses your answers only.'; ai = null; }
    } catch {
      aiNote = 'The photo could not be read just now, so this routine uses your answers only.';
    }
    btn.disabled = false;
    btn.textContent = 'Create my routine';
  }
  show(answers, ai, aiNote, shots);
});

const SAID = { forehead: /forehead/i, nose: /nose/i, cheeks: /cheek/i, chin: /chin/i, under_eyes: /under[- ]?(your )?eyes?|around (the |your )?eyes/i };

function strip(list) {
  const row = el('div', 'shots');
  row.append(...list.map(s => {
    const fig = el('figure');
    const img = el('img');
    img.src = s.src;
    img.alt = `Close-up of your ${s.label.toLowerCase()}`;
    fig.append(img, el('figcaption', '', s.label));
    return fig;
  }));
  return row;
}

function show(answers, ai, aiNote, shots) {
  const seen = ai ? ai.findings.filter(x => CONCERNS[x.key]) : [];
  const concerns = [...new Set([...answers.concerns, ...seen.map(x => x.key)])];
  const routine = buildRoutine({ ...answers, concerns });

  const box = el('div', 'summary');
  const head = el('div', 'head');
  head.append(el('span', 'cap mute', 'Your skin report'), el('h2', '', ai ? 'What we see in your skin' : 'What your answers tell us'));
  box.append(head);

  if (ai) {
    if (ai.photo_quality === 'poor') aiNote = 'The photo quality was low, so treat the photo findings with caution.';
    const intro = el('div', 'verdict');
    const img = el('img');
    img.src = photo;
    img.alt = 'The photo you analyzed';
    const words = el('div');
    const names = seen.map(x => CONCERNS[x.key].toLowerCase()).join(', ');
    words.append(el('span', 'cap mute', 'Result'),
      el('h3', '', seen.length ? `Noticed: ${names}` : 'Nothing major stands out'),
      el('p', '', ai.summary || (seen.length ? 'The details are listed below.' : 'Your skin looks fairly even in this photo.')));
    intro.append(img, words);
    box.append(intro);
    const big = el('div', 'big');
    const stat = (n, label) => { const d = el('div'); d.append(el('b', '', String(n)), label); big.append(d); };
    stat(seen.length, seen.length === 1 ? 'thing noticed' : 'things noticed');
    if (shots) stat(478, 'face points read');
    stat(routine.morning.length + routine.night.length, 'steps chosen');
    box.append(big);

    const areas = el('ul', 'areas');
    const width = { mild: 36, moderate: 66, marked: 100 };
    areas.append(...(ai.observations || []).filter(o => o.level !== 'none').map(o => {
      const li = el('li');
      const top = el('div');
      top.append(el('span', '', CONCERNS[o.key]), el('span', 'level', o.level));
      const meter = el('div', 'meter');
      const fill = el('i');
      fill.style.width = width[o.level] + '%';
      meter.append(fill);
      li.append(top, meter, el('p', 'mute', o.note));
      // If the AI named no area, use the places its own sentence mentions.
      const where = o.areas?.length ? o.areas : Object.entries(SAID).filter(([, re]) => re.test(o.note)).map(([k]) => k);
      const found = shots ? where.flatMap(x => shots[x] || []) : [];
      if (found.length) li.append(strip(found));
      return li;
    }));
    box.append(areas);
    if (!shots) box.append(el('p', 'mute', 'Close-ups need a straight photo showing your whole face.'));
    // Nothing flagged: still show the close-ups, labelled as what they are.
    if (shots && !seen.length) box.append(el('h3', 'sub', 'Close-ups from your photo'), strip(Object.values(shots).map(x => x[0])));
  }

  const dl = el('dl');
  const row = (k, v) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); dl.append(d); };
  row('Skin type (your answer)', answers.type[0].toUpperCase() + answers.type.slice(1));
  row('Your goals', answers.concerns.map(c => CONCERNS[c]).join(', ') || 'Healthy daily care');
  box.append(dl);

  if (concerns.length) {
    const more = el('details', 'more');
    more.append(el('summary', '', 'What it means and what helps'));
    box.append(more);
    more.append(...concerns.map(c => {
      const item = el('div', 'insight');
      const from = [seen.some(x => x.key === c) && 'seen in photo', answers.concerns.includes(c) && 'you told us'].filter(Boolean).join(' · ');
      item.append(el('span', 'cap mute', from), el('h4', '', CONCERNS[c]),
        el('p', '', INSIGHTS[c][0]), el('p', 'helps', INSIGHTS[c][1]));
      return item;
    }));
  }

  const notes = [...routine.notes];
  if (aiNote) notes.unshift(aiNote);
  if (ai) notes.push('A photo can miss things, and light or camera quality can change the result. This is not a medical diagnosis.');
  if (ai?.see_doctor) notes.unshift('Something in your photo is worth showing to a dermatologist before you try new products.');
  if (answers.allergy) notes.push('You have a known allergy: read each full ingredient list before buying.');
  notes.push('Patch test: apply a little on your inner arm twice a day for 7 to 10 days before using it on your face. Add one new product at a time.');
  const alert = el('div', 'alert');
  alert.append(...notes.map(n => el('p', '', n)));
  box.append(alert);

  const out = $('#result');
  const plan = el('div', 'plan');
  const title = el('div', 'head');
  title.append(el('span', 'cap mute', 'Chosen for you'), el('h2', '', 'Your routine, curated'));
  const cols = el('div', 'plan-cols');
  cols.append(part('Morning', routine.morning), part('Night', routine.night));
  plan.append(title, budgetBar(plan), cols);
  out.replaceChildren(box, plan);
  const actions = el('div', 'actions');
  const print = el('button', 'btn', 'Save or print my routine');
  print.onclick = () => window.print();
  actions.append(print);
  out.append(actions);
  out.hidden = false;
  out.scrollIntoView();
}

function part(label, steps) {
  const wrap = el('div');
  wrap.append(el('h3', 'time', label));
  steps.forEach((s, i) => {
    const block = el('div', 'step');
    const head = el('header');
    head.append(el('h3', '', `${i + 1}. ${s.title}`), el('p', '', s.why));
    block.append(head, productGrid(s.cat));
    wrap.append(block);
  });
  return wrap;
}
