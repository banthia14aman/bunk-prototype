// Every screen is a pure function of state -> HTML. The film renders these same functions, so what you see there is the prototype.
// Layout follows the Swiggy app's own patterns (location header, search, dish cards with ADD, green cart bar, bill details,
// order tracking). Icons and food art are drawn here; no Swiggy artwork is used.
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEK = ['Rajma, jeera rice, salad', 'Lauki kofta, dal, roti', 'Paneer, pulao, gulab jamun', 'Tinda, dal, rice', 'Chole, puri, kheer', 'Karela, dal, roti', 'Mix veg, khichdi, papad'];
const DISHES = [
  { id: 'pb', name: 'Paneer bhurji + 3 roti', veg: true, g: 24, q: 'paneer bhurji', art: 'pb', rate: '4.4', votes: '1.2K', desc: 'Soft scrambled paneer, onion-tomato masala, 3 tawa roti. About 24 g protein.' },
  { id: 'cr', name: 'Chicken rice bowl', veg: false, g: 32, q: 'chicken rice bowl', art: 'cr', rate: '4.3', votes: '860', desc: 'Pepper chicken on jeera rice with salad. About 32 g protein.' }];
const HOSTEL = 'Nilgiri Hostel', GATE = 'Main gate, SDA side', KITCHEN = 'Partner kitchen, SDA Market (sample)';
const STAGES = ['open', 'locked', 'cooking', 'out', 'here', 'done'];
const STEP = { open: 'Pool open', locked: 'Pool locked, everyone paid', cooking: 'Kitchen is cooking', out: 'On the way, one vehicle', here: 'At the gate', done: 'Collected', failed: 'Did not fill' };
const CLOCK = { open: '4:20', locked: '6:00', cooking: '6:25', out: '7:55', here: '8:15', done: '8:19', failed: '6:00' };
const fresh = () => ({ day: 1, week: [...WEEK], votes: {}, voted: null, stage: 'open', n: 11, mine: null, dish: 'pb', tab: 'home', stamps: 4, booked: null, slot: null, log: [], sheet: null });
const rs = x => '₹' + Math.round(x).toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dishOf = s => DISHES.find(d => d.id === (s.mine ? s.mine.dish : s.dish));
const CODE = '4 7 1 9';

