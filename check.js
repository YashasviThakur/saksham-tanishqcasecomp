// node check.js — the redesign must show the same figures as the live site.
const assert = require('assert');
const { make, gap, goal, savings, needSip, needMonths, needPrice, WORLDS } = require('./model.js');

const base = make();
assert.strictEqual(gap(base), 9622);
assert.strictEqual(Math.round(goal(base, 24)), 132300);
assert.strictEqual(Math.round(savings(base, 24)), 122678);
const live = { inflation: 15922, job: 15988, cut: 10275, hike: 8968, raise: 2194 };
for (const [shock, short] of Object.entries(live)) assert.strictEqual(gap(make({ shocks: [shock] })), short, shock);
assert.strictEqual(needSip(base), 3376);
assert.strictEqual(needSip(make({ shocks: ['inflation'] })), 3622);
assert.strictEqual(needMonths(base), 28);
assert.strictEqual(needPrice(base), 111272);
const reality = make(WORLDS.reality);
assert.strictEqual(gap(reality), 13211);
assert.strictEqual(needSip(reality), 3518);
// every lever really closes the gap, even with events stacked
const bad = make({ shocks: ['inflation', 'job', 'cut'] });
assert.ok(gap({ ...bad, sip: needSip(bad) }) <= 0);
assert.ok(gap({ ...bad, months: needMonths(bad) }) <= 0);
assert.ok(gap({ ...bad, price: needPrice(bad) }) <= 0);
// the mix follows the live site's bands, always adds up to 100, and never holds shares
const { mix } = require('./model.js');
assert.deepStrictEqual([6, 9, 10, 17, 18, 24, 36].map(m => Object.values(mix(m)).join()), ['70,30,0,0', '70,30,0,0', '90,10,0,0', '90,10,0,0', '100,0,0,10', '100,0,0,15', '100,0,0,20']);
// moving to savings: when it is asked, and what it costs
const { stops, moveCost, allMoves, from } = require('./model.js');
const asked = months => stops(make({ months })).map(s => `${s.month}:${s.share}`).join();
assert.deepStrictEqual([24, 12, 17, 9, 6].map(asked), ['0:0,7:10,15:30', '0:10,3:30', '0:10,8:30', '0:30', '0:30']);
assert.strictEqual(Math.round(moveCost(base, [[7, 10]])), 502);
assert.strictEqual(Math.round(moveCost(base, allMoves(base))), 1105);
assert.ok(moveCost(base, [[15, 30]]) < moveCost(base, allMoves(base)));          // the first move refused costs less than both
assert.strictEqual(Math.round(moveCost(base, [])), 0);
// the smallest fix covers the bike, but not the later moves too: the page has to say so
const fixed = make({ sip: 3376 });
assert.ok(gap(fixed) <= 0 && gap({ ...fixed, moves: allMoves(fixed) }) > 0);
// a raise still helps on a plan that is over before month 13
assert.strictEqual(from({ months: 24 }, 13), 13);
for (const months of [6, 12]) assert.ok(gap(make({ months, shocks: ['raise'] })) < gap(make({ months })));
console.log('ok');
