// Five test sentences per language, as the Round 1 spec asks, plus number and
// mixed-language cases. Bhojpuri and Odia lines should be checked by a native
// speaker and extended with real recordings from users.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from './parser.js';
import { findNumbers } from './numbers.js';
import { tokenize } from './translit.js';

const TODAY = '2026-11-27';
const p = (t) => parse(t, { today: TODAY }).json;

const CASES = {
  hindi: [
    ['आज शर्मा जी की साइट पे पूरा दिन किया, 700 रुपये', { intent: 'log_work', site: 'Sharma ji', day_type: 'full', amount: 700 }],
    ['ठेकेदार से 500 लिए', { intent: 'log_advance', amount: 500 }],
    ['आज 2,000 मिले', { intent: 'log_payment', amount: 2000 }],
    ['कितना बनता है?', { intent: 'ask_balance' }],
    ['हिसाब भेजो', { intent: 'send_summary' }],
    ['गलत है, काट दो', { intent: 'undo' }],
  ],
  bhojpuri: [
    ['आज शर्मा जी के साइट पर पूरा दिन कइनी, 700 रुपया', { intent: 'log_work', site: 'Sharma ji', amount: 700 }],
    ['ठेकेदार से 500 लेहनी', { intent: 'log_advance', amount: 500 }],
    ['आज 2,000 मिलल', { intent: 'log_payment', amount: 2000 }],
    ['केतना बनत बा?', { intent: 'ask_balance' }],
    ['हिसाब भेज द', { intent: 'send_summary' }],
    ['गलत बा, काट द', { intent: 'undo' }],
  ],
  odia: [
    ['ଆଜି ଶର୍ମା ଜୀ ସାଇଟରେ ପୂରା ଦିନ କାମ କଲି, 700 ଟଙ୍କା', { intent: 'log_work', site: 'Sharma ji', amount: 700 }],
    ['ଠିକାଦାରଙ୍କଠୁ 500 ନେଲି', { intent: 'log_advance', amount: 500 }],
    ['ଆଜି 2,000 ମିଳିଲା', { intent: 'log_payment', amount: 2000 }],
    ['ମୋର କେତେ ବାକି ଅଛି?', { intent: 'ask_balance' }],
    ['ହିସାବ ପଠାଅ', { intent: 'send_summary' }],
    ['ଭୁଲ ହେଲା, କାଟିଦିଅ', { intent: 'undo' }],
  ],
  hinglish: [
    ['Aaj Sharma ji ki site pe poora din kiya, 700 rupaye', { intent: 'log_work', site: 'Sharma ji', amount: 700 }],
    ['aaj site pe full day kiya, seven hundred', { intent: 'log_work', site: null, amount: 700 }],
    ['Aaj aadha din kiya', { intent: 'log_work', day_type: 'half', amount: null }],
    ['payment mila do hazaar', { intent: 'log_payment', amount: 2000 }],
    ['Kal Gupta ji ke yahan aadha din, saade teen sau', { intent: 'log_work', site: 'Gupta ji', day_type: 'half', amount: 350, date: '2026-11-26' }],
  ],
};

for (const [lang, cases] of Object.entries(CASES)) {
  test(`understands ${lang}`, () => {
    for (const [text, expected] of cases) {
      const got = p(text);
      for (const [k, v] of Object.entries(expected)) {
        assert.deepEqual(got[k], v, `${text} -> ${k}: got ${JSON.stringify(got[k])}`);
      }
      assert.ok(got.confidence >= 0.6, `${text} confidence ${got.confidence}`);
    }
  });
}

test('output has exactly the spec JSON fields', () => {
  assert.deepEqual(Object.keys(p('Thekedar se 500 liye')).sort(), ['amount', 'confidence', 'date', 'day_type', 'intent', 'site']);
});

test('numbers said in different ways', () => {
  const n = (t) => findNumbers(tokenize(t).keys).map((x) => x.value);
  assert.deepEqual(n('saat sau'), [700]);
  assert.deepEqual(n('seven hundred'), [700]);
  assert.deepEqual(n('साढ़े सात सौ'), [750]);
  assert.deepEqual(n('dhai hazaar'), [2500]);
  assert.deepEqual(n('डेढ़ हज़ार'), [1500]);
  assert.deepEqual(n('ସାତ ଶହ ଟଙ୍କା'), [700]);
  assert.deepEqual(n('do hazaar paanch sau'), [2500]);
  assert.deepEqual(n('aath sau pachas'), [850]);
});