// ---- drawn icons (24 x 24, stroke) ----
const P = {
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/>',
  down: '<path d="m7 10 5 5 5-5"/>', right: '<path d="m10 7 5 5-5 5"/>', back: '<path d="M15 5 8 12l7 7"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>', mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v3.5"/>',
  share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4"/>',
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', bowl: '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0zM8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5"/>',
  bag: '<path d="M5 8h14l-1.2 12H6.2zM9 8V6.5a3 3 0 0 1 6 0V8"/>', dine: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2.2 1.2-3 3.5-3 6.5V13h3"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 2"/>', users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19c.6-3.3 3-5 6-5s5.4 1.7 6 5"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14c2.4.2 4 1.7 4.5 4.5"/>',
  tag: '<path d="M3.5 12.5 11 5h8v8l-7.5 7.5z"/><circle cx="15.5" cy="8.5" r="1.4"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  gate: '<path d="M4 21V8l8-4 8 4v13M8 21v-8h8v8M12 13v8"/>', user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6"/>',
};
const ic = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
const vegMark = v => `<i class="vm ${v ? 'v' : 'nv'}" role="img" aria-label="${v ? 'Veg' : 'Non-veg'}"></i>`;
const star = r => `<span class="rt"><b>★</b>${r}</span>`;
// simple drawn food plates
const ART = {
  pb: '<circle cx="50" cy="52" r="38" fill="#fff"/><circle cx="50" cy="52" r="30" fill="#f6c65b"/><circle cx="40" cy="46" r="5" fill="#fff6dc"/><circle cx="58" cy="44" r="6" fill="#fff6dc"/><circle cx="52" cy="60" r="5" fill="#fff6dc"/><circle cx="38" cy="60" r="3" fill="#d9541e"/><circle cx="62" cy="58" r="3" fill="#3f9a4a"/><circle cx="48" cy="38" r="2.5" fill="#3f9a4a"/><ellipse cx="84" cy="82" rx="16" ry="8" fill="#e7b874"/>',
  cr: '<circle cx="50" cy="52" r="38" fill="#fff"/><circle cx="50" cy="52" r="30" fill="#fbf3df"/><path d="M28 55c8-14 36-16 44 0-8 10-36 12-44 0z" fill="#b8642c"/><circle cx="44" cy="50" r="3" fill="#6b3416"/><circle cx="58" cy="54" r="3" fill="#6b3416"/><path d="M32 66h10M60 34h8" stroke="#3f9a4a" stroke-width="4" stroke-linecap="round"/>',
  rj: '<circle cx="50" cy="52" r="38" fill="#fff"/><circle cx="50" cy="52" r="30" fill="#8e2f1c"/><circle cx="42" cy="48" r="4" fill="#5c1a0e"/><circle cx="56" cy="56" r="4" fill="#5c1a0e"/><circle cx="52" cy="42" r="3" fill="#5c1a0e"/>',
  ds: '<circle cx="50" cy="52" r="38" fill="#fff"/><path d="M18 60 82 40l2 8-64 20z" fill="#e2a043"/><circle cx="30" cy="74" r="7" fill="#f2eee2"/><circle cx="72" cy="74" r="7" fill="#d9541e"/>',
  fr: '<circle cx="50" cy="52" r="38" fill="#fff"/><circle cx="50" cy="52" r="30" fill="#f3e2b0"/><circle cx="40" cy="46" r="3" fill="#3f9a4a"/><circle cx="58" cy="50" r="3" fill="#d9541e"/><circle cx="48" cy="60" r="3" fill="#fff7e0"/><circle cx="60" cy="40" r="3" fill="#3f9a4a"/>',
};
const art = (k, bg = '#ffe4d2') => `<svg class="art" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="16" fill="${bg}"/>${ART[k]}</svg>`;

