// Bunk engine: pure functions, no DOM. Used by the prototype, the deck and the film, so the numbers always match.
// Everything under COST is our assumption except GST (5% on restaurant food sold through an app).
const TIERS = [[15, 119], [25, 109], [40, 99]];            // pool size -> what everyone pays
const COST = { gst: .05, kitchen: 64, pack: 3, upi: 1.5, waste: 2, vehicle: 350, captain: 150 };
const MIN = TIERS[0][0];

// ---- mess menu -> how many will bunk. Transparent word weights; student votes move them. ----
const WORDS = { lauki: 30, tinda: 34, karela: 28, turai: 28, kaddu: 26, parwal: 22, baingan: 18, 'mix veg': 12, khichdi: 10, soyabean: 14, dal: 4,
  rajma: -14, chole: -14, paneer: -26, chicken: -30, biryani: -26, egg: -14, pulao: -8, 'gulab jamun': -12, 'ice cream': -12, kheer: -8 };
const BASE = 40, OPEN_AT = 60;
function score(menu, votes = {}) {
  const m = menu.toLowerCase(), why = [];
  let s = BASE;
  for (const [w, k] of Object.entries(WORDS)) if (m.includes(w)) { const d = k + (votes[w] || 0); s += d; why.push([w, d]); }
  why.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  return { s: Math.max(5, Math.min(95, s)), why };
}
// ---- pool maths ----
const priceAt = n => TIERS.reduce((p, [k, v]) => n >= k ? v : p, TIERS[0][1]);
const nextTier = n => TIERS.find(([k]) => n < k) || null;
function pnl(n, price = priceAt(n)) {
  const net = price / (1 + COST.gst), per = net - COST.kitchen - COST.pack - COST.upi - COST.waste, trip = COST.vehicle + COST.captain;
  return { price, net, per, trip, gmv: n * price, kitchen: n * COST.kitchen, margin: n * per - trip, each: n ? per - trip / n : 0, breakEven: Math.ceil(trip / per) };
}
if (typeof module !== 'undefined') {
  module.exports = { TIERS, COST, MIN, score, priceAt, nextTier, pnl, OPEN_AT };
  if (require.main === module) {
    const a = require('assert');
    a.equal(priceAt(3), 119); a.equal(priceAt(25), 109); a.equal(priceAt(60), 99);
    for (const [k] of TIERS) a.ok(pnl(k).margin > 0, 'every tier must cover its trip');
    a.ok(score('Lauki, dal, roti').s >= OPEN_AT); a.ok(score('Paneer, pulao').s < OPEN_AT);
    a.ok(score('Lauki', { lauki: -20 }).s < score('Lauki').s);
    a.equal(nextTier(40), null);
    for (const n of [12, 15, 25, 40, 60]) { const p = pnl(n); console.log(n, p.price, 'per', p.per.toFixed(1), 'drop', p.margin.toFixed(0), 'each', p.each.toFixed(1), 'BE', p.breakEven); }
    for (const m of ['Lauki kofta, dal, roti', 'Tinda, dal, rice', 'Rajma, rice, salad', 'Karela, dal, roti', 'Paneer, pulao, gulab jamun', 'Chole, puri, kheer', 'Mix veg, khichdi, papad']) console.log(score(m).s, m);
  }
}
