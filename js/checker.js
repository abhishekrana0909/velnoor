import { el, nav } from './cards.js?v=1';
import { readList, clashes } from './ingredients.js?v=1';

nav('checker');
const $ = s => document.querySelector(s);

const LEVEL = { note: 'Use with care', warn: 'Ask a doctor first', danger: 'Avoid' };

function product(label, r) {
  const box = el('div', 'result-box');
  box.append(el('span', 'cap mute', label), el('h3', '', `${r.found.length} known of ${r.total} ingredients`));
  const bad = r.found.filter(i => i.level === 'danger');
  if (bad.length) {
    const a = el('div', 'alert danger');
    a.append(el('p', '', `Contains ${bad.map(i => i.name.toLowerCase()).join(' and ')}. ${bad[0].caution}`));
    box.append(a);
  }
  const list = el('ul', 'ing');
  list.append(...r.found.map(i => {
    const li = el('li', i.level ? 'lv-' + i.level : '');
    const top = el('div');
    top.append(el('b', '', i.name), el('span', 'cap mute', i.level ? LEVEL[i.level] : i.role));
    li.append(top, el('p', '', i.does), el('p', 'mute', i.caution));
    return li;
  }));
  if (!r.found.length) list.append(el('li', '', 'None of these are in our list yet.'));
  box.append(list);
  if (r.unknown.length) {
    const d = el('details');
    d.append(el('summary', 'cap mute', `${r.unknown.length} not in our list (often bases, thickeners and preservatives)`), el('p', 'mute', r.unknown.join(', ')));
    box.append(d);
  }
  return box;
}

function together(a, b) {
  const box = el('div', 'result-box wide');
  box.append(el('span', 'cap mute', 'Using both together'));
  const found = clashes(a.found, b.found);
  if (!found.length) {
    box.append(el('h3', '', 'No known clash in our list'), el('p', 'mute', 'Still add one new product at a time, and stop anything that stings or turns red.'));
    return box;
  }
  box.append(el('h3', '', found.some(c => c[2] !== 'ok') ? 'Take care with these' : 'These work together'));
  const list = el('ul', 'ing');
  list.append(...found.map(([, , verdict, title, why]) => {
    const li = el('li', verdict === 'ok' ? '' : 'lv-note');
    const top = el('div');
    top.append(el('b', '', title), el('span', 'cap mute', verdict === 'ok' ? 'Fine' : verdict === 'one' ? 'Choose one' : 'Separate them'));
    li.append(top, el('p', '', why));
    return li;
  }));
  box.append(list);
  return box;
}

$('#check').addEventListener('submit', e => {
  e.preventDefault();
  const ta = $('#a').value.trim(), tb = $('#b').value.trim();
  if (!ta && !tb) {
    $('#checkError').textContent = 'Paste at least one ingredient list.';
    return;
  }
  $('#checkError').textContent = '';
  const a = ta && readList(ta), b = tb && readList(tb);
  const out = $('#out');
  const grid = el('div', 'results');
  if (a) grid.append(product('Product 1', a));
  if (b) grid.append(product(a ? 'Product 2' : 'Product', b));
  out.replaceChildren(grid);
  if (a && b) out.append(together(a, b));
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

$('#sample').onclick = () => {
  $('#a').value = 'Aqua, Glycerin, Retinol, Squalane, Niacinamide, Ceramide NP, Phenoxyethanol, Parfum';
  $('#b').value = 'Aqua, Glycolic Acid, Sodium Hydroxide, Panthenol, Allantoin, Linalool';
  $('#checkError').textContent = '';
};
