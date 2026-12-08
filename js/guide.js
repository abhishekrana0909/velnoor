import { el, productGrid, budgetBar } from './cards.js?v=2';

const $ = s => document.querySelector(s);
document.querySelectorAll('#hf .chips').forEach(group => {
  const buttons = [...group.children];
  buttons.forEach(b => b.setAttribute('aria-pressed', 'false'));
  group.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    if ('single' in group.dataset) buttons.forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', String(on));
    $('#hfError').textContent = '';
  });
});
const chosen = name => [...document.querySelectorAll(`[data-name="${name}"] [aria-pressed="true"]`)].map(b => b.value);

// Fixed rules for hands and feet. Same safety idea as the face routine: few steps, nothing harsh.
export function handsFeet({ hands, feet, diabetes, pregnant }) {
  const step = (cat, title, why) => ({ cat, title, why });
  const tan = hands.includes('tan') && !pregnant;
  const day = [
    tan ? step('tanBody', 'Brightening lotion on hands', 'Niacinamide or vitamin C for an even tone. Apply before sunscreen.')
      : step('handCream', 'Hand cream', 'After every wash, while hands are still slightly damp.'),
    step('bodySun', 'Sunscreen on hands', 'The backs of the hands tan easily. Reapply after washing.')
  ];
  const night = [];
  const both = hands.includes('dry') && feet[0] === 'rough';
  if (both) night.push(step('repair', 'Rich repair cream for hands and feet', 'A thick layer at bedtime. Cotton gloves and socks on top help it work overnight.'));
  else if (hands.includes('dry')) night.push(step('repair', 'Rich repair cream for hands', 'A thick layer at bedtime. Cotton gloves on top help it work overnight.'));
  else if (hands.length) night.push(step('handCream', 'Hand cream', 'A generous layer before bed.'));
  if (hands.includes('cuticle')) night.push(step('cuticle', 'Cuticle oil', 'Massage into the cuticles. Do not cut or push them back.'));
  if (feet[0] === 'cracked') night.push(step('heel', 'Heel cream', 'On clean, slightly damp heels. A thin layer of petroleum jelly and cotton socks on top.'));
  if (feet[0] === 'rough' && !both) night.push(step('repair', 'Urea cream for feet', 'Softens rough, dry skin. Cotton socks on top.'));

  const notes = [];
  if (diabetes) notes.push('Diabetes: check your feet every day. No blades, pumice stones or strong scrubs. Show any crack, cut or sore to a doctor quickly.');
  if (pregnant) notes.push('Pregnancy or breastfeeding: brightening lotions are left out. Show this routine to your doctor and check each label.');
  if (pregnant && feet.length) notes.push('Some foot creams contain salicylic acid. Ask your doctor before using one on large areas.');
  notes.push('See a doctor for cracks that bleed, painful or scaly hands, or nails that turn thick, yellow or crumbly.');
  notes.push('Patch test: apply a little on your inner arm twice a day for 7 to 10 days. Stop anything that stings or turns red.');
  return { day, night, notes };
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

$('#hf').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.elements;
  const answers = { hands: chosen('hands'), feet: chosen('feet'), diabetes: f.diabetes.checked, pregnant: f.pregnant.checked };
  if (!answers.hands.length && !answers.feet.length) {
    $('#hfError').textContent = 'Choose at least one thing for your hands or feet.';
    return;
  }
  const r = handsFeet(answers);
  const out = $('#hfResult');
  const left = el('div', 'summary');
  const title = el('div', 'head');
  title.append(el('span', 'cap mute', 'Chosen for you'), el('h2', '', 'Your hands & feet routine'));
  const alert = el('div', 'alert');
  alert.append(...r.notes.map(n => el('p', '', n)));
  left.append(title, alert);
  const plan = el('div', 'plan');
  const cols = el('div', 'plan-cols');
  cols.append(part('Day', r.day));
  if (r.night.length) cols.append(part('Night', r.night));
  plan.append(budgetBar(plan), cols);
  out.replaceChildren(left, plan);
  out.hidden = false;
  out.scrollIntoView();
});

// Guide cards: one open at a time, its text opens right under the card's row.
const cards = [...document.querySelectorAll('#cards .card')];
function close() {
  cards.forEach(c => { c.setAttribute('aria-expanded', 'false'); c.querySelector('.plus').textContent = '+'; });
  document.querySelectorAll('#cards .open').forEach(p => { p.hidden = true; $('#panels').append(p); });
}
cards.forEach((card, i) => card.addEventListener('click', () => {
  const was = card.getAttribute('aria-expanded') === 'true';
  close();
  if (was) return;
  const cols = getComputedStyle($('#cards')).gridTemplateColumns.split(' ').length;
  const last = cards[Math.min(Math.ceil((i + 1) / cols) * cols, cards.length) - 1];
  const panel = $('#' + card.getAttribute('aria-controls'));
  last.after(panel);
  panel.hidden = false;
  card.setAttribute('aria-expanded', 'true');
  card.querySelector('.plus').textContent = '−';
}));
// A link to one guide (e.g. #hands) opens that card.
const opened = location.hash.slice(1);
const fromLink = cards.find(c => c.getAttribute('aria-controls') === 'g-' + opened);
if (fromLink) {
  fromLink.click();
  addEventListener('load', () => fromLink.scrollIntoView({ behavior: 'instant', block: 'start' }));
}
