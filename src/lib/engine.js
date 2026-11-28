// The conversation engine: decides what Mera Hisaab says back.
//
// It is pure (no DOM, no audio) so the whole voice flow can be unit tested.
// Each call returns reply descriptors ({ key, params, icon, tone, choices });
// the UI turns them into text in the worker's language and speaks them.
//
// Money rules from the spec:
//  - always repeat the amount and ask "sahi hai?" before saving
//  - on "nahi", ask only for the amount again
//  - a day's amount over ₹2,000 gets a "2,700 bola ya 700?" check
//  - missing piece -> ask only for that piece; no site -> use the last one
//  - same date twice -> "Doosri site thi?"
//  - two unclear tries in a row -> picture buttons and number pad

import { parse, siteFromText } from './parser.js';
import { computeStats, usualRate, lastSite, workOn, matchSite } from './ledger.js';
import { isoDate } from './dates.js';

export const LOW_CONFIDENCE = 0.6;
export const BIG_DAY_AMOUNT = 2000;

const YES_NO = [{ kind: 'yes' }, { kind: 'no' }];
const round2 = (x) => Math.round(x * 100) / 100;

// Mixes the parser's confidence with the speech recogniser's. Chrome reports
// 0 when it has no score, so 0 means "unknown", not "certainly wrong".
export function combineConfidence(parserConfidence, asrConfidence) {
  if (asrConfidence == null || Number.isNaN(asrConfidence) || asrConfidence <= 0) return parserConfidence;
  return Math.min(parserConfidence, 0.35 + 0.65 * asrConfidence);
}

// The likely mishearing of a big day amount: 2,700 -> 700, 3,000 -> 300.
export function alternativeAmount(amount) {
  const rest = amount % 1000;
  if (rest >= 100) return rest;
  if (amount % 100 === 0 && amount / 10 >= 100) return amount / 10;
  return null;
}