function qr(text) {
  if (typeof qrcode === 'undefined') return '';
  const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg class="qr" viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-label="Pickup QR code"><path d="${d}"/></svg>`;
}
function ladder(n) {
  const max = 48, x = k => Math.min(100, k / max * 100);
  return `<div class="ladder"><div class="track"><i style="width:${x(n)}%"></i>${TIERS.map(([k]) => `<b style="left:${x(k)}%" class="${n >= k ? 'on' : ''}"></b>`).join('')}</div>
    <div class="steps">${TIERS.map(([k, p]) => `<span style="left:${x(k)}%" class="${n >= k ? 'on' : ''}"><strong>${rs(p)}</strong>${k} join</span>`).join('')}</div></div>`;
}
const nextNight = s => { for (let i = 1; i < 7; i++) { const d = (s.day + i) % 7; if (score(s.week[d], s.votes).s >= OPEN_AT) return DAYS[d]; } return 'none this week'; };
const hotNow = s => score(s.week[s.day], s.votes).s >= OPEN_AT;
const firstDish = s => esc(s.week[s.day].split(',')[0].trim().toLowerCase());
const head = (t, sub, right = '<i></i>') => `<div class="ph"><button class="ib" data-act="tab" data-v="home" aria-label="Back to home">${ic('back')}</button><div><b>${t}</b><span>${sub}</span></div>${right}</div>`;

// ---- Home: Bunk lives inside the Swiggy home screen for verified students ----
function vHome(s) {
  const on = hotNow(s), p = priceAt(s.n), h = HOSTEL.split(' ')[0];
  const hero = s.mine && s.stage !== 'failed' ? `<button class="hero live" data-act="tab" data-v="${s.stage === 'done' ? 'out' : 'drop'}"><span class="eyebrow">CAMPUS BUNK · ${STEP[s.stage].toUpperCase()}</span><b>${s.stage === 'here' ? 'Your dinner is at the gate' : s.stage === 'done' ? 'Dinner collected. +1 stamp' : `You're in. ${s.n} from ${h} at ${rs(p)}`}</b><span class="pill">${s.stage === 'done' ? 'My stamps' : 'Track'} ${ic('right', 'sm')}</span></button>`
    : on && s.stage === 'open' ? `<button class="hero" data-act="tab" data-v="tonight"><span class="eyebrow">CAMPUS BUNK · FOR STUDENTS</span><b>Mess has ${firstDish(s)} tonight?</b><span class="hs">${s.n} from ${h} are pooling dinner. ${rs(TIERS[0][1])} now, ${rs(TIERS[2][1])} if ${TIERS[2][0]} join. No delivery fee.</span><span class="pill">Join tonight's pool ${ic('right', 'sm')}</span>${art('pb', '#ffd2b8')}</button>`
    : `<button class="hero calm" data-act="tab" data-v="tonight"><span class="eyebrow">CAMPUS BUNK</span><b>Mess looks good tonight</b><span class="hs">No pool today. Next likely night: ${nextNight(s)}.</span><span class="pill">See the week ${ic('right', 'sm')}</span></button>`;
  return `<div class="loc"><span class="lp">${ic('pin')}</span><div><b>${HOSTEL} ${ic('down', 'sm')}</b><span>IIT Delhi, Hauz Khas, New Delhi</span></div><span class="av">${ic('user')}</span></div>
    <div class="search">${ic('search')}<span>Search for "paneer bhurji"</span><i></i>${ic('mic', 'or')}</div>
    <div class="tiles"><div class="tile"><b>FOOD</b><span>From restaurants</span>${art('fr', '#fff1e8')}</div><div class="tile"><b>INSTAMART</b><span>Groceries in minutes</span>${art('ds', '#eef7ee')}</div><button class="tile" data-act="tab" data-v="out"><b>DINEOUT</b><span>Eat out and save</span>${art('rj', '#f4eefc')}</button></div>
    <p class="sr">${ic('tag', 'sm or')} Student Rewards verified · IIT Delhi</p>
    ${hero}
    <h4 class="sec">Open now under ₹150 near campus</h4>
    <div class="rests">${[['ds', 'Sagar Dosa Corner', '4.3', '25-30 mins', 'South Indian', 'ITEMS AT ₹99'], ['rj', 'Rajma House', '4.1', '30-35 mins', 'North Indian, Thalis', '₹40 OFF ABOVE ₹149']].map(([a, n, r, t, c, o]) => `<div class="rest"><div class="ri">${art(a)}<span>${o}</span></div><b>${n}</b><p>${star(r)} · ${t}</p><p class="mu">${c}</p></div>`).join('')}</div>
    <p class="mu c small">Sample restaurants</p>`;
}

