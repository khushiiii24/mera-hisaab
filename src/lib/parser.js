// Rule-based understanding for Mera Hisaab. Works with no API key.
//
// Input: one transcript in Hindi, Bhojpuri, Odia or English (any script, and
// any mix of them). Output: the JSON from the Round 1 spec
//   { intent, date, site, day_type, amount, confidence }
// plus a few extras the conversation engine needs (yes/no, all numbers).

import { tokenize, keywordSet, keyOf, displayRoman, hasDeva, hasOdia, odiaToDeva } from './translit.js';
import { findNumbers, isNumberToken } from './numbers.js';
import { isoDate, addDays, lastWeekday } from './dates.js';

const K = (...lists) => keywordSet(lists.flat());
const stems = (...words) => words.map(keyOf);
const startsWithAny = (key, prefixes) => prefixes.some((p) => key.startsWith(p));

// --- Vocabulary ----------------------------------------------------------------

const YES = K(['haan', 'han', 'ha', 'haa', 'haanji', 'sahi', 'theek', 'thik', 'ok', 'okay', 'yes', 'yeah',
  'bilkul', 'hau', 'achha', 'accha', 'correct', 'right', 'हाँ', 'हां', 'हा', 'सही', 'ठीक', 'बिल्कुल', 'हउ',
  'ହଁ', 'ହଉ', 'ଠିକ', 'ଠିକ୍', 'ଆଜ୍ଞା', 'agya', 'yep', '=sure', '=fine', 'yup']);
const NO = K(['nahi', 'nahin', 'nai', 'na', 'naa', 'no', 'nope', 'mat', 'galat', 'naikhe', 'bhul', 'bhool',
  'गलत', 'नहीं', 'नही', 'ना', 'मत', 'नइखे', 'ନା', 'ନାହିଁ', 'ନାଇଁ', 'ଭୁଲ', 'ଭୁଲ୍', 'not', 'dont', 'wrong', 'incorrect']);

const UNDO = K(['galat', 'galti', 'kaat', 'kaato', 'kaatdo', 'hatao', 'hatado', 'mitao', 'mita', 'mitado', 'undo',
  'cancel', 'delete', 'remove', 'bhul', 'bhool', 'गलत', 'गलती', 'काट', 'काटो', 'कट', 'हटाओ', 'हटा', 'मिटाओ',
  'मिटा', 'ଭୁଲ', 'କାଟ', 'କାଟିଦିଅ', 'କାଟି', 'katidia', 'kati', 'wrong', 'mistake', 'erase', 'remove', 'galti']);
const UNDO_STEMS = stems('kaat');

const SUMMARY_NOUN = K(['hisaab', 'hisab', 'parchi', 'parchee', 'summary', 'card', 'report', 'rasid', 'raseed',
  'bill', 'statement', 'हिसाब', 'पर्ची', 'रसीद', 'कार्ड', 'ହିସାବ', 'ରସିଦ', 'record', 'account', 'details', 'whatsapp']);
const SUMMARY_VERB = K(['bhejo', 'bhejiye', 'bhejna', 'bhej', 'send', 'share', 'dikhao', 'dekhao', 'pathao',
  'pathantu', 'pathaa', 'nikalo', 'banao', 'दिखाओ', 'भेजो', 'भेज', 'भेजिए', 'भेजीं', 'पठाओ', 'ପଠାଅ', 'ପଠାନ୍ତୁ', 'show']);
const SUMMARY_STEMS = stems('bhej', 'patha');
const SUMMARY_ALONE = K(['summary', 'card', 'rasid', 'parchi']);

const BALANCE_Q = K(['kitna', 'kitne', 'kitni', 'ketna', 'ketne', 'kete', 'keta', 'kya', 'कितना', 'कितने', 'कितनी',
  'केतना', 'केतने', 'କେତେ', 'କେତେଟା', 'how', 'much', 'what']);
