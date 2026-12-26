// State changes + the MCP call each one stands for. Tool names are from Swiggy's MCP docs (Dec 2026); responses are simulated.
const KEY = 'bunk-demo-v2';
let S; try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = fresh(); }
const call = (srv, tool, note, isNew = false) => S.log.push({ srv, tool, note, isNew });
const hot = () => score(S.week[S.day], S.votes).s >= OPEN_AT;
function openPool() {
  if (!hot()) return;
  call('food', 'search_menu', `"${DISHES[0].q}" and "${DISHES[1].q}" near the campus`);
  call('food', 'get_restaurant_menu', 'check the kitchen can batch both dishes');
  call('food', 'open_pool', `15 / 25 / 40 people, closes 6 pm`, true);
}
function resetDay(d) { const keep = { week: S.week, votes: S.votes, stamps: S.stamps }; S = Object.assign(fresh(), keep, { day: d }); openPool(); }
const ACT = {
  tab(v) { S.tab = v; if (v === 'out' && S.stamps >= 5 && !S.booked) { call('dineout', 'search_restaurants_dineout', 'tables for 6 near campus'); call('dineout', 'get_available_slots', 'Saturday evening'); } },
  vote(v) { if (S.voted === v) return; const was = S.voted, w = score(S.week[S.day], S.votes).why, dir = v === 'bunk' ? 4 : -4;
    for (const [k] of w) S.votes[k] = (S.votes[k] || 0) + dir * (was ? 2 : 1); S.voted = v; },
  dish(v) { S.dish = v; },
  pick(v) { if (S.stage !== 'open' || S.mine) return; S.dish = v; S.sheet = 'add'; },
  join() { S.sheet = null; if (S.stage !== 'open' || S.mine) return; S.mine = { dish: S.dish }; S.n++;
    call('food', 'update_food_cart', `1 × ${dishOf(S).name}`); call('food', 'get_payment_options', 'UPI hold, ₹119'); call('food', 'join_pool', `student ${S.n}, price now ${rs(priceAt(S.n))}`, true); },
  leave() { if (S.stage !== 'open' || !S.mine) return; S.mine = null; S.n--; call('food', 'flush_food_cart', 'left before 6 pm, hold released'); },
  share() { S.sheet = 'share'; }, closesheet() { S.sheet = null; },
  shared() { S.sheet = null; ACT.add(4); },
  add(v) { if (S.stage !== 'open') return; const a = priceAt(S.n); S.n = Math.min(90, S.n + +v); const b = priceAt(S.n); call('food', 'join_pool', `+${v}, now ${S.n}${b < a ? `. Price drops to ${rs(b)}` : ''}`, true); },
  day(v) { resetDay(+v); },
  edit() { const m = prompt('Dinner menu for ' + DAYS[S.day] + ' (separate dishes with commas)', S.week[S.day]); if (m && m.trim()) { S.week[S.day] = m.trim().slice(0, 60); resetDay(S.day); } },
  next() {
    if (S.stage === 'open' && S.n < MIN) { S.stage = 'failed'; call('food', 'settle_pool', 'too small: every hold released', true); call('food', 'search_menu', 'show regular dishes under ₹150'); return; }
    if (S.stage === 'done' || S.stage === 'failed') return;
    S.stage = STAGES[STAGES.indexOf(S.stage) + 1];
    if (S.stage === 'locked') { call('food', 'settle_pool', `${S.n} students charged ${rs(priceAt(S.n))}`, true); call('food', 'place_food_order', `one order, ${S.n} meals`); call('food', 'check_payment_status', 'paid'); call('food', 'confirm_order', 'kitchen order printed'); }
    if (S.stage === 'cooking') call('food', 'get_food_order_details', 'kitchen has accepted');
    if (S.stage === 'out') call('food', 'track_food_order', 'one vehicle, one stop');
    if (S.stage === 'here') { call('food', 'get_food_delivery_status', 'at the gate'); if (S.mine) S.tab = 'drop'; }
    if (S.stage === 'done' && S.mine) S.stamps = Math.min(5, S.stamps + 1);
  },
  slot(v) { S.slot = v; },
  book() { if (!S.slot) return; S.booked = S.slot; call('dineout', 'book_table', `6 people, Saturday ${S.slot}`); call('dineout', 'get_booking_status', 'confirmed'); },
  reset() { S = fresh(); openPool(); },
};
function draw() {
  const m = document.querySelector('#student main'), y = m ? m.scrollTop : 0, tab = m && m.dataset.tab;
  document.getElementById('student').innerHTML = phone(S); document.getElementById('ops').innerHTML = ops(S);
  const n = document.querySelector('#student main'); n.dataset.tab = S.tab; if (tab === S.tab) n.scrollTop = y;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'view') { document.body.dataset.view = b.dataset.v; document.querySelectorAll('[data-act=view]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  const f = b.dataset.act, v = b.dataset.v; ACT[f](v); localStorage.setItem(KEY, JSON.stringify(S)); draw();
  const again = document.querySelector(`[data-act="${f}"]${v ? `[data-v="${v}"]` : ''}`); if (again) again.focus({ preventScroll: true });
});
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { S = JSON.parse(e.newValue); draw(); } });   // two tabs stay in step
if (!S.log.length) openPool();
draw();