// ---- Campus Bunk page ----
function menuCard(s) {
  const r = score(s.week[s.day], s.votes), v = s.voted, on = r.s >= OPEN_AT;
  return `<section class="card mess"><div class="mh"><span>${HOSTEL.toUpperCase()} MESS · ${DAYS[s.day].toUpperCase()} DINNER</span><em class="${on ? 'hot' : 'ok'}">${on ? `Skip score ${r.s}` : 'Likely to eat in'}</em></div>
    <p class="items">${s.week[s.day].split(',').map(x => esc(x.trim())).join(' · ')}</p>
    <div class="chips"><button data-act="vote" data-v="bunk" class="${v === 'bunk' ? 'sel' : ''}">I'd skip this</button><button data-act="vote" data-v="eat" class="${v === 'eat' ? 'sel' : ''}">I'd eat this</button></div></section>`;
}
function dishCard(s, d, open) {
  const mine = s.mine && s.mine.dish === d.id, p = priceAt(s.n);
  return `<div class="dish"><div class="dt">${vegMark(d.veg)}<b>${d.name}</b><p class="pr">${p < TIERS[0][1] ? `<s>${rs(TIERS[0][1])}</s> ` : ''}${rs(p)}</p><p>${star(d.rate)} <span class="mu">(${d.votes})</span></p><p class="mu dd">${d.desc}</p></div>
    <div class="dimg">${art(d.art)}${mine ? `<span class="add done">${ic('check', 'sm')} IN</span>` : open && !s.mine ? `<button class="add" data-act="pick" data-v="${d.id}">ADD</button>` : ''}</div></div>`;
}
function vTonight(s) {
  const r = score(s.week[s.day], s.votes), on = r.s >= OPEN_AT, p = priceAt(s.n), nx = nextTier(s.n), open = s.stage === 'open';
  const hd = head('Campus Bunk', `${HOSTEL} · ${DAYS[s.day]} dinner`, s.mine && open ? `<button class="ib" data-act="share" aria-label="Invite your wing">${ic('share')}</button>` : '<i></i>');
  if (s.stage === 'failed') return `${hd}${menuCard(s)}<section class="card"><h3>Tonight's pool didn't fill</h3><p class="mu">It needed ${MIN} people. Your UPI hold has been released, no charge.</p></section>
    <h4 class="sec">Open now under ₹150</h4>${[['fr', 'Egg fried rice', 129, false], ['rj', 'Rajma chawal bowl', 119, true], ['ds', 'Masala dosa', 139, true]].map(([a, n, pr, v]) => `<div class="dish sm"><div class="dt">${vegMark(v)}<b>${n}</b><p class="pr">${rs(pr)}</p><p class="mu dd">Regular Swiggy menu, sample result</p></div><div class="dimg">${art(a)}</div></div>`).join('')}`;
  if (!on) return `${hd}${menuCard(s)}<section class="card calm"><h3>Mess looks good tonight</h3><p class="mu">No pool. Bunk only opens one when your hostel is likely to skip dinner.</p><p>Next likely night: <b>${nextNight(s)}</b></p></section>`;
  return `${hd}${menuCard(s)}
    <section class="card pool"><div class="offer">${ic('users', 'sm')}<span>${open ? 'Price drops for everyone as your hostel joins' : 'Pool locked. Final price for everyone'}</span></div>
      <div class="top"><div><p class="mu small">${open ? 'Everyone pays, right now' : 'Everyone paid'}</p><p class="price">${rs(p)}</p></div><div class="cnt"><b>${s.n}</b><span>joined</span></div></div>
      ${ladder(s.n)}
      <p class="nudge">${!open ? 'The kitchen has one order for all of you.' : s.n < MIN ? `${MIN - s.n} more and dinner is on` : nx ? `${nx[0] - s.n} more and it drops to ${rs(nx[1])} for all` : 'Lowest price unlocked'}</p>
      <div class="meta"><span>${ic('clock', 'sm')} Pool closes 6:00 pm</span><span>${ic('gate', 'sm')} Gate pickup 8:15 pm</span></div></section>
    <h4 class="sec">Tonight's two dishes <span class="mu small">one partner kitchen</span></h4>
    ${DISHES.map(d => dishCard(s, d, open)).join('<hr>')}
    <section class="card bill"><h4>Bill details</h4>
      <div class="row"><span>Item, pool price</span><b>${rs(p)}</b></div>
      <div class="row"><span>Delivery fee <em class="tag">POOLED</em></span><b><s class="mu">₹45</s> <span class="good">FREE</span></b></div>
      <div class="row"><span>Platform and packing fee</span><b class="good">FREE</b></div>
      <div class="row tot"><span>${s.mine && !open ? 'Paid' : 'To pay at 6 pm'}</span><b>${rs(p)}</b></div>
      <p class="save">${open ? `We hold ${rs(TIERS[0][1])} on UPI now. You pay the final pool price at 6 pm and the rest comes back.` : `You saved ${rs(TIERS[0][1] - p + 45)} on this dinner`}</p></section>
    <p class="mu c small">Prices include GST. Sample kitchen and prices.</p>`;
}