const BALANCE_DUE = K(['banta', 'banti', 'bante', 'banat', 'banega', 'baaki', 'baki', 'bacha', 'bache', 'milna',
  'milega', 'lena', 'paiba', 'paibi', 'hua', 'hoga', 'bhail', 'hela', 'total', 'balance', 'बनता', 'बनत', 'बाकी',
  'बचा', 'मिलना', 'लेना', 'हुआ', 'भइल', 'ବାକି', 'ପାଇବା', 'ହେଲା', 'ମିଳିବ', 'due', 'owed', 'owe', 'left', 'remaining', 'pending', 'get', 'earn', 'earned', 'earning', 'earnings']);
const BALANCE_TELL = K(['batao', 'bataiye', 'bolo', 'sunao', 'bata', 'kahantu', 'kaha', 'बताओ', 'बताइए', 'सुनाओ',
  'बोलो', 'बताईं', 'କୁହ', 'କୁହନ୍ତୁ', 'tell']);
const BALANCE_ALONE = K(['balance', 'total']);

const ADVANCE = K(['advance', 'advans', 'edvans', 'adwans', 'udhar', 'udhaar', 'karz', 'karza', 'agrim', 'एडवांस',
  'एडवान्स', 'अडवांस', 'उधार', 'कर्ज', 'ଆଡଭାନ୍ସ', 'ଉଧାର', 'adbhans', '=loan']);
const ADVANCE_STEMS = stems('advanc', 'edvans');
const TAKE = K(['liya', 'liye', 'lie', 'lia', 'lela', 'leli', 'lehni', 'lehli', 'lihni', 'lihli', 'leni', 'neli',
  'nelu', 'nei', 'nebi', 'uthaya', 'उठाया', 'लिया', 'लिए', 'लिये', 'लेहनी', 'लेहली', 'लेनी', 'ନେଲି', 'ନେଇଥିଲି',
  'neithili', 'took', '=take', 'taken', 'borrowed', 'borrow']);
const GIVER_STEMS = stems('thekedar', 'thikedar', 'thekadar', 'thikadar', 'malik', 'munsh', 'seth', 'supervis', 'contract', 'owner', 'boss',
  'ठेकेदार', 'ଠିକାଦାର', 'मालिक', 'ମାଲିକ');

const PAYMENT = K(['payment', 'pement', 'bhugtan', 'salary', 'tankha', 'tankhwah', 'majduri', 'mazduri', 'पेमेंट',
  'भुगतान', 'तनख्वाह', 'मजदूरी', 'ପେମେଣ୍ଟ', 'ଦରମା', 'darama', 'wages', '=wage']);
const RECEIVE = K(['mila', 'mile', 'mili', 'milal', 'milel', 'milgaya', 'milila', 'milichi', 'miligala', 'paya',
  'paye', 'paaye', 'paili', 'payi', 'diya', 'diye', 'dihlas', 'dihalan', 'dele', 'deichi', 'मिला', 'मिले', 'मिली',
  'मिलल', 'पाया', 'पाए', 'दिया', 'दिए', 'दिहलस', 'ମିଳିଲା', 'ପାଇଲି', 'ଦେଲେ', 'got', 'received', 'receive', '=paid', '=gave', 'given']);

const WORK = K(['din', 'dina', 'day', 'kaam', 'kam', 'kiya', 'kia', 'kari', 'kaile', 'kaili', 'kailin', 'kaini',
  'kail', 'kali', 'karili', 'karilu', 'dihadi', 'dehadi', 'diahadi', 'shift', 'haziri', 'hajiri', 'hajira', 'duty',
  'दिन', 'काम', 'किया', 'किये', 'कइनी', 'कइली', 'कइल', 'दिहाड़ी', 'हाजिरी', 'ଦିନ', 'କାମ', 'କଲି', 'କରିଲି', 'ହାଜିରା', 'worked', 'work', 'working', 'job', 'labour', 'labor']);
