import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGLISH_KEYS, STRING_KEYS, strings } from './strings.js';
import { LANG_ORDER, EXAMPLES, render } from './messages.js';

test('every screen label exists in English', () => {
  assert.deepEqual(STRING_KEYS.filter((k) => !ENGLISH_KEYS.includes(k)), []);
});

test('every language has every screen label and eight examples', () => {
  for (const lang of LANG_ORDER) {
    for (const script of ['native', 'roman']) {
      const s = strings(lang, script);
      for (const k of STRING_KEYS) assert.equal(typeof s[k], 'string', `${lang}/${script}/${k}`);
    }
    assert.equal(EXAMPLES[lang].length, 8, lang);
  }
});

test('every reply renders in every language without a missing template', () => {
  const keys = ['welcome', 'confirmWork', 'confirmHalfDefault', 'savedWork', 'confirmAdvance', 'savedAdvance', 'confirmPayment',
    'savedPayment', 'askAmount', 'askAmountAgain', 'askSite', 'bigAmountCheck', 'duplicateDay', 'notSaved', 'kept', 'balance',
    'summaryReady', 'confirmUndo', 'undone', 'nothingToUndo', 'unclear', 'fallback', 'micDenied', 'noSpeech', 'network',
    'confirmSettle', 'savedSettle', 'nothingToSettle', 'updated', 'helpIntro'];
  const params = { name: 'Ramesh', date: '2026-11-26', site: { roman: 'Sharma ji', deva: 'शर्मा जी' }, dayType: 'full', amount: 700,
    rate: 700, weekDays: 4, weekEarned: 2800, balance: 300, big: 2700, small: 700, days: 4, earned: 2800, advance: 500, paid: 2000,
    entry: { type: 'work', date: '2026-11-26', site: { roman: 'Sharma ji' }, dayType: 'full', amount: 700 } };
  for (const lang of LANG_ORDER) {
    for (const script of ['native', 'roman']) {
      for (const key of keys) {
        const out = render(lang, script, key, params, { today: '2026-11-27' });
        const text = Array.isArray(out) ? out.join(' ') : out;
        assert.notEqual(text, key, `${lang}/${script}/${key}`);
        assert.ok(!/undefined|NaN/.test(text), `${lang}/${script}/${key}: ${text}`);
      }
    }
  }
  assert.equal(render('en', 'native', 'confirmWork', params, { today: '2026-11-27' }), "Yesterday, Sharma ji's site, full day, 700 rupees. Is that right?");
});