// ---- My drop: Swiggy-style order tracking ----
function vDrop(s) {
  const hd = head('My drop', `${HOSTEL} · ${DAYS[s.day]} dinner`);
  if (!s.mine) return `${hd}<section class="card calm"><h3>No dinner booked</h3><p class="mu">Join tonight's pool to get a pickup code.</p><button class="go" data-act="tab" data-v="tonight">See tonight's pool</button></section>`;
  if (s.stage === 'failed') return `${hd}<section class="card calm"><h3>No charge</h3><p class="mu">The pool didn't reach ${MIN}, so your ${rs(TIERS[0][1])} hold was released.</p></section>`;
  const i = STAGES.indexOf(s.stage), p = priceAt(s.n), d = dishOf(s), fin = s.stage === 'done';
  const title = { open: "You're in. Pool closes at 6 pm", locked: 'Pool locked, kitchen has the order', cooking: 'Your dinner is being cooked', out: 'On the way to the gate', here: 'Your dinner is at the gate', done: 'Collected. Enjoy!' }[s.stage];
  return `${hd}<section class="track-h ${s.stage === 'here' || fin ? 'g' : ''}"><p>${title}</p><b>${fin ? 'Collected 8:19 pm' : s.stage === 'here' ? 'Pick up by 8:45 pm' : 'At the gate 8:15 pm'}</b></section>
    <section class="card"><ol class="vline">${STAGES.slice(0, 5).map((k, j) => `<li class="${j < i || fin ? 'on' : j === i ? 'now' : ''}"><i>${j < i || fin ? ic('check', 'sm') : ''}</i><span>${STEP[k]}</span><em>${CLOCK[k]} pm</em></li>`).join('')}</ol></section>
    ${fin ? `<section class="card c"><div class="big">+1 stamp</div><p class="mu">${s.stamps} of 5 towards your wing's Dineout table</p><button class="go" data-act="tab" data-v="out">See my stamps</button></section>`
      : `<section class="card pass">${qr('BUNK-DEMO-4719')}<div><p class="mu small">Show at the gate, or say</p><p class="code">${CODE}</p><p class="mu small">A wingmate can collect with it</p></div></section>
      <section class="card cap"><span class="av">${ic('user')}</span><div><b>Gate captain</b><p class="mu small">Orange vest at ${GATE}. Scans your code and hands over your meal.</p></div></section>`}
    <section class="card bill"><div class="row"><span>${vegMark(d.veg)} ${d.name}</span><b>${s.stage === 'open' ? rs(TIERS[0][1]) : rs(p)}</b></div>
      <div class="row"><span>${s.stage === 'open' ? 'Held on UPI' : 'You paid'}</span><b>${s.stage === 'open' ? rs(TIERS[0][1]) : rs(p)}</b></div>
      ${s.stage !== 'open' && p < TIERS[0][1] ? `<div class="row"><span>Released back to you</span><b class="good">${rs(TIERS[0][1] - p)}</b></div>` : ''}
      ${s.stage === 'open' ? '<button class="ghost" data-act="leave">Leave pool, release my hold</button>' : ''}</section>`;
}

// ---- Dineout: five pooled dinners unlock a wing table ----
function vOut(s) {
  const full = s.stamps >= 5, left = 5 - s.stamps;
  return `${head('Dineout', 'Near IIT Delhi')}
    <section class="card stampc"><div class="offer">${ic('tag', 'sm')}<span>${full ? 'Wing table unlocked: extra 15% off' : `${left} more pooled dinner${left > 1 ? 's' : ''} to unlock a wing table`}</span></div>
      <div class="stamps">${[0, 1, 2, 3, 4].map(i => `<i class="${i < s.stamps ? 'on' : ''}">${i < s.stamps ? ic('check') : i + 1}</i>`).join('')}</div><p class="mu small">Every pooled dinner you collect adds a stamp. Five unlock an extra Dineout deal for your group.</p></section>
    <div class="dine"><div class="dimgw">${art('rj', '#f4eefc').replace('<svg', '<svg preserveAspectRatio="xMidYMid meet"')}<span>EXTRA 15% OFF FOR YOUR WING</span></div>
      <div class="dtx"><b>The Hauz Khas Social Table</b><p>${star('4.5')} · ₹1,200 for two · 2.1 km</p><p class="mu">Hauz Khas Village · sample restaurant</p></div></div>
    ${!full ? '<section class="card calm"><p class="mu">Collect one more pooled dinner to book with the student deal.</p></section>' : s.booked ? `<section class="card booked"><p class="mu small">Table booked</p><h3>Saturday, ${s.booked}</h3><p>Table for 6 · extra 15% off applied</p></section>`
      : `<section class="card"><h4>Saturday · table for 6</h4><div class="slots">${['7:30 pm', '8:00 pm', '8:30 pm'].map(t => `<button data-act="slot" data-v="${t}" class="${s.slot === t ? 'sel' : ''}">${t}</button>`).join('')}</div>
      <button class="go" data-act="book" ${s.slot ? '' : 'disabled'}>${s.slot ? `Book for ${s.slot}` : 'Pick a time'}</button></section>`}`;
}

// ---- bottom sheets and sticky bars ----
function sheet(s) {
  if (s.sheet === 'add') { const d = dishOf(s);
    return `<div class="sheet"><div><div class="sh">${vegMark(d.veg)}<b>${d.name}</b><button class="ib" data-act="closesheet" aria-label="Close">${ic('x')}</button></div>
      <div class="opt"><p class="ot">Pickup point</p><p class="radio"><i></i><span><b>${GATE}</b>Gate captain, 8:15 to 8:45 pm</span></p></div>
      <div class="opt"><p class="ot">How the pool works</p><p class="mu small">We hold ${rs(TIERS[0][1])} on UPI. At 6 pm everyone pays the same final price, ${rs(TIERS[2][1])} if ${TIERS[2][0]} join, and the rest comes back. If fewer than ${MIN} join, the hold is released and nothing is charged.</p></div>
      <button class="cta" data-act="join"><span>Hold ${rs(TIERS[0][1])} on UPI</span><b>Join pool ${ic('right', 'sm')}</b></button></div></div>`; }
  if (s.sheet === 'share') return `<div class="sheet"><div><div class="sh"><b>Invite your wing</b><button class="ib" data-act="closesheet" aria-label="Close">${ic('x')}</button></div>
    <p class="msg">Mess is <b>${firstDish(s)}</b> tonight. ${s.n} of us are getting dinner at the gate at 8:15. ${nextTier(s.n) ? `${nextTier(s.n)[0] - s.n} more and it's ${rs(nextTier(s.n)[1])} for everyone.` : `It's ${rs(priceAt(s.n))} each.`} You in?</p>
    <button class="cta" data-act="shared"><span>Demo: 4 friends join</span><b>Send to wing group ${ic('right', 'sm')}</b></button></div></div>`;
  return '';
}
function stickyBar(s) {
  if (s.sheet || !s.mine || s.stage === 'failed') return '';
  if (s.tab === 'tonight') return `<button class="cart" data-act="tab" data-v="drop"><span>${ic('check', 'sm')} You're in · ${dishOf(s).name}</span><b>My drop ${ic('right', 'sm')}</b></button>`;
  if (s.tab === 'home' && s.stage !== 'done') return `<button class="cart dark" data-act="tab" data-v="drop"><span>${ic('bowl', 'sm')} ${STEP[s.stage]} · gate 8:15 pm</span><b>Track ${ic('right', 'sm')}</b></button>`;
  return '';
}
function phone(s) {
  const views = { home: vHome, tonight: vTonight, drop: vDrop, out: vOut };
  return `<div class="phone"><div class="status"><b>${CLOCK[s.stage]}</b><span>5G <i></i></span></div>
    <main>${views[s.tab](s)}</main>${stickyBar(s)}
    <nav>${[['home', 'Home', 'home'], ['tonight', 'Campus', 'bowl'], ['drop', 'My drop', 'bag'], ['out', 'Dineout', 'dine']].map(([k, l, i]) => `<button data-act="tab" data-v="${k}" class="${s.tab === k ? 'sel' : ''}">${ic(i)}<span>${l}</span>${k === 'tonight' ? '<em>NEW</em>' : ''}</button>`).join('')}</nav>
    ${sheet(s)}</div>`;
}