const HALF = K(['adha', 'aadha', 'aadhi', 'adhi', 'half', 'haaf', 'आधा', 'आधी', 'हाफ', 'ଅଧା', 'ଅଧ']);
const FULL = K(['pura', 'poora', 'puri', 'poori', 'full', 'sara', 'saara', 'पूरा', 'पूरी', 'फुल', 'सारा', 'ପୂରା', 'ପୁରା']);

const SITE = K(['site', 'sait', 'साइट', 'ସାଇଟ', 'yahan', 'yahaan', 'ghar', 'यहाँ', 'यहां', 'घर']);
const SITE_STEMS = stems('sait', 'site');
const CONNECT = K(['ki', 'ke', 'ka', 'kei', 'ra', 'nka', 'vali', 'wali', 'wale', 'vale', 'wala', 'की', 'के', 'का',
  'वाली', 'वाले', 'ର']);

// "Poora hisaab mil gaya" / "sab paisa mil gaya" / "hisaab barabar": settle up.
const SETTLE_NOUN = K(['hisaab', 'hisab', 'baaki', 'baki', 'हिसाब', 'बाकी', 'ହିସାବ', 'ବାକି', 'account', 'balance', '=dues', 'amount', 'payment']);
const ALL = K(['sab', 'sabu', 'saara', 'sara', 'saari', 'sabhi', 'सब', 'सारा', 'सारी', 'ସବୁ', '=all', 'everything', 'entire', 'whole']);
const MONEY = K(['paisa', 'paise', 'paisaa', 'tanka', 'पैसा', 'पैसे', 'पइसा', 'ଟଙ୍କା', 'money']);
const BARABAR = K(['barabar', 'chukta', 'clear', 'settle', 'बराबर', 'चुकता', 'ବରାବର', 'settled', 'cleared']);
// "...ho gaya" / "ho gail" / "ହୋଇଗଲା": finished.
const DONE = K(['ho', 'hua', 'hogaya', 'gail', 'हो', 'हुआ', 'गइल', 'ହେଲା', 'ହୋଇଗଲା', 'hela', 'hoigala', '=done', 'finished']);

// "Madad" / "kaise" / "help": explain what can be said.
const HELP = K(['madad', 'help', 'sahayata', 'sahayta', 'kaise', 'samjhao', 'मदद', 'सहायता', 'कैसे', 'समझाओ', 'कइसे',
  'ସାହାଯ୍ୟ', 'କିପରି', 'kipari', 'sahajya', 'use', 'explain', '=guide']);

const TODAY = K(['aaj', 'aaji', 'today', 'आज', 'ଆଜି']);
const YESTERDAY = K(['kal', 'kalh', 'kalhi', 'yesterday', 'कल', 'कल्ह', 'ଗତକାଲି', 'gatakali']);
const DAY_BEFORE = K(['parso', 'parson', 'parsu', 'परसों', 'परसो', 'ପରଶୁ']);
const WEEKDAYS = [
  K(['ravivar', 'raviwar', 'itvar', 'etwar', '=sunday', 'रविवार', 'इतवार', 'एतवार', 'ରବିବାର', 'rabibar']),
  K(['somvar', 'somwar', 'somar', '=monday', 'sombar', 'सोमवार', 'सोमार', 'ସୋମବାର']),
  K(['mangalvar', 'mangalwar', 'mangal', 'mangar', 'tuesday', 'मंगलवार', 'मंगर', 'ମଙ୍ଗଳବାର', 'mangalbar']),
  K(['budhvar', 'budhwar', 'budh', 'wednesday', 'बुधवार', 'बुध', 'ବୁଧବାର', 'budhabar']),
  K(['guruvar', 'guruwar', 'brihaspativar', 'biphe', 'bife', 'thursday', 'गुरुवार', 'बृहस्पतिवार', 'बियफे', 'ଗୁରୁବାର', 'gurubar']),
  K(['shukravar', 'shukrawar', 'friday', 'शुक्रवार', 'सुक', 'ଶୁକ୍ରବାର', 'sukrabar']),
  K(['shanivar', 'shaniwar', 'sanichar', 'saturday', 'शनिवार', 'सनिच्चर', 'ଶନିବାର', 'sanibar']),
];

