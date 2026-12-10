// BinBuddy rules: item keywords -> bin + prep tip. Order matters: first match wins.
const RULES = [
  ['hazard', 'Hazardous drop-off', 'Never in any bin: fire and toxic risk. Take to a battery/e-waste or hazardous-waste point.',
    ['battery', 'batteries', 'vape', 'e-cigarette', 'phone', 'laptop', 'charger', 'cable', 'light bulb', 'fluorescent', 'paint', 'motor oil', 'pesticide', 'propane', 'aerosol full', 'thermometer', 'medicine', 'syringe', 'needle']],
  ['donate', 'Donate or reuse', 'Still usable? Give it a second life before it becomes waste.',
    ['clothes', 'shirt', 'jeans', 'jacket', 'shoes', 'toy', 'book', 'furniture', 'blanket', 'canned food', 'unopened food']],
  ['landfill', 'Trash (landfill)', 'Contaminates recycling. Put in the general bin.',
    ['greasy', 'greasy pizza box', 'chip bag', 'crisp packet', 'plastic bag', 'cling film', 'plastic wrap', 'styrofoam', 'polystyrene', 'coffee cup', 'paper cup', 'straw', 'diaper', 'nappy', 'tissue', 'napkin used', 'wet wipe', 'receipt', 'bubble wrap', 'ceramic', 'mirror', 'broken glass', 'drinking glass', 'toothbrush', 'cigarette', 'sponge', 'dryer sheet', 'pet waste']],
  ['compost', 'Compost / food waste', 'Food scraps and plain paper towels feed the compost, not the landfill.',
    ['banana', 'apple', 'peel', 'core', 'vegetable', 'fruit', 'coffee grounds', 'tea bag', 'eggshell', 'egg shell', 'bread', 'rice', 'pasta', 'leftovers', 'food', 'leaves', 'grass', 'flowers', 'paper towel', 'napkin', 'sawdust', 'nut shell']],
  ['recycle', 'Recycling', 'Empty, quick rinse, dry. Keep caps on plastic bottles; flatten cardboard.',
    ['bottle', 'can', 'tin', 'aluminum', 'aluminium', 'foil', 'jar', 'glass', 'cardboard', 'box', 'carton', 'newspaper', 'magazine', 'paper', 'envelope', 'mail', 'yogurt', 'tub', 'jug', 'milk', 'pizza box', 'aerosol', 'cereal']],
];
const norm = s => s.toLowerCase().replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ').trim();
function classify(item) {
  const t = norm(item);
  if (!t) return null;
  // shortcut: keyword list, not ML; misses unknown items (falls to "unsure"), upgrade with a vision model later.
  let best = null;
  for (const [bin, label, tip, words] of RULES)
    for (const w of words)
      if ((' ' + t + ' ').includes(' ' + w) && (!best || w.length > best.w.length)) best = { bin, label, tip, w };
  return best ? { item, bin: best.bin, label: best.label, tip: best.tip } :
    { item, bin: 'unsure', label: 'Check locally', tip: 'Not sure? When in doubt, leave it out of recycling and check your council’s list.' };
}
// Audit a whole list: share kept out of landfill.
function audit(text) {
  const rows = text.split(/[\n,;]+/).map(classify).filter(Boolean);
  const kept = rows.filter(r => ['recycle', 'compost', 'donate', 'hazard'].includes(r.bin)).length;
  return { rows, score: rows.length ? Math.round(100 * kept / rows.length) : 0 };
}
if (typeof module !== 'undefined') module.exports = { classify, audit };