test('"2 din" is a day count, not an amount', () => {
  assert.equal(p('2 din kaam kiya').amount, null);
});

test('weekday names pick the most recent one', () => {
  assert.equal(p('mangalvar ko Verma site pe kaam kiya 650').date, '2026-11-24');
});

test('gibberish is unclear with low confidence', () => {
  const got = p('hmm achha theek');
  assert.equal(got.intent, 'unclear');
  assert.ok(got.confidence < 0.6);
});

test('settle and help in all three languages', () => {
  assert.equal(p('Poora hisaab mil gaya').intent, 'settle');
  assert.equal(p('sab paisa mil gaya').intent, 'settle');
  assert.equal(p('पूरा हिसाब मिल गइल').intent, 'settle');
  assert.equal(p('ସବୁ ଟଙ୍କା ମିଳିଗଲା').intent, 'settle');
  assert.equal(p('poora din ka paisa mila 700').intent, 'log_work');
  assert.equal(p('madad').intent, 'help');
  assert.equal(p('मदद').intent, 'help');
  assert.equal(p('ସାହାଯ୍ୟ').intent, 'help');
});

test('"poora hisaab ho gaya" settles up instead of logging a full day', () => {
  for (const t of ['Pura hisaab ho gaya', 'पूरा हिसाब हो गया', 'पूरा हिसाब हो गइल', 'ପୂରା ହିସାବ ହୋଇଗଲା', 'sab hisaab mil gaya']) {
    assert.equal(parse(t, { today: TODAY }).json.intent, 'settle', t);
  }
  assert.equal(parse('aaj poora din kiya 700', { today: TODAY }).json.intent, 'log_work');
});

test('English sentences', () => {
  const p = (t) => parse(t, { today: TODAY }).json;
  assert.deepEqual(p("Today I worked a full day at Sharma ji's site, 700 rupees"),
    { intent: 'log_work', date: TODAY, site: 'Sharma ji', day_type: 'full', amount: 700, confidence: 0.92 });
  assert.equal(p('Worked half day today').day_type, 'half');
  assert.equal(p('day before yesterday worked at the site of Verma ji, fifteen hundred').date, '2026-11-25');
  assert.equal(p('day before yesterday worked at the site of Verma ji, fifteen hundred').site, 'Verma ji');
  assert.equal(p('day before yesterday worked at the site of Verma ji, fifteen hundred').amount, 1500);
  assert.equal(p('Borrowed 300 from the contractor').intent, 'log_advance');
  assert.equal(p('I got paid 2500').intent, 'log_payment');
  assert.equal(p('What is my balance').intent, 'ask_balance');
  assert.equal(p('Send it on WhatsApp').intent, 'send_summary');
  assert.equal(p('Send my record').date, TODAY, '"send" is not "Sunday"');
  assert.equal(p('Account settled').intent, 'settle');
  assert.equal(p('How to use this app').intent, 'help');
});

test('advances and payments remember who the money came from', () => {
  const site = (t) => parse(t, { today: TODAY }).moneySite?.roman ?? null;
  assert.equal(site('Sharma ji se 500 liye'), 'Sharma ji');
  assert.equal(site('शर्मा जी से 500 लिए'), 'Sharma ji');
  assert.equal(site('aaj gupta ji se 2000 mile'), 'Gupta ji');
  assert.equal(site('Got 2,000 from Gupta ji'), 'Gupta ji');
  assert.equal(site('Ramesh nka thu 500 neli'), 'Ramesh');
  assert.equal(parse('Sharma ji ki site se 500 liye', { today: TODAY }).json.intent, 'log_advance');
  // The contractor himself is not a site.
  assert.equal(site('Thekedar se 500 liye'), null);
  assert.equal(site('Took 500 advance from the contractor'), null);
  assert.equal(site('आज 2,000 मिले'), null);
});
