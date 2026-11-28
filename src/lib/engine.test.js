import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEngine, alternativeAmount, combineConfidence } from './engine.js';
import { createStore, computeStats } from './ledger.js';

const TODAY = '2026-11-27';
const now = () => new Date(2026, 10, 27, 19, 30);

function memory() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

function setup({ seeded = true } = {}) {
  const store = createStore(memory());
  if (seeded) store.ensureSeeded(TODAY);
  const engine = createEngine({ store, now });
  const say = (text, asrConfidence = 0.9) => engine.handleText({ text, asrConfidence });
  const keys = (out) => out.replies.map((r) => r.key);
  return { store, engine, say, keys };
}

test('demo week: 3 days at ₹700 before today, no advance', () => {
  const { store } = setup();
  const s = computeStats(store.all(), TODAY);
  assert.equal(s.week.days, 3);
  assert.equal(s.week.earned, 2100);
  assert.equal(s.all.balance, 2100);
});

test('full Round 1 voice flow, numbers match the spec', () => {
  const { say, keys, store } = setup();

  // 1. Logging a day
  let out = say('Aaj Sharma ji ki site pe poora din kiya, 700 rupaye.');
  assert.deepEqual(keys(out), ['confirmWork']);
  assert.equal(out.replies[0].params.amount, 700);
  assert.equal(out.replies[0].params.site.roman, 'Sharma ji');
  out = say('haan');
  assert.deepEqual(keys(out), ['savedWork']);
  assert.equal(out.replies[0].params.weekDays, 4);
  assert.equal(out.replies[0].params.weekEarned, 2800);

  // 3. Advance
  out = say('Thekedar se 500 liye.');
  assert.deepEqual(keys(out), ['confirmAdvance']);
  out = say('haan');
  assert.equal(out.replies[0].key, 'savedAdvance');
  assert.equal(out.replies[0].params.balance, 2300);

  // 4. Payment
  out = say('Aaj 2,000 mile.');
  assert.deepEqual(keys(out), ['confirmPayment']);
  out = say('haan ji');
  assert.equal(out.replies[0].params.balance, 300);

  // 5. Checking
  out = say('Kitna banta hai?');
  assert.equal(out.replies[0].key, 'balance');
  assert.deepEqual(
    (({ days, earned, advance, paid, balance }) => ({ days, earned, advance, paid, balance }))(out.replies[0].params),
    { days: 4, earned: 2800, advance: 500, paid: 2000, balance: 300 },
  );

  // 6. Summary
  out = say('Hisaab bhejo.');
  assert.equal(out.summary, true);

  // 7. Fixing a mistake
  out = say('Galat hai, kaat do');
  assert.deepEqual(keys(out), ['confirmUndo']);
  assert.equal(out.replies[0].params.entry.type, 'payment');
  out = say('haan');
  assert.equal(out.replies[0].key, 'undone');
  assert.equal(out.replies[0].params.balance, 2300);
  assert.equal(store.all().filter((e) => e.type === 'payment').length, 0);
});

test('half day without amount uses half the usual rate', () => {
  const { say } = setup();
  const out = say('Aaj aadha din kiya.');
  assert.equal(out.replies[0].key, 'confirmHalfDefault');
  assert.equal(out.replies[0].params.amount, 350);
  assert.equal(out.replies[0].params.rate, 700);
});

test('"nahi" asks only for the amount, then re-confirms', () => {
  const { say, engine } = setup();
  say('Aaj Sharma ji ki site pe poora din kiya, 700 rupaye');
  let out = say('nahi');
  assert.equal(out.replies[0].key, 'askAmountAgain');
  assert.equal(engine.getState().mode, 'amount');
  out = say('aath sau');
  assert.equal(out.replies[0].key, 'confirmWork');
  assert.equal(out.replies[0].params.amount, 800);
});

test('"nahi, 800" corrects the amount in one go', () => {
  const { say } = setup();
  say('Aaj Sharma ji ki site pe poora din kiya, 700 rupaye');
  const out = say('nahi 800');
  assert.equal(out.replies[0].key, 'confirmWork');
  assert.equal(out.replies[0].params.amount, 800);
});

test('a day over ₹2,000 gets "2,700 bola ya 700?"', () => {
  const { say } = setup();
  let out = say('Aaj Sharma ji ki site pe poora din kiya 2700');
  assert.equal(out.replies[0].key, 'bigAmountCheck');
  assert.deepEqual([out.replies[0].params.big, out.replies[0].params.small], [2700, 700]);
  out = say('saat sau');
  assert.equal(out.replies[0].key, 'confirmWork');
  assert.equal(out.replies[0].params.amount, 700);
});

test('no site named: uses the last site and says so', () => {
  const { say } = setup();
  const out = say('aaj site pe full day kiya, seven hundred');
  assert.equal(out.replies[0].key, 'confirmWork');
  assert.equal(out.replies[0].params.siteAssumed, true);
  assert.equal(out.replies[0].params.site.roman, 'Sharma ji');
});

test('no site and no history: asks only for the site', () => {
  const { say } = setup({ seeded: false });
  let out = say('aaj poora din kiya 700');
  assert.equal(out.replies[0].key, 'askSite');
  out = say('Verma ji');
  assert.equal(out.replies[0].key, 'confirmWork');
  assert.equal(out.replies[0].params.site.roman, 'Verma ji');
});

test('missing amount: asks "kitne rupaye?"', () => {
  const { say } = setup();
  let out = say('thekedar se advance liya');
  assert.equal(out.replies[0].key, 'askAmount');
  out = say('paanch sau');
  assert.equal(out.replies[0].key, 'confirmAdvance');
  assert.equal(out.replies[0].params.amount, 500);
});

