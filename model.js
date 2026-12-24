// Pace numbers. Same rules as the live prototype; check.js holds the live values.
(function (root) {
  const BASE = { price: 120000, months: 24, saved: 40000, sip: 3000, income: 35000, inflation: 0.05, rate: 0.07 };
  const WORLDS = { case: { inflation: 0.05, rate: 0.07 }, reality: { inflation: 0.0617, rate: 0.066 } };

  const SAVINGS_RATE = 0.03;        // the case brief's savings account
  // shocks: any of 'job', 'inflation', 'cut', 'hike', 'raise'. moves: [month, per cent in savings from then on], for each move approved (none = left out of the sums)
  const make = over => ({ ...BASE, shocks: [], moves: [], ...over });
  const has = (p, k) => p.shocks.includes(k);

  // Events start in a fixed month. A plan that ends before then gets them halfway through.
  const from = (p, month, length = 1) => month + length - 1 <= p.months ? month : Math.max(1, Math.min(Math.floor(p.months / 2) + 1, p.months - length + 1));

  // Price of the goal at month m (can be fractional).
  function goal(p, m) {
    if (has(p, 'inflation')) {
      return p.price * Math.pow(1.10, Math.min(m, 12) / 12) * Math.pow(1 + p.inflation, Math.max(0, m - 12) / 12);
    }
    return p.price * Math.pow(1 + p.inflation, m / 12);
  }

  function step(p, n, balance) {
    let annual = p.rate;
    if (has(p, 'cut') && n >= from(p, 7)) annual -= 0.005;
    if (has(p, 'hike') && n >= from(p, 7)) annual += 0.005;
    let sip = has(p, 'raise') && n >= from(p, 13) ? p.sip * 1.2 : p.sip;
    const out = from(p, 13, 2);
    if (has(p, 'job') && n >= out && n < out + 2) sip = 0;
    const safe = p.moves.reduce((share, [month, to]) => n > month ? to : share, 0) / 100;
    annual += (SAVINGS_RATE - annual) * safe;
    return balance * Math.pow(1 + annual, 1 / 12) + sip;
  }

  // Savings at month m, straight line between month ends so the walk is smooth.
  function savings(p, m) {
    let balance = p.saved;
    for (let n = 1; n <= Math.floor(m); n++) balance = step(p, n, balance);
    const rest = m - Math.floor(m);
    return rest ? balance + (step(p, Math.floor(m) + 1, balance) - balance) * rest : balance;
  }

  // Positive = short at the deadline.
  const gap = p => Math.round(goal(p, p.months)) - Math.round(savings(p, p.months));

  // The three levers, solved from the same rules.
  function needSip(p) {
    const none = savings({ ...p, sip: 0 }, p.months);
    const perRupee = savings({ ...p, sip: 1 }, p.months) - none;
    return Math.max(0, Math.ceil((Math.round(goal(p, p.months)) - none) / perRupee));
  }
  function needMonths(p) {
    for (let months = p.months; months <= 120; months++) if (gap({ ...p, months }) <= 0) return months;
    return null;
  }
  const needPrice = p => Math.floor(savings(p, p.months) / (goal(p, p.months) / p.price));

  // Where the money sits, in per cent, by months left. cap = the most the rules would ever allow in shares. Assumes an emergency fund exists.
  const mix = months => {
    const savings = months <= 9 ? 30 : months < 18 ? 10 : 0;
    return { debt: 100 - savings, savings, equity: 0, cap: months < 18 ? 0 : months < 24 ? 10 : months < 36 ? 15 : 20 };
  };

  // The moments the mix changes: the start, then each time the months left cross into the next band.
  const stops = p => [p.months, 17, 9].filter((left, i) => !i || (left < p.months && mix(left).savings > mix(p.months).savings))
    .map(left => ({ left, month: p.months - left, share: mix(left).savings }));
  // What a list of moves to savings gives up in growth by the deadline.
  const moveCost = (p, moves) => savings({ ...p, moves: [] }, p.months) - savings({ ...p, moves }, p.months);
  const allMoves = p => stops(p).map(s => [s.month, s.share]);

  const api = { BASE, WORLDS, make, goal, savings, gap, needSip, needMonths, needPrice, from, mix, stops, moveCost, allMoves };
  if (typeof module !== 'undefined') module.exports = api; else root.Pace = api;
})(this);
