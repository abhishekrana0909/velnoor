// Fixed ingredient list for the checker. Not written by AI at run time.
// level: '' = everyday, 'note' = use with care, 'warn' = ask a doctor, 'danger' = avoid.
export const INGREDIENTS = [
  { name: 'Niacinamide', re: /niacinamide|nicotinamide/, group: 'niacinamide', role: 'Oil, marks, barrier', does: 'Vitamin B3. Helps with oil, pores and uneven tone, and supports the skin barrier.', caution: 'Usually gentle.' },
  { name: 'Salicylic acid', re: /salicylic acid|betaine salicylate/, group: 'bha', role: 'Exfoliant (BHA)', does: 'An oil-soluble acid that clears inside pores. Used for pimples and blackheads.', caution: 'Can dry the skin. In pregnancy, ask your doctor before using it on large areas or in peels.', level: 'note' },
  { name: 'Glycolic acid', re: /glycolic acid/, group: 'aha', role: 'Exfoliant (AHA)', does: 'Loosens dead surface cells for smoother, brighter skin.', caution: 'Makes skin more sun-sensitive. Use sunscreen daily. Can sting.', level: 'note' },
  { name: 'Lactic acid', re: /lactic acid|sodium lactate/, group: 'aha', role: 'Exfoliant (AHA), moisture', does: 'A gentler AHA. At low strength it also helps skin hold water.', caution: 'Use sunscreen daily. Can sting on broken skin.', level: 'note' },
  { name: 'Mandelic acid', re: /mandelic acid/, group: 'aha', role: 'Exfoliant (AHA)', does: 'A slower, gentler AHA often chosen for sensitive skin.', caution: 'Use sunscreen daily.', level: 'note' },
  { name: 'Retinoid (retinol family)', re: /retinol|retinal\b|retinaldehyde|retinyl|hydroxypinacolone retinoate|granactive/, group: 'retinoid', role: 'Fine lines, texture', does: 'A vitamin A ingredient that slowly improves lines, texture and marks over months.', caution: 'Not for use in pregnancy or breastfeeding. Start 2 nights a week. Use sunscreen daily.', level: 'warn' },
  { name: 'Adapalene or tretinoin', re: /adapalene|tretinoin/, group: 'retinoid', role: 'Prescription retinoid', does: 'Strong retinoids used for acne and ageing.', caution: 'Use only as a doctor advises. Not for use in pregnancy.', level: 'warn' },
  { name: 'Benzoyl peroxide', re: /benzoyl peroxide/, group: 'bpo', role: 'Pimples', does: 'Kills acne bacteria. Well studied for acne.', caution: 'Can dry the skin and bleach towels and clothes.', level: 'note' },
  { name: 'Vitamin C', re: /ascorbic acid|ascorbyl|ascorbate/, group: 'vitc', role: 'Dullness, dark spots', does: 'An antioxidant that helps even out skin tone.', caution: 'Pure ascorbic acid can sting. Store away from light and heat.' },
  { name: 'Alpha arbutin', re: /arbutin/, role: 'Dark spots', does: 'Slows the extra pigment that forms spots and tan.', caution: 'Results take 8 to 12 weeks.' },
  { name: 'Azelaic acid', re: /azelaic acid|azeloyl/, role: 'Pimples, marks, redness', does: 'Helps pimples and dark marks. Often chosen for sensitive skin.', caution: 'May tingle at first.' },
  { name: 'Kojic acid', re: /kojic/, role: 'Dark spots', does: 'Reduces pigment for spots and tan.', caution: 'Can irritate or cause allergy in some people. Patch test first.', level: 'note' },
  { name: 'Tranexamic acid', re: /tranexamic acid/, role: 'Dark spots', does: 'Used on the skin for stubborn dark patches.', caution: 'Usually gentle on the skin.' },
  { name: 'Hyaluronic acid', re: /hyaluron/, role: 'Hydration', does: 'Draws water into the surface of the skin.', caution: 'Works best on slightly damp skin, sealed with a moisturiser.' },
  { name: 'Ceramides', re: /ceramide/, role: 'Barrier, dryness', does: 'Fats found naturally in the skin barrier. Help hold water in.', caution: 'Usually gentle.' },
  { name: 'Glycerin', re: /glycerin|glycerol/, role: 'Moisture', does: 'A simple, dependable ingredient that pulls water into the skin.', caution: 'Usually gentle.' },
  { name: 'Squalane', re: /squalane/, role: 'Moisture', does: 'A light oil that softens skin without feeling heavy.', caution: 'Usually gentle.' },
  { name: 'Panthenol', re: /panthenol/, role: 'Soothing, moisture', does: 'Provitamin B5. Soothes and moisturises.', caution: 'Usually gentle.' },
  { name: 'Centella', re: /centella|madecassoside|asiaticoside|madecassic|asiatic acid/, role: 'Calming', does: 'Used to soothe stressed or irritated skin.', caution: 'Usually gentle.' },
  { name: 'Allantoin', re: /allantoin/, role: 'Soothing', does: 'Softens and soothes the skin.', caution: 'Usually gentle.' },
  { name: 'Urea', re: /^(?!.*(imidazolidinyl|diazolidinyl)).*\burea\b/, role: 'Dry, rough skin', does: 'Moisturises and softens rough skin. Strong versions are used on cracked heels.', caution: 'Can sting on cracked or broken skin.' },
  { name: 'Vitamin E', re: /tocopherol|tocopheryl/, role: 'Antioxidant', does: 'Protects oils in the product and the skin from damage.', caution: 'Rarely causes allergy.' },
  { name: 'Peptides', re: /peptide|palmitoyl|matrixyl|argireline/, role: 'Firmness', does: 'Small protein pieces used in anti-ageing products.', caution: 'Usually gentle. Evidence is still growing.' },
  { name: 'Caffeine', re: /caffeine/, role: 'Puffiness', does: 'May reduce under-eye puffiness for a short while.', caution: 'Usually gentle.' },
  { name: 'Bakuchiol', re: /bakuchiol/, role: 'Fine lines', does: 'A plant ingredient used as a gentler retinol alternative.', caution: 'Less studied than retinol.' },
  { name: 'Licorice extract', re: /glycyrrhiz|licorice|liquorice/, role: 'Calming, tone', does: 'Calms redness and may help with uneven tone.', caution: 'Usually gentle.' },
  { name: 'Mineral sunscreen filter', re: /zinc oxide|titanium dioxide/, role: 'Sun protection', does: 'Blocks UV rays. Often gentle on sensitive skin.', caution: 'Can leave a white cast.' },
  { name: 'Chemical sunscreen filter', re: /avobenzone|butyl methoxydibenzoylmethane|octocrylene|octinoxate|ethylhexyl methoxycinnamate|bemotrizinol|bis-ethylhexyloxyphenol|tinosorb|uvinul|diethylamino hydroxybenzoyl|ethylhexyl triazone|homosalate|octisalate|ethylhexyl salicylate|drometrizole|methylene bis-benzotriazolyl|phenylbenzimidazole/, role: 'Sun protection', does: 'Absorbs UV rays. Modern filters are light and invisible.', caution: 'Rarely, one filter can cause allergy.' },
  { name: 'Fragrance', re: /\bfragrance\b|\bparfum\b|\bperfume\b|\baroma\b/, role: 'Scent', does: 'Adds smell only.', caution: 'One of the most common causes of skin allergy. Choose fragrance-free if your skin is sensitive.', level: 'note' },
  { name: 'Fragrance allergen', re: /\blinalool\b|\blimonene\b|\bcitral\b|\bgeraniol\b|\beugenol\b|\bcitronellol\b|\bcinnamal\b|\bcoumarin\b|hexyl cinnamal|benzyl salicylate|benzyl benzoate/, role: 'Scent part', does: 'A scent ingredient that must be named on labels because it can cause allergy.', caution: 'Avoid if you have a known fragrance allergy.', level: 'note' },
  { name: 'Tea tree oil', re: /tea tree|melaleuca/, role: 'Pimples', does: 'An essential oil with mild acne benefit.', caution: 'Can irritate or cause allergy. Never use it undiluted.', level: 'note' },
  { name: 'Drying alcohol', re: /alcohol denat|denatured alcohol|sd alcohol|^ethanol$|^alcohol$/, role: 'Texture', does: 'Makes gels feel light and dry quickly.', caution: 'High in the list, it can dry or sting sensitive skin.', level: 'note' },
  { name: 'Sodium lauryl sulfate', re: /sodium lauryl sulfate/, role: 'Cleanser', does: 'A strong foaming cleanser.', caution: 'Can dry or irritate the skin in leave-on use and frequent washing.', level: 'note' },
  { name: 'Hydroquinone', re: /hydroquinone/, role: 'Dark spots', does: 'A strong pigment reducer.', caution: 'Use only under a doctor. Long or wrong use can darken skin.', level: 'warn' },
  { name: 'Steroid', re: /clobetasol|betamethasone|mometasone|hydrocortisone|fluocinolone|triamcinolone|dexamethasone|fluticasone|beclomethasone/, role: 'Prescription medicine', does: 'A steroid medicine for skin disease.', caution: 'Use only on a prescription. Steroid creams used for fairness can thin skin and cause acne, marks and stretch lines.', level: 'danger' },
  { name: 'Mercury', re: /mercury|mercurous|mercuric|calomel|hydrargyr/, role: 'Not safe', does: 'Sometimes found in illegal skin-lightening creams.', caution: 'Toxic. Stop using the product.', level: 'danger' }
];