test('same date twice: "Doosri site thi?"', () => {
  const { say } = setup();
  say('Aaj Sharma ji ki site pe poora din kiya 700');
  say('haan');
  let out = say('Aaj Gupta ji ki site pe poora din kiya 700');
  assert.equal(out.replies[0].key, 'duplicateDay');
  out = say('nahi');
  assert.equal(out.replies[0].key, 'notSaved');
});

test('low confidence twice shows the picture buttons', () => {
  const { say } = setup();
  let out = say('kuch kuch', 0.3);
  assert.equal(out.replies[0].key, 'unclear');
  out = say('hmm', 0.3);
  assert.equal(out.replies[0].key, 'fallback');
  assert.equal(out.fallback, 'show');
});

test('picture button + number pad goes through the same confirm', () => {
  const { engine } = setup();
  let out = engine.handleAction({ type: 'quick', entryType: 'payment', amount: 1000 });
  assert.equal(out.replies[0].key, 'confirmPayment');
  out = engine.handleAction({ type: 'yes' });
  assert.equal(out.replies[0].key, 'savedPayment');
  assert.equal(out.replies[0].params.balance, 1100);
});

test('Bhojpuri and Odia sentences run the same flow', () => {
  const { say } = setup();
  let out = say('आज शर्मा जी के साइट पर पूरा दिन कइनी, 700 रुपया');
  assert.equal(out.replies[0].key, 'confirmWork');
  out = say('हाँ');
  assert.equal(out.replies[0].params.weekEarned, 2800);
  out = say('ଠିକାଦାରଙ୍କଠୁ 500 ନେଲି');
  assert.equal(out.replies[0].key, 'confirmAdvance');
  out = say('ହଁ');
  assert.equal(out.replies[0].params.balance, 2300);
});

test('helpers', () => {
  assert.equal(alternativeAmount(2700), 700);
  assert.equal(alternativeAmount(3000), 300);
  assert.equal(combineConfidence(0.92, 0), 0.92);
  assert.ok(combineConfidence(0.92, 0.2) < 0.6);
});

test('"poora hisaab mil gaya" settles the whole balance after a yes', () => {
  const { say, store } = setup();
  let out = say('Poora hisaab mil gaya');
  assert.equal(out.replies[0].key, 'confirmSettle');
  assert.equal(out.replies[0].params.amount, 2100);
  out = say('haan');
  assert.equal(out.replies[0].key, 'savedSettle');
  assert.equal(computeStats(store.all(), TODAY).all.balance, 0);
  out = say('hisaab barabar');
  assert.equal(out.replies[0].key, 'nothingToSettle');
});

test('"madad" explains what can be said', () => {
  const { say } = setup();
  const out = say('madad');
  assert.equal(out.replies[0].key, 'helpIntro');
  assert.equal(out.help, true);
});

test('a filled-in form saves without asking again', () => {
  const { engine, store } = setup();
  const out = engine.handleAction({ type: 'save', entry: { type: 'work', date: TODAY, dayType: 'half', amount: 350, site: { roman: 'Verma ji', deva: null } } });
  assert.equal(out.replies[0].key, 'savedWork');
  assert.equal(out.replies[0].params.weekDays, 3.5);
  assert.equal(store.all().at(-1).site.roman, 'Verma ji');
});

test('entries can be edited', () => {
  const { store } = setup();
  const first = store.all()[0];
  store.update(first.id, { amount: 800 });
  assert.equal(computeStats(store.all(), TODAY).all.earned, 2200);
});

test('the same Round 1 flow in English', () => {
  const { say, keys } = setup();
  let out = say("Today I worked a full day at Sharma ji's site, 700 rupees");
  assert.deepEqual(keys(out), ['confirmWork']);
  assert.equal(out.replies[0].params.site.roman, 'Sharma ji');
  assert.equal(say('yes').replies[0].params.weekEarned, 2800);

  assert.deepEqual(keys(say('Took 500 advance from the contractor')), ['confirmAdvance']);
  assert.equal(say('yes, correct').replies[0].params.balance, 2300);

  assert.deepEqual(keys(say('Got 2,000 today')), ['confirmPayment']);
  assert.equal(say('okay').replies[0].params.balance, 300);

  out = say('How much do I get?');
  assert.equal(out.replies[0].key, 'balance');
  assert.equal(out.replies[0].params.balance, 300);

  assert.equal(say('Send my record').summary, true);

  assert.deepEqual(keys(say('Wrong, delete it')), ['confirmUndo']);
  assert.equal(say('yes').replies[0].params.balance, 2300);

  assert.deepEqual(keys(say('Got the full balance')), ['confirmSettle']);
  assert.equal(say('yes').replies[0].key, 'savedSettle');
});

test('English: "no" asks only for the amount, and spoken numbers work', () => {
  const { say, keys } = setup();
  say('Today full day at Gupta site');
  let out = say('seven hundred');
  assert.deepEqual(keys(out), ['confirmWork']);
  assert.equal(out.replies[0].params.amount, 700);
  out = say('no');
  assert.deepEqual(keys(out), ['askAmountAgain']);
  out = say('eight hundred');
  assert.equal(out.replies[0].params.amount, 800);
});

test('a voice advance from a known site is saved against that site', () => {
  const { say, keys, store } = setup();
  const out = say('Sharma ji se 500 liye');
  assert.deepEqual(keys(out), ['confirmAdvance']);
  assert.equal(out.replies[0].params.site.roman, 'Sharma ji');
  say('haan');
  const saved = store.all().find((e) => e.type === 'advance');
  assert.equal(saved.site.roman, 'Sharma ji');
});
