// Every screen is a pure function of state -> HTML. The film renders these same functions, so what you see there is the prototype.
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEK = ['Rajma, jeera rice, salad', 'Lauki kofta, dal, roti', 'Paneer, pulao, gulab jamun', 'Tinda, dal, rice', 'Chole, puri, kheer', 'Karela, dal, roti', 'Mix veg, khichdi, papad'];
const DISHES = [
  { id: 'pb', name: 'Paneer bhurji + 3 roti', tag: 'Veg', g: 24, q: 'paneer bhurji' },
  { id: 'cr', name: 'Chicken rice bowl', tag: 'Non-veg', g: 32, q: 'chicken rice bowl' }];
const GATE = 'Main gate, SDA side', KITCHEN = 'Partner kitchen, SDA Market (sample)';
const STAGES = ['open', 'locked', 'cooking', 'out', 'here', 'done'];
const STEP = { open: 'Pool open', locked: 'Locked', cooking: 'Cooking', out: 'On the way', here: 'At the gate', done: 'Collected', failed: 'Did not fill' };
const CLOCK = { open: '4:20 pm', locked: '6:00 pm', cooking: '6:25 pm', out: '7:55 pm', here: '8:15 pm', done: '8:19 pm', failed: '6:00 pm' };
const fresh = () => ({ day: 1, week: [...WEEK], votes: {}, voted: null, stage: 'open', n: 11, mine: null, dish: 'pb', tab: 'tonight', stamps: 4, booked: null, slot: null, log: [], sheet: null });
const rs = x => '₹' + Math.round(x).toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dishOf = s => DISHES.find(d => d.id === (s.mine ? s.mine.dish : s.dish));
const CODE = '4 7 1 9';
function qr(text) {
  if (typeof qrcode === 'undefined') return '';
  const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg class="qr" viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-label="Pickup QR code"><path d="${d}"/></svg>`;
}
function ladder(n) {
  const max = 48, x = k => Math.min(100, k / max * 100);
  return `<div class="ladder"><div class="track"><i style="width:${x(n)}%"></i>${TIERS.map(([k]) => `<b style="left:${x(k)}%" class="${n >= k ? 'on' : ''}"></b>`).join('')}</div>
    <div class="steps">${TIERS.map(([k, p]) => `<span style="left:${x(k)}%" class="${n >= k ? 'on' : ''}"><strong>${rs(p)}</strong>${k} in</span>`).join('')}</div></div>`;
}
function menuCard(s) {
  const r = score(s.week[s.day], s.votes), v = s.voted;
  return `<section class="menu"><p class="mono hd">HOSTEL MESS · ${DAYS[s.day].toUpperCase()} DINNER</p>
    <p class="mono items">${s.week[s.day].split(',').map(x => esc(x.trim())).join('<br>')}</p>
    ${r.s >= OPEN_AT ? '<span class="stamp">BUNK IT?</span>' : '<span class="stamp ok">EAT IN</span>'}
    <div class="votes"><button data-act="vote" data-v="bunk" class="${v === 'bunk' ? 'sel' : ''}">I'd skip this</button><button data-act="vote" data-v="eat" class="${v === 'eat' ? 'sel' : ''}">I'd eat this</button></div></section>`;
}
function vTonight(s) {
  const r = score(s.week[s.day], s.votes), on = r.s >= OPEN_AT, p = priceAt(s.n), nx = nextTier(s.n);
  if (s.stage === 'failed') return `${menuCard(s)}<section class="card"><h3>Tonight's pool didn't fill</h3><p>It needed ${MIN} people. You haven't been charged.</p>
    <p class="sub">Instead, open now under ₹150:</p>${['Egg fried rice', 'Rajma chawal bowl', 'Masala dosa'].map((d, i) => `<div class="row"><span>${d}</span><b>${rs([129, 119, 139][i])}</b></div>`).join('')}<p class="sub">From the regular Swiggy menu (sample results)</p></section>`;
  if (!on) return `${menuCard(s)}<section class="card quiet"><h3>Mess looks good tonight</h3><p>No pool. We only open one when your hostel is likely to skip dinner.</p>
    <p class="sub">Next likely night: <b>${nextNight(s)}</b></p></section>`;
  const open = s.stage === 'open';
  return `${menuCard(s)}<section class="card pool"><div class="top"><div><p class="sub">${open ? `Everyone pays, right now` : 'Final price for everyone'}</p><p class="price">${rs(p)}</p></div>
      <div class="cnt"><b>${s.n}</b><span>in the pool</span></div></div>
    ${ladder(s.n)}
    <p class="nudge">${!open ? 'Pool locked. The kitchen has the order.' : s.n < MIN ? `${MIN - s.n} more and dinner is on` : nx ? `${nx[0] - s.n} more and it drops to ${rs(nx[1])} for all` : 'Lowest price unlocked'}</p>
    ${s.mine ? `<div class="mine"><span>You're in: ${dishOf(s).name}</span><button data-act="tab" data-v="drop">See my drop</button></div>
      ${open ? '<div class="two"><button class="ghost" data-act="share">Invite my wing</button><button class="ghost" data-act="leave">Leave pool</button></div>' : ''}`
      : open ? `<div class="dishes">${DISHES.map(d => `<button data-act="dish" data-v="${d.id}" class="${s.dish === d.id ? 'sel' : ''}"><b>${d.name}</b><span>${d.tag} · about ${d.g} g protein</span></button>`).join('')}</div>
      <button class="go" data-act="join">Join, hold ${rs(TIERS[0][1])} on UPI</button><p class="sub c">You pay the final price. The rest is released at 6 pm.</p>` : '<p class="sub c">This pool has closed.</p>'}
    </section><p class="where">Pickup <b>8:15 to 8:45 pm</b>, ${GATE}</p>`;
}
const nextNight = s => { for (let i = 1; i < 7; i++) { const d = (s.day + i) % 7; if (score(s.week[d], s.votes).s >= OPEN_AT) return DAYS[d]; } return 'none this week'; };
function vDrop(s) {
  if (!s.mine) return `<section class="card quiet"><h3>No dinner booked</h3><p>Join tonight's pool to get a pickup code.</p><button class="go" data-act="tab" data-v="tonight">See tonight</button></section>`;
  if (s.stage === 'failed') return `<section class="card quiet"><h3>No charge</h3><p>The pool didn't reach ${MIN}, so your ${rs(TIERS[0][1])} hold was released.</p></section>`;
  const i = STAGES.indexOf(s.stage), p = priceAt(s.n);
  return `<section class="card drop"><h3>${s.stage === 'here' ? 'Your dinner is at the gate' : s.stage === 'done' ? 'Collected. Enjoy!' : s.stage === 'open' ? "You're in" : STEP[s.stage]}</h3>
    <p>${dishOf(s).name}</p><ol class="line">${STAGES.slice(0, 5).map((k, j) => `<li class="${j <= i ? 'on' : ''}"><i></i>${STEP[k]}</li>`).join('')}</ol>
    ${s.stage === 'done' ? `<div class="big">+1 stamp</div><button class="go" data-act="tab" data-v="out">See my stamps</button>` : `<div class="pass">${qr('BUNK-DEMO-4719')}<div><p class="sub">Or say the code</p><p class="code">${CODE}</p><p class="sub">A wingmate can collect with it</p></div></div>`}
    <div class="row"><span>${s.stage === 'open' ? 'Held on UPI' : 'You paid'}</span><b>${s.stage === 'open' ? rs(TIERS[0][1]) : rs(p)}</b></div>
    ${s.stage !== 'open' && p < TIERS[0][1] ? `<div class="row"><span>Released back to you</span><b class="good">${rs(TIERS[0][1] - p)}</b></div>` : ''}</section>`;
}
function vOut(s) {
  const full = s.stamps >= 5;
  return `<section class="card"><h3>${full ? 'Table unlocked' : `${5 - s.stamps} more for a wing dinner`}</h3><p>Five pooled dinners unlock an extra Dineout deal for your group.</p>
    <div class="stamps">${[0, 1, 2, 3, 4].map(i => `<i class="${i < s.stamps ? 'on' : ''}">${i < s.stamps ? 'BUNKED' : i + 1}</i>`).join('')}</div></section>
    ${!full ? '' : s.booked ? `<section class="card booked"><p class="sub">Dineout table booked</p><h3>Saturday, ${s.booked}</h3><p>Table for 6, Hauz Khas Village (sample restaurant)</p></section>`
      : `<section class="card"><h3>Saturday, table for 6</h3><p class="sub">Hauz Khas Village (sample restaurant)</p><div class="slots">${['7:30 pm', '8:00 pm', '8:30 pm'].map(t => `<button data-act="slot" data-v="${t}" class="${s.slot === t ? 'sel' : ''}">${t}</button>`).join('')}</div>
      <button class="go" data-act="book" ${s.slot ? '' : 'disabled'}>${s.slot ? 'Book the table' : 'Pick a time'}</button></section>`}`;
}
function phone(s) {
  return `<div class="phone"><header><span class="logo">bunk<i></i></span><span class="mono">${DAYS[s.day]} ${CLOCK[s.stage]}</span></header>
    <main>${{ tonight: vTonight, drop: vDrop, out: vOut }[s.tab](s)}</main>
    <nav>${[['tonight', 'Tonight'], ['drop', 'My drop'], ['out', 'Dineout']].map(([k, l]) => `<button data-act="tab" data-v="${k}" class="${s.tab === k ? 'sel' : ''}">${l}</button>`).join('')}</nav>
    ${s.sheet ? `<div class="sheet"><div><h3>Send to your wing</h3><p class="msg">Mess is <b>${esc(s.week[s.day].split(',')[0].toLowerCase())}</b> tonight. ${s.n} of us are getting dinner at the gate at 8:15. ${nextTier(s.n) ? `${nextTier(s.n)[0] - s.n} more and it's ${rs(nextTier(s.n)[1])} for everyone.` : `It's ${rs(priceAt(s.n))} each.`} You in?</p><button class="go" data-act="shared">Send, 4 friends join (demo)</button><button class="ghost" data-act="closesheet">Not now</button></div></div>` : ''}</div>`;
}
// ---- Swiggy side ----
function cal(s) {
  return `<section class="panel cal"><h2>The mess menu is a demand calendar</h2><div class="week">${s.week.map((m, i) => { const r = score(m, s.votes), on = r.s >= OPEN_AT;
    return `<button data-act="day" data-v="${i}" class="${on ? 'hot' : ''} ${i === s.day ? 'sel' : ''}"><b>${DAYS[i]}</b><span class="mono">${esc(m)}</span><em>${r.s}</em><small>${on ? 'open a pool' : 'stay out'}</small></button>`; }).join('')}</div>
    <p class="sub">Skip score out of 95. ${score(s.week[s.day], s.votes).why.slice(0, 3).map(([w, d]) => `${w} ${d > 0 ? '+' : ''}${d}`).join(', ') || 'No known words'} on a base of ${BASE}. Student votes move these weights. <button class="link" data-act="edit">Type a different menu</button></p></section>`;
}
function dropPanel(s) {
  const p = pnl(s.n), ok = p.margin >= 0, live = score(s.week[s.day], s.votes).s >= OPEN_AT, i = STAGES.indexOf(s.stage);
  const nxt = { open: s.n < MIN ? 'Lock at 6 pm (pool too small)' : 'Lock the pool at 6 pm', locked: 'Kitchen starts cooking', cooking: 'Vehicle leaves', out: 'Vehicle reaches the gate', here: 'Scan the student\'s code' }[s.stage];
  return `<section class="panel drop2"><h2>Tonight's drop</h2>${!live && s.stage === 'open' ? '<p>No pool tonight. The mess menu scores too low to run a vehicle.</p>' : `
    <div class="kp"><div><b>${s.n}</b><span>meals</span></div><div><b>${rs(p.price)}</b><span>each</span></div><div class="${ok ? 'good' : 'bad'}"><b>${ok ? '' : '−'}${rs(Math.abs(p.margin))}</b><span>left for Swiggy</span></div></div>
    <table><tr><td>Students pay</td><td>${rs(p.gmv)}</td></tr><tr><td>GST at 5%</td><td>−${rs(p.gmv - s.n * p.net)}</td></tr><tr><td>Kitchen, ₹${COST.kitchen} a meal</td><td>−${rs(p.kitchen)}</td></tr><tr><td>Packing, UPI, waste</td><td>−${rs(s.n * (COST.pack + COST.upi + COST.waste))}</td></tr><tr><td>One vehicle + gate captain</td><td>−${rs(p.trip)}</td></tr></table>
    <p class="sub">Breaks even at ${p.breakEven} meals at this price. Costs other than GST are our assumptions.</p>
    <div class="ctl">${s.stage === 'open' ? '<button data-act="add" data-v="1">+1 student</button><button data-act="add" data-v="10">+10 students</button>' : ''}${nxt ? `<button class="next" data-act="next">${nxt}</button>` : `<span class="fin">${STEP[s.stage]}</span>`}</div>`}</section>`;
}
function ticket(s) {
  const a = Math.round(s.n * .55), k = s.stage !== 'open' && s.stage !== 'failed';
  return `<section class="tkt mono"><p><b>KITCHEN ORDER</b></p><p>${KITCHEN}</p>${k ? `<p>${a} × Paneer bhurji + 3 roti<br>${s.n - a} × Chicken rice bowl</p><p>Ready 7:45 pm. One pickup.</p>` : '<p>Prints at 6:00 pm,<br>after everyone has paid.</p>'}</section>`;
}
function trace(s) {
  return `<section class="panel trace"><h2>Swiggy MCP calls</h2><p class="sub"><i class="k"></i>already in Swiggy's MCP <i class="k new"></i>new tool Bunk needs</p><div class="log">${s.log.length ? s.log.slice(-9).reverse().map(l => `<div class="${l.isNew ? 'new' : ''}"><b class="mono">${l.srv}.${l.tool}</b><span>${esc(l.note)}</span></div>`).join('') : '<p class="sub">Use the phone or the buttons. Each step shows the call behind it.</p>'}</div></section>`;
}
const ops = s => `<div class="ops">${cal(s)}<div class="cols">${dropPanel(s)}<div class="col">${ticket(s)}${trace(s)}</div></div></div>`;
if (typeof module !== 'undefined') module.exports = {};
