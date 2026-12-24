// The plan, the words and the controls. stage.js draws whatever this file says is on screen.
const { make, goal, savings, gap, needSip, needMonths, needPrice, from, WORLDS } = Pace;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const rupees = Charts.rupees;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const PEOPLE = {
  aarav: { kind: 'bike', price: 120000, months: 24, income: 35000, saved: 40000, sip: 3000 },
  riya: { kind: 'camera', price: 80000, months: 24, income: 35000, saved: 60000, sip: 1200 },   // Riya's monthly amount is the prototype's assumption
};
const NAMES = { bike: 'bike', camera: 'camera', house: 'deposit', cap: 'course', trip: 'trip' };
const state = {
  me: { ...PEOPLE.aarav }, world: 'case', view: 'home',
  month: 0, playing: false, playAt: 0, choice: null,   // home
  shocks: new Set(), last: null,                        // what if
  stop: 0, moved: null,                                 // mix: which moment, and the answer given
  lever: null, decided: null, history: [],              // fix it
};

/* ---------- the plan on screen ---------- */
// the first page is always Aarav's story; the inside pages use whatever was typed under Your goal
const who = () => state.view === 'home' ? PEOPLE.aarav : state.me;
const open = () => make({ ...who(), ...WORLDS[state.world], shocks: ['whatif', 'mix', 'approve'].includes(state.view) ? [...state.shocks] : [] });
const applied = (p, lever) => lever ? { ...p, [lever.key]: lever.value } : p;
const plural = n => `${n} more month${n === 1 ? '' : 's'}`;

function levers(p) {
  if (gap(p) <= 0) return [];
  const sip = needSip(p), months = needMonths(p), price = needPrice(p), name = NAMES[who().kind], out = [];
  out.push({ key: 'sip', value: sip, label: 'Save more', big: `+${rupees(sip - p.sip)} a month`, done: `${rupees(sip)} a month` });
  if (months) out.push({ key: 'months', value: months, label: 'Wait longer', big: plural(months - p.months), done: `${months} months` });
  if (price > 0) out.push({ key: 'price', value: price, label: 'Aim lower', big: `${rupees(price)} ${name}`, done: `a ${rupees(price)} ${name}` });
  return out;
}

function shown() {
  const p = open();
  if (state.view === 'home' && state.choice && state.choice !== 'keep') return applied(p, levers(p).find(l => l.key === state.choice));
  if (state.view === 'approve' && state.decided === 'yes') return applied(p, state.lever);
  return p;
}

/* the mix at the chosen moment: before the answer it is still the old one */
function moment() {
  const p = open(), all = Pace.stops(p), i = Math.min(state.stop, all.length - 1), at = all[i], before = i ? all[i - 1].share : at.share, share = !i || state.moved === 'yes' ? at.share : before;
  return { ...at, i, all, before, amount: savings(p, at.month) * (at.share - before) / 100, cost: i ? Pace.moveCost(p, before, at.share) : 0, mix: { debt: 100 - share, savings: share, equity: 0 } };
}

/* ---------- "what if": key, button, month it starts, what happens ({m} = that month), word on the signpost, months it lasts, "short if ..." ---------- */
const EVENTS = [
  ['job', 'I lose my job', 13, 'Nothing goes in for two months. Pace sells nothing to cover the break.', 'job lost', 2, 'you lose your job'],
  ['raise', 'I get a raise', 13, 'You put in 20% more each month from month {m}.', 'raise', 1, 'you get a raise'],
  ['inflation', 'Prices jump', 1, 'The price climbs 10% in the first year, then rises at the usual rate.', 'prices jump', 1, 'prices jump'],
  ['cut', 'RBI cuts rates', 7, 'From month {m} the debt fund earns half a point less a year.', 'rates down', 1, 'RBI cuts rates'],
  ['hike', 'RBI raises rates', 7, 'From month {m} the debt fund earns half a point more a year.', 'rates up', 1, 'RBI raises rates'],
  ['dip', 'Shares fall 15%', 18, 'Your road stays the same. None of this money is in shares, so there is nothing to sell.', 'shares fell'],
  ['rally', 'Shares jump 25%', 12, 'Your road stays the same. None of this money is in shares, and Pace does not chase a rally.', 'shares rose'],
  ['equity', 'All in shares', 1, 'Pace would not do this. If shares fell just before your date, there would be no time to recover.'],
];
// the events that change the sums, as "... if you lose your job and prices jump"
const because = () => { const on = EVENTS.filter(e => e[6] && state.shocks.has(e[0])).map(e => e[6]); return on.length ? ` if ${on.join(', ').replace(/, ([^,]*)$/, ' and $1')}` : ''; };