// Pairs checked across two products. verdict: 'ok' or 'apart' or 'one'.
export const CLASHES = [
  ['retinoid', 'aha', 'apart', 'Use on different nights', 'Both can irritate. Together they often cause redness and peeling.'],
  ['retinoid', 'bha', 'apart', 'Use on different nights', 'Both can irritate. Together they often cause redness and peeling.'],
  ['retinoid', 'bpo', 'apart', 'Use at different times', 'Benzoyl peroxide can make some retinoids work less well. Use one in the morning and one at night, unless your doctor gave them together.'],
  ['retinoid', 'retinoid', 'one', 'Pick one', 'Two retinoid products add irritation without much extra benefit.'],
  ['vitc', 'bpo', 'apart', 'Use at different times', 'Benzoyl peroxide can break down vitamin C.'],
  ['aha', 'bha', 'apart', 'Use on different days', 'Two exfoliating acids at once can over-exfoliate and sting.'],
  ['aha', 'aha', 'one', 'Pick one', 'Two AHA products at once can over-exfoliate.'],
  ['bha', 'bha', 'one', 'Pick one', 'Two salicylic acid products at once can dry the skin.'],
  ['niacinamide', 'vitc', 'ok', 'Fine together', 'An old myth says they cancel out. Many products combine them.']
];

// Split a pasted list into single ingredients.
export function splitList(text) {
  return text.toLowerCase().replace(/ingredients?\s*:/g, ' ').split(/[,;\n•·|]+/)
    .map(s => s.replace(/\*/g, '').replace(/\s+/g, ' ').trim()).filter(s => s.length > 1);
}

export function readList(text) {
  const parts = splitList(text);
  const found = [], unknown = [];
  parts.forEach(p => {
    const hits = INGREDIENTS.filter(i => i.re.test(p));
    if (!hits.length) unknown.push(p);
    hits.forEach(h => found.includes(h) || found.push(h));
  });
  return { found, unknown, total: parts.length };
}

export function clashes(a, b) {
  const ga = new Set(a.map(i => i.group).filter(Boolean)), gb = new Set(b.map(i => i.group).filter(Boolean));
  return CLASHES.filter(([x, y]) => (ga.has(x) && gb.has(y)) || (ga.has(y) && gb.has(x)));
}