const CURRENCY = K(['rupaye', 'rupaya', 'rupay', 'rupee', 'rupees', 'rupya', 'rupiya', 'rs', 'inr', 'tanka', 'taka',
  'रुपये', 'रुपया', 'रुपए', 'रूपये', 'रुपैया', 'ଟଙ୍କା', 'bucks']);
const DAY_UNIT = K(['din', 'dina', 'day', 'days', 'tarikh', 'tareekh', 'दिन', 'तारीख', 'ଦିନ', 'hafta', 'week', 'weeks']);

const NAME_STOP = K(['pe', 'par', 'pa', 'me', 'mein', 'men', 're', 'ru', 'se', 'ko', 'maine', 'main', 'mai', 'ham',
  'hum', 'mu', 'mo', 'mor', 'mera', 'meri', 'hamar', 'the', 'at', 'on', 'in', 'ne', 'is', 'us', 'wo', 'vo', 'jo',
  'पे', 'पर', 'में', 'ने', 'मैंने', 'मैं', 'हम', 'ମୁଁ', 'ରେ', 'aur', 'and', 'और', 'phir', 'fir', 'i', 'a', 'an', 'my', 'of', 'from', 'for', 'with', 'did', 'it', 'was', 'this', 'that', 'to', 'we', 'our', 'his', 'her']);

const OF = K(['of']);
// "Sharma ji se 500 liye" / "Thikadar nka thu" / "got 2,000 from Gupta ji": who the money came from.
const FROM_AFTER = K(['from']);
const FROM_BEFORE = K(['se', 'thu', 'ଠୁ', 'ସେ']);
const isGiver = (k) => startsWithAny(k, GIVER_STEMS);