/* ---------- words ---------- */
function say(sel, text) {
  const el = $(sel); if (el.textContent === text) return;
  el.textContent = text;
  if (!calm) el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: sel === '#s' ? 90 : 0, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'backwards' });
}
function words() {
  const p = shown(), base = open(), name = NAMES[who().kind], price = goal(p, p.months), short = gap(p);
  const set = (h, s) => { say('#h', h); say('#s', s); };
  if (state.view === 'home') {
    const now = rupees(p.price), pct = Math.min(99, Math.round(savings(base, base.months) / goal(base, base.months) * 100));
    if (state.choice === 'keep') set(`Same plan, ${rupees(short)} short.`, 'He knew from day one, so he could still change it along the way.');
    else if (state.choice) set({ sip: `${rupees(p.sip - base.sip)} more a month and it's his.`, months: `${plural(p.months - base.months)} and it's his.`, price: `A ${now} bike is his, on time.` }[state.choice], 'This is a preview. In Pace, nothing changes until Aarav approves it.');
    else if (state.month >= p.months - .01) set(`You can't ride ${pct}% of a bike.`, `He is ${rupees(short)} short. The bike cost ${now} when he started. Two years later it costs ${rupees(price)}.`);
    else set('Aarav is saving for a bike.', `He has ${rupees(p.saved)} and adds ${rupees(p.sip)} every month for ${p.months} months. Watch the price.`);
  } else if (state.view === 'plan') {
    const spare = state.me.income * .15;
    set('What are you saving for?', `In ${p.months} months it should cost about ${rupees(price)}. ${short > 0 ? `You would be ${rupees(short)} short.` : `You would make it, with ${rupees(-short)} to spare.`}${p.sip > spare ? ` We assume you can spare 15% of your income, ${rupees(spare)} a month, and this plan needs more.` : ''}`);
  } else if (state.view === 'whatif') {
    const e = EVENTS.find(e => e[0] === state.last && state.shocks.has(e[0]));
    set(short > 0 ? `You end up ${rupees(short)} short.` : `You make it, with ${rupees(-short)} to spare.`, e ? e[3].replace('{m}', Pace.from(p, e[2], e[5])) : `The gold hill is your money. The flags are the price.${short > 0 ? ' The striped floor is what you are missing.' : ''}`);
  } else if (state.view === 'mix') {
    const m = moment();
    if (!m.i) set(m.mix.savings ? 'Mostly debt funds, some savings.' : 'All of it goes into debt funds.', `You need this money in ${p.months} months. Shares can fall right before that, so none of it goes there.${short > 0 ? ` You are still ${rupees(short)} short${because()}.` : ''}`);
    else if (state.moved === 'yes') set(`Done. ${m.share}% now sits in savings.`, `${rupees(m.amount)} moved out of debt funds. Nothing else changed.`);
    else if (state.moved === 'no') set('Nothing moved.', `Your money stays ${m.mix.debt}% in debt funds. You can approve the move later.`);
    else set(`Move ${rupees(m.amount)} to savings?`, `With ${m.left} months left, savings go from ${m.before}% to ${m.share}%. You earn about ${rupees(m.cost)} less by month ${p.months}, but a late dip in debt funds would hurt less.`);
  } else if (state.decided === 'yes') set(`Done. The whole ${name} is covered.`, `Your plan is now ${state.lever.done}.`);
  else if (state.decided === 'no') set('Nothing changed.', `You are still ${rupees(gap(base))} short, and you chose that knowing it.`);
  else if (state.lever) set('Pick a fix. You decide.', `Your plan is ${rupees(short)} short${because()}. ${who().kind === 'bike' ? 'The dashed ring on the front tyre' : 'The part that blinks'} is what the fix would pay for.`);
  else set('Nothing to fix.', `Your plan already covers the whole ${name}.`);
  $('#c').setAttribute('aria-label', state.view === 'mix' ? `Three jars. Debt funds ${moment().mix.debt}%, savings ${moment().mix.savings}%, shares closed at 0%.`
    : `${state.view === 'whatif' ? 'A hill of savings beside the rising price' : `A ${name}, painted in as the money arrives`}. ${rupees(savings(p, p.months))} saved of ${rupees(price)} by month ${p.months}.`);
}

