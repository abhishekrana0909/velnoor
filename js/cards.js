// Shared helpers: product cards and the budget filter.
import { PRODUCTS } from './products.js?v=2';

export const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};

export function photos(root = document) {
  root.querySelectorAll('[data-p]').forEach(i => {
    i.src = `https://images.pexels.com/photos/${i.dataset.p}/pexels-photo-${i.dataset.p}.jpeg?auto=compress&cs=tinysrgb&w=${i.dataset.w}`;
  });
}

export function reveal() {
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .12 });
  document.querySelectorAll('.fade').forEach(e => io.observe(e));
}

// One step's products: Budget, Mid and Premium picks, with a note the budget filter can show.
export function productGrid(cat) {
  const wrap = el('div', 'prodwrap');
  const grid = el('div', 'prod');
  grid.append(...PRODUCTS[cat].map((p, n, all) => {
    const card = el('article');
    card.dataset.price = p.price;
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
  const note = el('p', 'budget-note mute');
  note.hidden = true;
  wrap.append(grid, note);
  return wrap;
}

// Buttons that hide products above a price. A step never ends up empty: its lowest price stays.
export function budgetBar(scope) {
  const bar = el('div', 'budget');
  bar.append(el('span', 'cap mute', 'Budget per product'));
  const group = el('div', 'chips');
  const limits = [[0, 'Any price'], [300, 'Under ₹300'], [500, 'Under ₹500']];
  const apply = limit => {
    group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.value === limit)));
    scope.querySelectorAll('.prodwrap').forEach(w => {
      const cards = [...w.querySelectorAll('article')];
      let any = false;
      cards.forEach(c => { const ok = !limit || +c.dataset.price <= limit; c.hidden = !ok; any ||= ok; });
      const note = w.querySelector('.budget-note');
      note.hidden = any;
      if (!any) {
        const cheap = cards.reduce((a, b) => (+b.dataset.price < +a.dataset.price ? b : a));
        cheap.hidden = false;
        note.textContent = `Nothing here is under ₹${limit}. This is the lowest-priced pick.`;
      }
    });
  };
  group.append(...limits.map(([v, t]) => {
    const b = el('button', '', t);
    b.type = 'button';
    b.value = v;
    b.onclick = () => apply(v);
    return b;
  }));
  bar.append(group);
  apply(0);
  return bar;
}

const LINKS = [['index.html#ritual', 'The ritual', 'hide-m'], ['guide.html', 'Skin guide'], ['checker.html', 'Checker'], ['index.html#analyze', 'Analyze my skin']];
// Same navigation on every page.
export function nav(here) {
  const n = document.querySelector('nav');
  if (!n) return;
  const link = ([href, text, cls]) => {
    const a = el('a', cls || '', text);
    a.href = here === 'index' && href.startsWith('index.html') ? href.slice(10) : href;
    if (href === here + '.html') a.setAttribute('aria-current', 'page');
    return a;
  };
  const left = el('div'), right = el('div');
  left.append(...LINKS.slice(0, 2).map(link));
  right.append(...LINKS.slice(2).map(link));
  const logo = el('a', 'logo', 'Velnoor');
  logo.href = here === 'index' ? '#' : 'index.html';
  n.replaceChildren(left, logo, right);
}
