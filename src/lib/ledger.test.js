import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyFlow, demoEntries, matchSite, siteSplit } from './ledger.js';

const TODAY = '2026-11-27';
const sharma = { roman: 'Sharma ji', deva: 'शर्मा जी' };

test('site split: each site keeps its own balance; unlinked money stays separate', () => {
  const entries = [
    ...demoEntries(TODAY),
    { id: 'a', type: 'advance', date: TODAY, amount: 500, site: sharma, createdAt: 1 },
    { id: 'p', type: 'payment', date: TODAY, amount: 1000, site: null, createdAt: 2 },
  ];
  const { rows, unlinked } = siteSplit(entries);
  const total = entries.filter((e) => e.type === 'work').reduce((a, e) => a + e.amount, 0);
  assert.equal(rows.reduce((a, r) => a + r.earned, 0), total);
  const s = rows.find((r) => r.site.roman === 'Sharma ji');
  assert.equal(s.balance, s.earned - 500);
  assert.equal(unlinked.paid, 1000);
  // Per-site balances plus the unlinked line add up to the overall balance.
  assert.equal(rows.reduce((a, r) => a + r.balance, 0) + unlinked.balance, total - 1500);
});

test('daily flow covers each day once, oldest first', () => {
  const flow = dailyFlow(demoEntries(TODAY), TODAY, 7);
  assert.equal(flow.length, 7);
  assert.equal(flow[6].date, TODAY);
  assert.equal(flow.reduce((a, d) => a + d.earned, 0), 2100);
});

test('a site said slightly differently matches the one already in the book', () => {
  const entries = [{ type: 'work', date: TODAY, amount: 700, site: sharma, createdAt: 1 }];
  assert.equal(matchSite({ roman: 'Sharma', deva: null }, entries), sharma);
  assert.equal(matchSite({ roman: 'sharma ji', deva: null }, entries), sharma);
  assert.deepEqual(matchSite({ roman: 'Verma ji', deva: null }, entries), { roman: 'Verma ji', deva: null });
});
