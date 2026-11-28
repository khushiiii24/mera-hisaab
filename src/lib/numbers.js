// Turn spoken amounts into numbers: "saat sau", "700", "seven hundred",
// "साढ़े सात सौ", "dhai hazaar", "ସାତ ଶହ" all work. Input is the key array from
// tokenize(), so every script arrives in the same Roman-key form.

import { keyOf } from './translit.js';

const toKeys = (words) => words.map(keyOf);

const UNIT_WORDS = {
  1: ['ek', 'eka', 'one', 'एक', 'ଏକ'],
  2: ['do', 'du', 'dui', 'two', 'दो', 'दु', 'ଦୁଇ'],
  3: ['teen', 'tin', 'tini', 'three', 'तीन', 'ତିନି'],
  4: ['char', 'chaar', 'chari', 'four', 'चार', 'ଚାରି'],
  5: ['paanch', 'panch', 'pancha', 'five', 'पांच', 'पाँच', 'ପାଞ୍ଚ', 'पाँच'],
  6: ['chhah', 'chhe', 'chhah', 'chha', 'six', 'छह', 'छः', 'छे', 'ଛଅ'],
  7: ['saat', 'sata', 'seven', 'सात', 'ସାତ'],
  8: ['aath', 'atha', 'eight', 'आठ', 'ଆଠ'],
  9: ['nau', 'nine', 'नौ', 'ନଅ'],
  10: ['das', 'dus', 'dasa', 'ten', 'दस', 'ଦଶ'],
  11: ['gyarah', 'eleven', 'ग्यारह', 'ଏଗାର'],
  12: ['barah', 'twelve', 'बारह', 'ବାର'],
  13: ['terah', 'thirteen', 'तेरह'],
  14: ['chaudah', 'fourteen', 'चौदह'],
  15: ['pandrah', 'fifteen', 'पंद्रह', 'ପନ୍ଦର'],
  16: ['solah', 'sixteen', 'सोलह'],
  17: ['satrah', 'seventeen', 'सत्रह'],
  18: ['atharah', 'eighteen', 'अठारह'],
  19: ['unnees', 'nineteen', 'उन्नीस'],
  20: ['bees', 'bis', 'twenty', 'बीस', 'କୋଡ଼ିଏ'],
  25: ['pachees', 'pachchis', 'पच्चीस', 'ପଚିଶ'],
  30: ['tees', 'tis', 'thirty', 'तीस', 'ତିରିଶ'],
  40: ['chalis', 'chaalis', 'forty', 'चालीस', 'ଚାଳିଶ'],
  50: ['pachas', 'pachaas', 'fifty', 'पचास', 'ପଚାଶ'],
  60: ['sixty'],
  70: ['sattar', 'seventy', 'सत्तर', 'ସତୁରି'],
  75: ['pachattar', 'पचहत्तर'],
  80: ['assi', 'eighty', 'अस्सी', 'ଅଶୀ'],
  90: ['nabbe', 'ninety', 'नब्बे', 'ନବେ'],
};
// 60 ("saath") is left out on purpose: it is spelled like "saath" (with),
// and a wage is rarely said as sixty.

const UNITS = new Map();
for (const [value, words] of Object.entries(UNIT_WORDS)) {
  for (const k of toKeys(words)) UNITS.set(k, Number(value));
}

const HUNDRED = new Set(toKeys(['sau', 'saw', 'hundred', 'सौ', 'ଶହ', 'sha', 'shaha', 'saha']));
const THOUSAND = new Set(toKeys(['hazaar', 'hazar', 'hajar', 'hajara', 'thousand', 'हज़ार', 'हजार', 'ହଜାର']));
const STANDALONE = new Map([
  ...toKeys(['dedh', 'derh', 'डेढ़', 'ଦେଢ଼']).map((k) => [k, 1.5]),
  ...toKeys(['dhai', 'adhai', 'arhai', 'adhei', 'ढाई', 'अढ़ाई', 'ଅଢ଼େଇ']).map((k) => [k, 2.5]),
]);
const MODIFIER = new Map([
  ...toKeys(['sava', 'sawa', 'सवा', 'ସଓା']).map((k) => [k, 0.25]),
  ...toKeys(['saade', 'sade', 'saadhe', 'sadhe', 'साढ़े', 'ସାଢ଼େ']).map((k) => [k, 0.5]),
  ...toKeys(['paune', 'pone', 'पौने']).map((k) => [k, -0.25]),
]);
const JOINERS = new Set(toKeys(['aur', 'and', 'और', 'ଓ']));

const isDigits = (k) => /^\d+(\.\d+)?$/.test(k);

export function isNumberToken(k) {
  return isDigits(k) || UNITS.has(k) || HUNDRED.has(k) || THOUSAND.has(k) || STANDALONE.has(k) || MODIFIER.has(k);
}

// Returns [{ value, start, end }] for each amount phrase in the key list.
export function findNumbers(keys) {
  const found = [];
  let i = 0;
  while (i < keys.length) {
    if (!isNumberToken(keys[i])) {
      i++;
      continue;
    }
    const start = i;
    let total = 0;
    let current = 0;
    let modifier = 0;
    let lastWasDigits = false;
    let sawSomething = false;
    for (; i < keys.length; i++) {
      const k = keys[i];
      if (isDigits(k)) {
        // Two bare numbers in a row ("4 700") are separate amounts.
        if (lastWasDigits) break;
        current += Number(k);
        lastWasDigits = true;
      } else if (UNITS.has(k)) {
        current += UNITS.get(k);
        lastWasDigits = false;
      } else if (STANDALONE.has(k)) {
        current += STANDALONE.get(k);
        lastWasDigits = false;
      } else if (MODIFIER.has(k)) {
        modifier += MODIFIER.get(k);
        lastWasDigits = false;
      } else if (HUNDRED.has(k)) {
        current = ((current || 1) + modifier) * 100;
        modifier = 0;
        lastWasDigits = false;
      } else if (THOUSAND.has(k)) {
        total += ((current || 1) + modifier) * 1000;
        current = 0;
        modifier = 0;
        lastWasDigits = false;
      } else if (JOINERS.has(k) && i + 1 < keys.length && isNumberToken(keys[i + 1]) && sawSomething) {
        continue;
      } else {
        break;
      }
      sawSomething = true;
    }
    const value = Math.round(total + current);
    if (value > 0) found.push({ value, start, end: i - 1 });
    if (i === start) i++;
  }
  return found;
}