/* ---------- controls ---------- */
const boxText = l => `<small>${l.label}</small><b>${l.big}</b>`;
const meter = (sel, top, big) => { const html = `<small>${top}</small><b>${big}</b>`, el = $(sel); if (el.innerHTML !== html) el.innerHTML = html; };

function rollCoin() {                                    // the coin under the menu rolls to the page you are on
  const a = $('nav [aria-current=page]'), c = $('#coin'); if (!a) return;
  const x = a.offsetLeft + a.offsetWidth / 2 - 9;
  c.style.transform = `translate(${x}px, ${a.offsetTop + a.offsetHeight - 11}px) rotate(${x * 6.4}deg)`;
}

function controls() {
  const p = open();
  const had = document.activeElement?.dataset || {}, kind = ['fix', 'lever', 'a', 'stop', 'm'].find(k => had[k]), value = kind && had[kind];
  $$('nav a[href^="#"]:not(.logo)').forEach(a => a.getAttribute('href') === '#' + state.view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  rollCoin();
  $$('[data-view]').forEach(el => el.hidden = !el.dataset.view.split(' ').includes(state.view));
  $$('[data-world]').forEach(b => b.setAttribute('aria-pressed', b.dataset.world === state.world));
  $('#month').max = shown().months;
  const list = levers(p);
  if (state.view === 'home') {
    const over = state.month >= shown().months - .01;
    $('#fixes').classList.toggle('wait', !over); $('#fixes').inert = !over;
    $('#fixes .row').innerHTML = [...list.map(l => `<button type="button" class="pick" data-fix="${l.key}" aria-pressed="${state.choice === l.key}">${boxText(l)}</button>`), `<button type="button" class="pick" data-fix="keep" aria-pressed="${state.choice === 'keep'}"><small>Do nothing</small><b>Keep the plan</b></button>`].join('');
    $('#replay b').textContent = state.playing ? 'Skip' : 'Replay';
  }
  $$('#events button').forEach(b => b.setAttribute('aria-pressed', state.shocks.has(b.dataset.e)));
  $('#suggest').hidden = !list.length || !because();
  if (list.length) $('#suggest b').textContent = `${list[0].big} →`;
  if (state.view === 'mix') moments(list.length > 0);
  if (state.view === 'approve') approval(p, list);
  if (kind) ($(`[data-${kind}="${value}"]`) || (/^[am]$/.test(kind) && $(`[data-${kind}]`)))?.focus?.({ preventScroll: true });
}

function moments(short) {
  const m = moment(), asking = m.i > 0 && !state.moved;
  $('#stops').innerHTML = m.all.length < 2 ? '' : m.all.map((s, i) => `<button type="button" class="pick" data-stop="${i}" aria-pressed="${i === m.i}"><small>${i ? `Month ${s.month}` : 'Today'}</small><b>${s.left}<span class="wide"> months</span> left</b></button>`).join('');
  $('#move').innerHTML = !m.i ? '' : asking ? '<button type="button" class="pick main" data-m="yes"><b>Approve</b></button><button type="button" class="pick" data-m="no"><b>Not now</b></button>' : '<button type="button" class="pick" data-m="again"><b>Undo</b></button>';
  const next = $('#afterMix'); next.classList.toggle('main', !asking); next.href = short ? '#approve' : '#whatif';
  next.innerHTML = short ? '<small>Next</small><b>Pick a fix →</b>' : '<small>Test it</small><b>Try a what if →</b>';
}

function approval(p, list) {
  if (!state.decided) state.lever = list.find(l => l.key === state.lever?.key) || list[0] || null;
  const o = state.lever;
  $('#levers').innerHTML = state.decided ? '' : list.map(l => `<button type="button" class="pick" data-lever="${l.key}" aria-pressed="${o?.key === l.key}">${boxText(l)}</button>`).join('');
  $('#history').textContent = state.history.length ? `Your decisions: ${state.history.slice(-3).join('; ')}` : '';
  if (!o) { $('#change').innerHTML = ''; $('#answers').innerHTML = '<a class="pick" href="#whatif"><small>Test it</small><b>Try a what if →</b></a>'; return; }
  const next = applied(p, o), name = NAMES[who().kind], end = v => gap(v) > 0 ? `${rupees(gap(v))} short` : 'Fully covered';
  const old = { sip: `${rupees(p.sip)} a month`, months: `${p.months} months`, price: `a ${rupees(p.price)} ${name}` }[o.key];
  const fact = (label, text) => `<p><small>${label}</small><b>${text}</b></p>`;
  const cost = {
    sip: 'Less to spend each month.' + (o.value > state.me.income * .15 ? ` It is also over 15% of your income, ${rupees(state.me.income * .15)}.` : ''),
    months: 'You wait, and the price keeps rising while you do.',
    price: `You settle for a ${name === 'deposit' ? 'smaller' : 'cheaper'} ${name}.`,
  }[o.key];
  if (state.decided) {
    const v = state.decided === 'yes' ? next : p;
    $('#change').innerHTML = `<div class="facts">${fact('Your plan', state.decided === 'yes' ? o.done : old)}${fact(`In month ${v.months}`, end(v))}</div>`;
    $('#answers').innerHTML = '<button type="button" class="pick" data-a="again"><b>Undo</b></button><a class="pick" href="#whatif"><small>Test it</small><b>Try a what if →</b></a>';
  } else {
    $('#change').innerHTML = `<div class="facts"><p class="change"><small>Your plan</small><b><s>${old}</s> <span>→ ${o.done}</span></b></p>${fact('With this fix', end(next))}${fact('The catch', `<span>${cost}</span>`)}</div>`;
    $('#answers').innerHTML = '<button type="button" class="pick main" data-a="yes"><b>Approve</b></button><button type="button" class="pick" data-a="no"><b>Keep my plan</b></button>';
  }
}

/* ---------- events ---------- */
const refresh = () => { controls(); words(); };

function play() {
  state.choice = null; state.playAt = performance.now();
  if (calm) state.month = shown().months; else { state.month = 0; state.playing = true; }
  refresh();
}
const finish = () => { state.playing = false; state.month = shown().months; };

function go() {
  // leaving Fix it after a yes is what changes the plan
  if (state.view === 'approve' && state.decided === 'yes') { state.me[state.lever.key] = state.lever.value; fill(); }
  const view = location.hash.slice(1);
  state.view = ['plan', 'whatif', 'mix', 'approve'].includes(view) ? view : 'home';
  state.decided = null; state.stop = 0; state.moved = null; $('#tip').hidden = true;
  scrollTo({ top: 0, behavior: 'instant' });
  if (state.view === 'home') play(); else { state.playing = false; refresh(); }
}
addEventListener('hashchange', go);
addEventListener('resize', rollCoin);
document.fonts?.ready.then(rollCoin);

$('#events').innerHTML = EVENTS.map(e => `<button type="button" class="pick" data-e="${e[0]}" aria-pressed="false"><b>${e[1]}</b></button>`).join('');

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.world) { state.world = d.world; state.decided = null; if (state.view === 'home') { scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }); return play(); } }
  else if (b.id === 'replay') { if (!state.playing) return play(); finish(); }
  else if (d.fix) { state.choice = state.choice === d.fix ? null : d.fix; finish(); }
  else if (d.e) {
    if (state.shocks.has(d.e)) state.shocks.delete(d.e);
    else { state.shocks.add(d.e); state.shocks.delete({ cut: 'hike', hike: 'cut' }[d.e]); }
    state.last = d.e;
  }
  else if (d.lever) state.lever = levers(open()).find(l => l.key === d.lever);
  else if (d.stop) { state.stop = +d.stop; state.moved = null; }
  else if (d.m) state.moved = d.m === 'again' ? null : d.m;
  else if (d.a === 'again') { state.decided = null; state.history.pop(); }
  else if (d.a) { state.decided = d.a; state.history.push(d.a === 'yes' ? `approved ${state.lever.done}` : `kept the plan, not ${state.lever.done}`); }
  else if (d.who) { state.me = { ...PEOPLE[d.who] }; fill(); }
  else return;
  refresh();
});
$('#month').oninput = e => { state.playing = false; state.choice = null; state.month = +e.target.value; refresh(); };