// ---- Swiggy side (campus ops console) ----
function cal(s) {
  return `<section class="panel cal"><div class="ptitle"><h2>The mess menu is a demand calendar</h2><span class="mu small">${HOSTEL}, this week</span></div><div class="week">${s.week.map((m, i) => { const r = score(m, s.votes), on = r.s >= OPEN_AT;
    return `<button data-act="day" data-v="${i}" class="${on ? 'hot' : ''} ${i === s.day ? 'sel' : ''}"><b>${DAYS[i]}</b><span>${esc(m)}</span><em>${r.s}</em><small>${on ? 'Open a pool' : 'Stay out'}</small></button>`; }).join('')}</div>
    <p class="mu small">Skip score out of 95. ${score(s.week[s.day], s.votes).why.slice(0, 3).map(([w, d]) => `${w} ${d > 0 ? '+' : ''}${d}`).join(', ') || 'No known words'} on a base of ${BASE}. Student votes move these weights. <button class="link" data-act="edit">Type a different menu</button></p></section>`;
}
function dropPanel(s) {
  const p = pnl(s.n), ok = p.margin >= 0, live = hotNow(s);
  const nxt = { open: s.n < MIN ? 'Lock at 6 pm (pool too small)' : 'Lock the pool at 6 pm', locked: 'Kitchen starts cooking', cooking: 'Vehicle leaves the kitchen', out: 'Vehicle reaches the gate', here: "Scan the student's code" }[s.stage];
  return `<section class="panel drop2"><div class="ptitle"><h2>Tonight's drop</h2><span class="st">${STEP[s.stage]}</span></div>${!live && s.stage === 'open' ? '<p>No pool tonight. The mess menu scores too low to run a vehicle.</p>' : `
    <div class="kp"><div><b>${s.n}</b><span>meals</span></div><div><b>${rs(p.price)}</b><span>each</span></div><div class="${ok ? 'good' : 'bad'}"><b>${ok ? '' : '−'}${rs(Math.abs(p.margin))}</b><span>left for Swiggy</span></div></div>
    <table><tr><td>Students pay</td><td>${rs(p.gmv)}</td></tr><tr><td>GST at 5%</td><td>−${rs(p.gmv - s.n * p.net)}</td></tr><tr><td>Kitchen, ₹${COST.kitchen} a meal</td><td>−${rs(p.kitchen)}</td></tr><tr><td>Packing, UPI, waste</td><td>−${rs(s.n * (COST.pack + COST.upi + COST.waste))}</td></tr><tr><td>One vehicle + gate captain</td><td>−${rs(p.trip)}</td></tr></table>
    <p class="mu small">Breaks even at ${p.breakEven} meals at this price. Costs other than GST are our assumptions.</p>
    <div class="ctl">${s.stage === 'open' ? '<button data-act="add" data-v="1">+1 student</button><button data-act="add" data-v="10">+10 students</button>' : ''}${nxt ? `<button class="next" data-act="next">${nxt}</button>` : `<span class="fin">${ic('check', 'sm')} ${STEP[s.stage]}</span>`}</div>`}</section>`;
}
function ticket(s) {
  const a = Math.round(s.n * .55), k = s.stage !== 'open' && s.stage !== 'failed';
  return `<section class="tkt"><p class="th">KITCHEN ORDER · ONE PICKUP</p><p>${KITCHEN}</p>${k ? `<p><b>${a}</b> × Paneer bhurji + 3 roti<br><b>${s.n - a}</b> × Chicken rice bowl</p><p>Ready 7:45 pm.</p>` : '<p>Prints at 6:00 pm, after everyone has paid.</p>'}</section>`;
}
function trace(s) {
  return `<section class="panel trace"><div class="ptitle"><h2>Swiggy MCP calls</h2></div><p class="mu small"><i class="k"></i>already in Swiggy's MCP <i class="k new"></i>new tool Bunk needs</p><div class="log">${s.log.length ? s.log.slice(-9).reverse().map(l => `<div class="${l.isNew ? 'new' : ''}"><b>${l.srv}.${l.tool}</b><span>${esc(l.note)}</span></div>`).join('') : '<p class="mu small">Use the phone or the buttons. Each step shows the call behind it.</p>'}</div></section>`;
}
const ops = s => `<div class="ops"><div class="opsbar"><b>Swiggy</b><span>Campus ops console · IIT Delhi cluster (concept)</span></div>${cal(s)}<div class="cols">${dropPanel(s)}<div class="col">${ticket(s)}${trace(s)}</div></div></div>`;
if (typeof module !== 'undefined') module.exports = {};
