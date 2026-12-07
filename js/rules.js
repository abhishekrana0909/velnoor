// The routine is chosen by these fixed rules, never by the AI.
export const CONCERNS = {
  acne: 'Pimples', marks: 'Dark spots or tan', dryness: 'Dryness', pores: 'Oil and pores',
  redness: 'Redness or stinging', dull: 'Dull or rough skin', lines: 'Fine lines'
};

// What each concern means and what helps. Fixed text, not written by the AI.
export const INSIGHTS = {
  acne: ['Pimples form when pores get blocked with oil and dead skin.', 'Gentle cleansing and salicylic acid. Avoid squeezing.'],
  marks: ['Spots and tan are extra pigment, often left by sun or old pimples.', 'Daily sunscreen first, then niacinamide, vitamin C or alpha arbutin.'],
  dryness: ['Dry skin is losing water faster than it can hold it.', 'Ceramides, hyaluronic acid and a gentle cleanser.'],
  pores: ['Extra oil makes the skin shine and pores look larger.', 'Niacinamide and light, oil-free layers. Pores cannot be closed, only made less visible.'],
  redness: ['Redness or stinging can mean the skin barrier is irritated.', 'Fewer products, calming ingredients and no strong acids.'],
  dull: ['A build-up of dead surface cells can make skin look flat or rough.', 'Gentle exfoliation now and then, plus daily moisture.'],
  lines: ['Fine lines come with time, sun and dryness.', 'Sunscreen every day, moisture, and a low-strength retinol if it suits you.']
};

const SERUMS = {
  salicylic: ['Salicylic acid serum', 'Clears inside the pores. Start 2 nights a week, then increase if your skin is comfortable.'],
  niacinamide: ['Niacinamide serum', 'Helps with oil, pores and marks, and is usually gentle.'],
  vitc: ['Vitamin C serum', 'Helps with dullness and dark spots. Use under sunscreen.'],
  arbutin: ['Alpha arbutin serum', 'Targets dark spots and tan. Give it 8 to 12 weeks.'],
  hyaluronic: ['Hyaluronic acid serum', 'Adds water to the skin. Apply on slightly damp skin.'],
  aha: ['Exfoliating acid (AHA)', 'Smooths rough, dull skin. Use 1 or 2 nights a week only.'],
  retinol: ['Low-strength retinol', 'For fine lines. Start 2 nights a week. Daily sunscreen is essential.']
};

export function buildRoutine({ type, concerns, age, pregnant, sensitive, rx }) {
  const has = c => concerns.includes(c);
  const gentle = sensitive || has('redness');
  const oily = type === 'oily' || (type === 'combination' && !has('dryness'));
  const teen = age === 'teen';
  const step = (cat, title, why) => ({ cat, title, why });
  const serum = cat => step(cat, ...SERUMS[cat]);

  const cleanser = oily && !gentle && !pregnant && !has('dryness')
    ? step('cleanOily', 'Salicylic acid cleanser', 'Removes excess oil without needing to scrub.')
    : step('cleanGentle', 'Gentle cleanser', 'Cleans without leaving skin tight.');
  const moisturiser = gentle
    ? step('calm', 'Calming moisturiser', 'Centella and barrier ingredients to settle irritated skin.')
    : oily
      ? step('moistGel', 'Oil-free moisturiser', 'Light hydration. Oily skin needs it too.')
      : step('moistRich', 'Ceramide moisturiser', 'Supports the skin barrier and holds water in.');
  const sunscreen = oily
    ? step('sunOily', 'Sunscreen for oily skin', 'The most important step. Reapply every 2 to 3 hours outdoors.')
    : step('sunDry', 'Hydrating sunscreen', 'The most important step. Reapply every 2 to 3 hours outdoors.');

  // One serum in the morning, one at night: never a pile of actives.
  let am = null;
  if (has('marks') || has('dull')) am = gentle || teen ? 'niacinamide' : 'vitc';
  else if (has('pores') || has('acne')) am = 'niacinamide';
  else if (has('dryness')) am = 'hyaluronic';

  let pm = null;
  const strongOk = !pregnant && !gentle && !rx;
  if (!rx) {
    if (has('acne') && strongOk) pm = 'salicylic';
    else if (has('lines') && strongOk && !teen) pm = 'retinol';
    else if (has('marks') && strongOk && !teen) pm = 'arbutin';
    else if (has('dull') && strongOk && !teen) pm = 'aha';
    else if (has('dryness') || gentle) pm = 'hyaluronic';
    else if (concerns.length) pm = 'niacinamide';
  }
  if (pm === am) pm = null;

  const notes = [];
  if (pregnant) notes.push('Pregnancy or breastfeeding: retinoids and strong acids are left out. Show this routine to your doctor before starting.');
  if (rx) notes.push('You use a prescription medicine, so no night treatment is added. Ask your doctor before adding anything.');
  if (gentle) notes.push('Sensitive or reddened skin: strong actives are left out.');
  if (teen) notes.push('Under 18: the routine is kept simple. Ask a parent, and see a doctor for stubborn pimples.');

  return {
    morning: [cleanser, am && serum(am), moisturiser, sunscreen].filter(Boolean),
    night: [cleanser, pm && serum(pm), moisturiser].filter(Boolean),
    notes
  };
}

export const LIBRARY = [
  ['Sunscreen', 'Daily protection', 'The best-supported step against tanning, dark spots and early ageing.'],
  ['Salicylic acid', 'Pimples, pores', 'An oil-soluble acid that works inside the pore.'],
  ['Benzoyl peroxide', 'Pimples', 'Well studied for acne. Can dry skin and bleach fabric.'],
  ['Adapalene', 'Pimples (ask a doctor)', 'A retinoid for acne. Not for use in pregnancy.'],
  ['Niacinamide', 'Oil, marks', 'Vitamin B3. Supports the barrier and is usually well tolerated.'],
  ['Vitamin C', 'Dullness, spots', 'An antioxidant that helps even out skin tone.'],
  ['Alpha arbutin', 'Dark spots', 'Slows the extra pigment that makes spots.'],
  ['Azelaic acid', 'Pimples, marks', 'Useful for both. Often chosen by doctors for sensitive cases.'],
  ['Ceramides', 'Dry skin', 'Fats found naturally in the skin barrier.'],
  ['Hyaluronic acid', 'Hydration', 'Draws water into the surface of the skin.'],
  ['Glycerin and squalane', 'Dryness', 'Simple, dependable moisturising ingredients.'],
  ['Centella and panthenol', 'Calming', 'Used to soothe stressed skin.'],
  ['Glycolic and lactic acid', 'Rough, dull skin', 'Loosen dead surface cells. Increase sun care.'],
  ['Retinol', 'Fine lines', 'Gradual results over months. Not for use in pregnancy.'],
  ['Caffeine', 'Puffy eyes', 'May reduce puffiness for a short while.']
];