// "Sharma ji's site" -> "Sharma ji site", so the possessive "s" is not read as part of a name.
const dropPossessive = (text) => String(text ?? '').replace(/([A-Za-z])['’]s\b/g, '$1');

// --- Helpers ------------------------------------------------------------------

const anyKey = (keys, set) => keys.some((k) => set.has(k));
const anyStem = (keys, list) => keys.some((k) => startsWithAny(k, list));

function isIntentWord(k) {
  return [UNDO, SUMMARY_NOUN, SUMMARY_VERB, BALANCE_Q, BALANCE_DUE, ADVANCE, TAKE, PAYMENT, RECEIVE, WORK, HALF, FULL,
    TODAY, YESTERDAY, DAY_BEFORE, CURRENCY, YES, NO].some((s) => s.has(k)) || WEEKDAYS.some((s) => s.has(k));
}

function isNameKey(k) {
  return Boolean(k) && !NAME_STOP.has(k) && !isNumberToken(k) && !isIntentWord(k) && !SITE.has(k) &&
    !startsWithAny(k, SITE_STEMS) && !CONNECT.has(k);
}

function buildSite(rawTokens) {
  let text = rawTokens.join(' ').trim();
  text = text.replace(/ଙ୍କ(ର)?$/u, '').replace(/nka$/i, '').trim(); // Odia "-nka" (of)
  if (!text) return null;
  const native = hasDeva(text) || hasOdia(text);
  const roman = native
    ? displayRoman(text)
    : text
        .split(/\s+/)
        .map((w) => (/^ji$/i.test(w) ? 'ji' : w.charAt(0).toUpperCase() + w.slice(1)))
        .join(' ');
  return { roman, deva: native ? (hasOdia(text) ? odiaToDeva(text) : text) : null };
}

function findSite(raw, keys) {
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (!(SITE.has(k) || startsWithAny(k, SITE_STEMS))) continue;
    let j = i - 1;
    if (j >= 0 && CONNECT.has(keys[j])) j--;
    const picked = [];
    while (j >= 0 && picked.length < 3 && isNameKey(keys[j])) {
      picked.unshift(j);
      j--;
    }
    // "ji" alone is not a name.
    if (picked.length && !(picked.length === 1 && keys[picked[0]] === 'ji')) {
      return buildSite(raw.slice(picked[0], picked[picked.length - 1] + 1));
    }
    // English order: "the site of Sharma ji".
    if (OF.has(keys[i + 1])) {
      let e = i + 2;
      while (e < keys.length && e < i + 5 && isNameKey(keys[e])) e++;
      if (e > i + 2 && !(e === i + 3 && keys[i + 2] === 'ji')) return buildSite(raw.slice(i + 2, e));
    }
  }
  return null;
}

const BEFORE = K(['before']);

function findMoneySite(raw, keys) {
  const usable = (k) => isNameKey(k) && !isGiver(k);
  const valid = (from, to) => to > from && !(to - from === 1 && keys[from] === 'ji');
  for (let i = 0; i < keys.length; i++) {
    if (FROM_AFTER.has(keys[i])) {
      let start = i + 1;
      while (start < keys.length && NAME_STOP.has(keys[start])) start++;
      let end = start;
      while (end < keys.length && end < start + 3 && usable(keys[end])) end++;
      if (valid(start, end)) return buildSite(raw.slice(start, end));
    }
    if (FROM_BEFORE.has(keys[i])) {
      const end = i > 0 && CONNECT.has(keys[i - 1]) ? i - 1 : i;
      let j = end - 1;
      let first = end;
      while (j >= 0 && end - j <= 3 && usable(keys[j])) first = j--;
      if (valid(first, end)) return buildSite(raw.slice(first, end));
    }
  }
  return null;
}

function findDate(keys, todayIso) {
  if (anyKey(keys, DAY_BEFORE) || (anyKey(keys, BEFORE) && anyKey(keys, YESTERDAY))) return { date: addDays(todayIso, -2), explicit: true };
  if (anyKey(keys, YESTERDAY)) return { date: addDays(todayIso, -1), explicit: true };
  for (let d = 0; d < 7; d++) {
    if (anyKey(keys, WEEKDAYS[d])) return { date: lastWeekday(todayIso, d), explicit: true };
  }
  return { date: todayIso, explicit: anyKey(keys, TODAY) };
}

function findAmount(keys) {
  const numbers = findNumbers(keys).filter((n) => {
    const next = keys[n.end + 1];
    return !DAY_UNIT.has(next);
  });
  const withCurrency = numbers.find((n) => CURRENCY.has(keys[n.end + 1]) || CURRENCY.has(keys[n.start - 1]));
  if (withCurrency) return { amount: withCurrency.value, numbers };
  const money = numbers.find((n) => n.value >= 10);
  return { amount: money ? money.value : null, numbers };
}

// --- Main ---------------------------------------------------------------------

export function parse(text, { today = new Date() } = {}) {
  const todayIso = typeof today === 'string' ? today : isoDate(today);
  const { raw, keys } = tokenize(dropPossessive(text));
  const { amount, numbers } = findAmount(keys);
  const { date, explicit: dateExplicit } = findDate(keys, todayIso);

  const has = (set) => anyKey(keys, set);
  const yesNo = has(NO) ? 'no' : has(YES) ? 'yes' : null;

  const isHalf = has(HALF);
  const isFull = has(FULL);
  const site = findSite(raw, keys);

  const signals = {
    undo: has(UNDO) || anyStem(keys, UNDO_STEMS),
    summary: (has(SUMMARY_NOUN) && (has(SUMMARY_VERB) || anyStem(keys, SUMMARY_STEMS))) || has(SUMMARY_ALONE),
    balance: (has(BALANCE_Q) && has(BALANCE_DUE)) || has(BALANCE_ALONE) ||
      (has(SUMMARY_NOUN) && has(BALANCE_TELL)) || (has(BALANCE_DUE) && has(BALANCE_Q)),
    advanceNoun: has(ADVANCE) || anyStem(keys, ADVANCE_STEMS),
    take: has(TAKE),
    giver: anyStem(keys, GIVER_STEMS),
    paymentNoun: has(PAYMENT),
    receive: has(RECEIVE),
    work: has(WORK) || isHalf || isFull || Boolean(site),
    settle:
      (has(SETTLE_NOUN) && (isFull || has(ALL)) && (has(RECEIVE) || has(DONE)) && amount == null) ||
      (has(BARABAR) && (has(SETTLE_NOUN) || has(ALL) || keys.length <= 3)) ||
      (has(ALL) && has(MONEY) && has(RECEIVE)),
    help: has(HELP),
  };
  // "Sharma ji ki site se 500 liye": the site is where the money came from, not a work day.
  const siteIsSource = Boolean(site) && keys.some((k, i) => (SITE.has(k) || startsWithAny(k, SITE_STEMS)) && FROM_BEFORE.has(keys[i + 1]));
  const workStrong = isHalf || isFull || (Boolean(site) && !siteIsSource) || keys.some((k) => DAY_UNIT.has(k));
  const advance = signals.advanceNoun || (signals.take && (amount != null || signals.giver));
  const payment = signals.paymentNoun || (signals.receive && amount != null);

  let intent = 'unclear';
  if (signals.undo && !signals.summary && !signals.balance && !advance && !payment) intent = 'undo';
  else if (signals.settle) intent = 'settle';
  else if (signals.summary) intent = 'send_summary';
  else if (signals.balance) intent = 'ask_balance';
  else if (advance && !(workStrong && !signals.advanceNoun && !signals.giver)) intent = 'log_advance';
  else if (payment && !(workStrong && !signals.paymentNoun)) intent = 'log_payment';
  else if (signals.help && amount == null && !site) intent = 'help';
  else if (signals.work) intent = 'log_work';
  else if (signals.help) intent = 'help';

  const families = [signals.undo, signals.summary, signals.balance, advance, payment, signals.work].filter(Boolean).length;
  let confidence;
  if (intent === 'unclear') {
    confidence = numbers.length ? 0.45 : 0.2;
  } else {
    confidence = 0.92;
    if (families > 2) confidence -= 0.2;
    else if (families > 1) confidence -= 0.08;
    if (intent === 'log_work' && !(workStrong || amount != null)) confidence -= 0.15;
  }

  const isMoney = intent === 'log_advance' || intent === 'log_payment';
  const moneySite = isMoney ? site ?? findMoneySite(raw, keys) : null;

  const json = {
    intent,
    date,
    site: intent === 'log_work' && site ? site.roman : moneySite ? moneySite.roman : null,
    day_type: intent === 'log_work' ? (isHalf ? 'half' : 'full') : null,
    amount: ['log_work', 'log_advance', 'log_payment'].includes(intent) ? amount : null,
    confidence: Math.round(confidence * 100) / 100,
  };

  return {
    json,
    site: intent === 'log_work' ? site : null,
    moneySite,
    yesNo,
    numbers: numbers.map((n) => n.value),
    amountAny: amount,
    dateExplicit,
    dayTypeExplicit: isHalf || isFull,
    text: String(text ?? ''),
    keys,
  };
}

// When the app asked "Kaun si site?", the whole answer is the site name.
export function siteFromText(text) {
  const { raw, keys } = tokenize(dropPossessive(text));
  const picked = raw.filter((_, i) => isNameKey(keys[i])).slice(0, 3);
  return picked.length ? buildSite(picked) : null;
}