const form = $('#form');
const MONEY = ['price', 'income', 'saved', 'sip'];
const widen = () => $$('.sentence input').forEach(i => i.style.width = `${Math.max(2, i.value.length) * .62 + .8}em`);
function fill() {
  for (const [k, v] of Object.entries(state.me)) {
    const el = form.elements[k];
    if (!el) continue;
    el.value = MONEY.includes(k) ? v.toLocaleString('en-IN') : v;
    el.setCustomValidity('');
  }
  widen();
}
form.oninput = () => {
  state.me.kind = form.elements.kind.value;
  const m = form.elements.months;
  if (m.value !== '' && m.validity.valid) state.me.months = Number(m.value);
  for (const k of MONEY) {
    const el = form.elements[k], n = Number(el.value.replace(/[^\d]/g, ''));
    const ok = /\d/.test(el.value) && n >= Number(el.dataset.min) && n <= Number(el.dataset.max);
    el.setCustomValidity(ok ? '' : `Enter ${rupees(el.dataset.min * 1)} to ${rupees(el.dataset.max * 1)}`);
    if (ok) state.me[k] = n;
  }
  widen();
  refresh();
};
form.onchange = () => { if (form.checkValidity()) fill(); };
form.onsubmit = e => { e.preventDefault(); if (form.reportValidity()) location.hash = 'whatif'; };

/* ---------- the three facts, counted in coins that drop in as you reach them ---------- */
$$('[data-dots]').forEach(svg => {
  const kind = svg.dataset.dots, W = '#FFF1D6', G = '#FFCB47';
  const dot = (i, x, y, color, cls = '') => `<circle class="${cls}" style="--i:${i}" cx="${x}" cy="${y}" r="3.7" fill="${color}"/>`;
  const at = (i, y, color, cls) => dot(i, (i % 25) * 10 + 5, y + Math.floor(i / 25) * 10, color, cls);
  svg.setAttribute('viewBox', '0 0 250 96');
  svg.innerHTML = kind === 'sip' ? Array.from({ length: 100 }, (_, i) => at(i, 5, W)).join('') + Array.from({ length: 103 }, (_, i) => at(i, 51, G)).join('')
    : Array.from({ length: 100 }, (_, i) => at(i, 32, i < kind ? G : W, kind === '40' && i < 40 ? 'gone' : '')).join('');
});
const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .25 });
$$('.why h2, figure, .how span, .method').forEach(el => seen.observe(el));

fill();
go();