export function createEngine({ store, now = () => new Date(), getRate }) {
  let state = freshState();
  let lastParse = null;

  function freshState(fails = 0) {
    return { mode: 'idle', pending: null, fails, alt: null };
  }

  const today = () => isoDate(now());
  const rateFor = (entries) => (getRate ? getRate(entries) : usualRate(entries));
  const stats = () => computeStats(store.all(), today());
  const reply = (key, params = {}, extra = {}) => ({ key, params, ...extra });
  const newOut = () => ({ replies: [], fallback: null, summary: false, saved: null, removed: null, parsed: null });

  function confirmReply(p) {
    if (p.type === 'work') {
      return reply(
        p.halfDefault ? 'confirmHalfDefault' : 'confirmWork',
        { date: p.date, site: p.site, dayType: p.dayType, amount: p.amount, rate: p.rate, siteAssumed: p.siteAssumed },
        { icon: p.dayType === 'half' ? 'halfBrick' : 'brick', tone: 'question', choices: YES_NO },
      );
    }
    if (p.settle) return reply('confirmSettle', { amount: p.amount }, { icon: 'rupee', tone: 'question', choices: YES_NO });
    const key = p.type === 'advance' ? 'confirmAdvance' : 'confirmPayment';
    return reply(key, { amount: p.amount, date: p.date, site: p.site ?? null }, { icon: p.type === 'advance' ? 'advance' : 'rupee', tone: 'question', choices: YES_NO });
  }

  // Walk the pending entry through each check, stopping at the first question.
  function continuePending(out) {
    const p = state.pending;
    const entries = store.all();

    if (p.type === 'work') {
      if (!p.site) {
        const last = lastSite(entries);
        if (last) {
          p.site = last;
          p.siteAssumed = true;
        } else {
          state.mode = 'site';
          out.replies.push(reply('askSite', {}, { icon: 'question', tone: 'question' }));
          return out;
        }
      }
      if (!p.dupChecked) {
        p.dupChecked = true;
        if (workOn(entries, p.date).length) {
          state.mode = 'duplicate';
          out.replies.push(reply('duplicateDay', { date: p.date }, { icon: 'brick', tone: 'question', choices: YES_NO }));
          return out;
        }
      }
      if (p.amount == null) {
        const rate = rateFor(entries);
        if (p.dayType === 'half') {
          p.amount = Math.round(rate / 2);
          p.rate = rate;
          p.halfDefault = true;
        } else {
          state.mode = 'amount';
          out.replies.push(reply('askAmount', {}, { icon: 'rupee', tone: 'question', choices: [{ kind: 'amount', value: rate }] }));
          return out;
        }
      }
      if (p.amount > BIG_DAY_AMOUNT && !p.bigChecked) {
        p.bigChecked = true;
        const small = alternativeAmount(p.amount);
        if (small) {
          state.mode = 'bigcheck';
          state.alt = { big: p.amount, small };
          out.replies.push(
            reply('bigAmountCheck', { big: p.amount, small }, {
              icon: 'question',
              tone: 'question',
              choices: [{ kind: 'amount', value: p.amount }, { kind: 'amount', value: small }],
            }),
          );
          return out;
        }
      }
    } else if (p.amount == null) {
      state.mode = 'amount';
      out.replies.push(reply('askAmount', {}, { icon: 'rupee', tone: 'question' }));
      return out;
    }

    state.mode = 'confirm';
    out.replies.push(confirmReply(p));
    return out;
  }

  function setAmount(value) {
    state.pending.amount = value;
    state.pending.halfDefault = false;
    state.pending.bigChecked = false;
  }

  function save(out) {
    const p = state.pending;
    const entry = store.add({
      type: p.type,
      date: p.date,
      site: p.site ?? null,
      dayType: p.type === 'work' ? p.dayType : null,
      amount: p.amount,
    });
    const s = stats();
    if (p.type === 'work') {
      out.replies.push(reply('savedWork', { weekDays: s.week.days, weekEarned: s.week.earned }, { icon: 'check', tone: 'saved' }));
    } else if (p.type === 'advance') {
      out.replies.push(reply('savedAdvance', { amount: p.amount, balance: s.all.balance }, { icon: 'check', tone: 'saved' }));
    } else if (p.settle) {
      out.replies.push(reply('savedSettle', { amount: p.amount, balance: s.all.balance }, { icon: 'check', tone: 'saved' }));
    } else {
      out.replies.push(reply('savedPayment', { amount: p.amount, balance: s.all.balance }, { icon: 'check', tone: 'saved' }));
    }
    out.saved = entry;
    out.fallback = 'hide';
    state = freshState();
    return out;
  }

  function unclear(out) {
    state.fails += 1;
    if (state.fails >= 2) {
      state.fails = 0;
      out.replies.push(reply('fallback', {}, { icon: 'hand', tone: 'info' }));
      out.fallback = state.mode === 'amount' ? 'pad' : 'show';
      return out;
    }
    const question = state.mode !== 'idle' && ['confirm', 'duplicate', 'undo'].includes(state.mode);
    out.replies.push(reply('unclear', {}, { icon: 'ear', tone: 'error', choices: question ? YES_NO : undefined }));
    return out;
  }

  // An answer to the question the app just asked (by voice or by tap).
  // Returns true when it was handled.
  function answer(out, { yn, num, parsed }) {
    const intent = parsed?.json.intent ?? 'unclear';
    const short = !parsed || parsed.keys.length <= 4;
    switch (state.mode) {
      case 'confirm':
        if (yn === 'yes') return save(out), true;
        if (yn === 'no') {
          if (num != null && num !== state.pending.amount) {
            setAmount(num);
            continuePending(out);
          } else {
            state.mode = 'amount';
            out.replies.push(reply('askAmountAgain', {}, { icon: 'rupee', tone: 'question' }));
          }
          return true;
        }
        if (num != null && (intent === 'unclear' || short)) {
          setAmount(num);
          continuePending(out);
          return true;
        }
        return false;
      case 'amount':
        if (num != null && (intent === 'unclear' || short || intent === `log_${state.pending.type}` || intent === 'log_work')) {
          setAmount(num);
          continuePending(out);
          return true;
        }
        if (yn === 'no') {
          out.replies.push(reply('notSaved', {}, { icon: 'info', tone: 'info' }));
          state = freshState();
          return true;
        }
        return false;
      case 'site': {
        const site = parsed?.site ?? (intent === 'unclear' && !yn && parsed ? siteFromText(parsed.text) : null);
        if (site) {
          state.pending.site = site;
          continuePending(out);
          return true;
        }
        return false;
      }
      case 'bigcheck': {
        const { big, small } = state.alt;
        if (num === big || (yn === 'yes' && num == null)) state.pending.amount = big;
        else if (num === small || (yn === 'no' && num == null)) state.pending.amount = small;
        else if (num != null) {
          state.pending.amount = num;
          state.pending.bigChecked = num <= BIG_DAY_AMOUNT;
        } else return false;
        continuePending(out);
        return true;
      }
      case 'duplicate':
        if (yn === 'yes') {
          continuePending(out);
          return true;
        }
        if (yn === 'no') {
          out.replies.push(reply('notSaved', {}, { icon: 'info', tone: 'info' }));
          state = freshState();
          return true;
        }
        return false;
      case 'undo':
        if (yn === 'yes') {
          out.removed = store.removeLast();
          out.replies.push(reply('undone', { balance: stats().all.balance, entry: out.removed }, { icon: 'undo', tone: 'saved' }));
          state = freshState();
          return true;
        }
        if (yn === 'no') {
          out.replies.push(reply('kept', {}, { icon: 'info', tone: 'info' }));
          state = freshState();
          return true;
        }
        return false;
      default:
        return false;
    }
  }

  function startRequest(out, parsed) {
    const j = parsed.json;
    state = freshState();
    switch (j.intent) {
      case 'log_work':
        state.pending = { type: 'work', date: j.date, site: parsed.site, dayType: j.day_type, amount: j.amount, siteAssumed: false };
        return continuePending(out);
      case 'log_advance':
      case 'log_payment':
        state.pending = {
          type: j.intent === 'log_advance' ? 'advance' : 'payment',
          date: j.date,
          amount: j.amount,
          site: matchSite(parsed.moneySite, store.all()),
        };
        return continuePending(out);
      case 'ask_balance': {
        const s = stats();
        out.replies.push(reply('balance', { ...s.week, balance: s.all.balance }, { icon: 'rupee', tone: 'info', slow: true }));
        return out;
      }
      case 'settle': {
        const balance = stats().all.balance;
        if (balance <= 0) {
          out.replies.push(reply('nothingToSettle', {}, { icon: 'info', tone: 'info' }));
          return out;
        }
        state.pending = { type: 'payment', date: today(), amount: balance, settle: true };
        state.mode = 'confirm';
        out.replies.push(confirmReply(state.pending));
        return out;
      }
      case 'help':
        out.help = true;
        out.replies.push(reply('helpIntro', {}, { icon: 'question', tone: 'info' }));
        return out;
      case 'send_summary':
        out.summary = true;
        out.replies.push(reply('summaryReady', {}, { icon: 'card', tone: 'info' }));
        return out;
      case 'undo': {
        const last = store.last();
        if (!last) {
          out.replies.push(reply('nothingToUndo', {}, { icon: 'info', tone: 'info' }));
          return out;
        }
        state.mode = 'undo';
        out.replies.push(reply('confirmUndo', { entry: last }, { icon: 'undo', tone: 'question', choices: YES_NO }));
        return out;
      }
      default:
        return unclear(out);
    }
  }

  return {
    getState: () => ({ mode: state.mode, pending: state.pending ? { ...state.pending } : null, fails: state.fails }),
    getLastParse: () => lastParse,
    reset() {
      state = freshState();
    },

    // A spoken (or typed) sentence.
    handleText({ text, asrConfidence = null }) {
      const out = newOut();
      const parsed = parse(text, { today: today() });
      const confidence = combineConfidence(parsed.json.confidence, asrConfidence);
      parsed.json.confidence = round2(confidence);
      lastParse = parsed;
      out.parsed = parsed;

      const intent = parsed.json.intent;
      const short = parsed.keys.length <= 4;
      const yn = short || intent === 'unclear' || (state.mode !== 'idle' && intent === 'undo') ? parsed.yesNo : null;
      const num = parsed.amountAny ?? parsed.numbers.find((n) => n >= 10) ?? null;

      if (state.mode !== 'idle') {
        // A yes/no that the recogniser itself barely heard is not good enough for money.
        if (combineConfidence(0.95, asrConfidence) < LOW_CONFIDENCE) return unclear(out);
        if (answer(out, { yn, num, parsed })) {
          state.fails = 0;
          return out;
        }
        const clearNewRequest = confidence >= LOW_CONFIDENCE && intent !== 'unclear';
        if (!clearNewRequest) return unclear(out);
      }

      if (intent === 'unclear' || confidence < LOW_CONFIDENCE) return unclear(out);
      return startRequest(out, parsed);
    },

    // A tap: yes/no chips, amount chips, or the picture buttons + number pad.
    handleAction(action) {
      const out = newOut();
      if (action.type === 'quick') {
        state = freshState();
        state.pending = {
          type: action.entryType,
          date: today(),
          site: null,
          dayType: action.entryType === 'work' ? action.dayType ?? 'full' : null,
          amount: action.amount ?? null,
          siteAssumed: false,
          bigChecked: true, // he typed it on the number pad himself
        };
        return continuePending(out);
      }
      if (action.type === 'balance') return startRequest(out, { json: { intent: 'ask_balance' } });
      if (action.type === 'settle') return startRequest(out, { json: { intent: 'settle' } });
      if (action.type === 'help') return startRequest(out, { json: { intent: 'help' } });
      // A filled-in form: the worker saw and typed every value, so save directly.
      if (action.type === 'save') {
        const e = action.entry;
        state = freshState();
        state.pending = {
          type: e.type,
          date: e.date ?? today(),
          site: e.type === 'work' ? e.site ?? lastSite(store.all()) : null,
          dayType: e.type === 'work' ? e.dayType ?? 'full' : null,
          amount: Number(e.amount),
        };
        return save(out);
      }
      if (state.mode === 'idle') return out;
      const yn = action.type === 'yes' ? 'yes' : action.type === 'no' ? 'no' : null;
      const num = action.type === 'amount' ? Number(action.value) : null;
      if (answer(out, { yn, num, parsed: null })) state.fails = 0;
      return out;
    },
  };
}
