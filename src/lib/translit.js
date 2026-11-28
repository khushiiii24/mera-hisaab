// Script helpers for Mera Hisaab.
//
// Chrome's speech recognition returns Hindi/Bhojpuri in Devanagari (and Odia,
// where supported, in Odia script). Testers type in Roman letters. To match
// keywords once for all three, every token is reduced to a rough Roman "key".
//
// Odia and Devanagari Unicode blocks share the same layout (both come from
// ISCII), so most Odia letters are their Devanagari twin + 0x200. That lets us
// convert between the two scripts without a lookup table, which is also how
// Odia text can be spoken by a Hindi voice when no Odia voice is installed.

const DEVA_START = 0x0900;
const DEVA_END = 0x097f;
const ODIA_START = 0x0b00;
const ODIA_END = 0x0b7f;
const SHIFT = ODIA_START - DEVA_START;

const ODIA_SPECIAL = {
  'ୟ': 'य', // ୟ (ya)
  'ୱ': 'व', // ୱ (wa)
  'ଡ଼': 'ड़',
  'ଢ଼': 'ढ़',
  'ୖ': '',
  'ୗ': '',
};

const DEVA_SPECIAL = {
  'य': 'ୟ',
  'व': 'ୱ',
  'ड़': 'ଡ଼',
  'ढ़': 'ଢ଼',
  'ॉ': 'ୋ',
  'ॅ': 'େ',
  'ऑ': 'ଓ',
  'ऍ': 'ଏ',
  'क़': 'କ',
  'ख़': 'ଖ',
  'ग़': 'ଗ',
  'ज़': 'ଜ',
  'फ़': 'ଫ',
  'य़': 'ୟ',
  '।': '।',
  '॥': '॥',
};

export const hasDeva = (s) => /[ऀ-ॿ]/.test(s);
export const hasOdia = (s) => /[଀-୿]/.test(s);

export function odiaToDeva(text) {
  let out = '';
  for (const ch of text) {
    const c = ch.codePointAt(0);
    if (c >= ODIA_START && c <= ODIA_END) {
      out += ch in ODIA_SPECIAL ? ODIA_SPECIAL[ch] : String.fromCodePoint(c - SHIFT);
    } else {
      out += ch;
    }
  }
  return out;
}

export function devaToOdia(text) {
  let out = '';
  for (const ch of text.normalize('NFC')) {
    const c = ch.codePointAt(0);
    if (ch in DEVA_SPECIAL) out += DEVA_SPECIAL[ch];
    else if (c >= DEVA_START && c <= DEVA_END) out += String.fromCodePoint(c + SHIFT);
    else out += ch;
  }
  return out;
}

// --- Devanagari -> Roman ---------------------------------------------------

const VOWELS = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ii', 'उ': 'u', 'ऊ': 'uu', 'ऋ': 'ri',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ऍ': 'e', 'ऒ': 'o', 'ऎ': 'e',
};
const MATRAS = {
  'ा': 'aa', 'ि': 'i', 'ी': 'ii', 'ु': 'u', 'ू': 'uu', 'ृ': 'ri',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e', 'ॆ': 'e', 'ॊ': 'o',
};
const CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'l', 'व': 'v',
  'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'क़': 'k', 'ख़': 'kh', 'ग़': 'g', 'ज़': 'z', 'ड़': 'r', 'ढ़': 'rh', 'फ़': 'f', 'य़': 'y',
};
const NUKTA_FORMS = { 'ड': 'r', 'ढ': 'rh', 'ज': 'z', 'फ': 'f', 'क': 'k', 'ख': 'kh', 'ग': 'g' };
const SIGNS = { 'ं': 'n', 'ँ': 'n', 'ः': 'h', '।': ' ', '॥': ' ', 'ऽ': '' };
const VIRAMA = '्';
const NUKTA = '़';
const SCHWA = '\u0001'; // placeholder for the inherent "a"

function devaWordToRoman(word) {
  const chars = [...word];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const code = ch.codePointAt(0);
    if (code >= 0x0966 && code <= 0x096f) { out += String(code - 0x0966); continue; }
    if (ch in VOWELS) { out += VOWELS[ch]; continue; }
    if (ch in CONSONANTS) {
      let roman = CONSONANTS[ch];
      let j = i + 1;
      if (chars[j] === NUKTA) { roman = NUKTA_FORMS[ch] ?? roman; j++; }
      out += roman;
      const next = chars[j];
      if (next in MATRAS) { out += MATRAS[next]; j++; }
      else if (next === VIRAMA) { j++; }
      else { out += SCHWA; }
      i = j - 1;
      continue;
    }
    if (ch in SIGNS) { out += SIGNS[ch]; continue; }
    if (ch in MATRAS) { out += MATRAS[ch]; continue; }
    if (ch === VIRAMA || ch === NUKTA || ch === '‌' || ch === '‍') continue;
    out += ch;
  }
  // Hindi drops the inherent vowel at the end of a word: "दिन" is "din", not "dina".
  out = out.replace(new RegExp(`${SCHWA}$`), '');
  return out.split(SCHWA).join('a');
}

export function toRoman(text) {
  let s = text.normalize('NFC');
  if (hasOdia(s)) s = odiaToDeva(s);
  if (!hasDeva(s)) return s.toLowerCase();
  return s
    .split(/(\s+)/)
    .map((part) => (/\s/.test(part) ? part : devaWordToRoman(part)))
    .join('')
    .toLowerCase();
}

// Friendlier Roman for showing names ("शर्मा जी" -> "Sharma ji").
export function displayRoman(text) {
  const roman = toRoman(text)
    .replace(/aa/g, 'a')
    .replace(/ii/g, 'i')
    .replace(/uu/g, 'u');
  return roman
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w === 'ji' || w === 'jee' ? 'ji' : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

// --- Matching keys -------------------------------------------------------------

// Reduce a Roman word to a spelling-tolerant key: poora/pura/पूरा -> "pur".
export function romanKey(word) {
  let s = word
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/f/g, 'ph')
    .replace(/z/g, 'j')
    .replace(/w/g, 'v')
    .replace(/q/g, 'k')
    .replace(/ay(?![aeiou])/g, 'e')
    .replace(/chh/g, 'ch')
    .replace(/ee|ii/g, 'i')
    .replace(/oo|uu/g, 'u')
    .replace(/aa+/g, 'a')
    .replace(/([bcdgjklmnprstvh])\1+/g, '$1');
  if (s.length >= 3 && !/^\d+$/.test(s)) s = s.replace(/a$/, '');
  return s;
}

// Consonant skeleton, used to match longer words where Devanagari keeps a
// middle vowel that people drop when typing (कितना -> "kitan" vs "kitna").
export function skeleton(key) {
  if (/^\d+$/.test(key)) return key;
  return key.charAt(0) + key.slice(1).replace(/[aeiou]/g, '');
}

export function keyOf(text) {
  return romanKey(toRoman(text));
}

const ASCII_DIGITS = (s) =>
  s
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[୦-୯]/g, (d) => String(d.charCodeAt(0) - 0x0b66));

// Split a transcript into raw tokens (kept for names) and matching keys.
export function tokenize(text) {
  let s = ASCII_DIGITS(String(text ?? '').normalize('NFC'));
  s = s.replace(/(\d),(?=\d)/g, '$1'); // 2,800 -> 2800
  s = s.replace(/₹/g, ' ₹ ');
  s = s.replace(/(\d)(?=[^\d\s.,])/g, '$1 ').replace(/([^\d\s.,₹])(?=\d)/g, '$1 ');
  const raw = s
    .split(/[\s,.!?;:"'“”‘’()[\]{}<>|\\/\-–—…।॥]+/u)
    .map((t) => t.replace(/[‌‍]/g, ''))
    .filter(Boolean);
  const keys = raw.map((t) => keyOf(t === '₹' ? 'rupee' : t));
  return { raw, keys };
}

// Build a keyword matcher from natural spellings in any script.
// A word written "=word" only matches exactly, never by its consonant
// skeleton (English "send" must not match "sunday", "loan" not "lena").
export function keywordSet(words) {
  const exact = new Set();
  const skel = new Set();
  for (const raw of words) {
    const exactOnly = raw.startsWith('=');
    const k = keyOf(exactOnly ? raw.slice(1) : raw);
    if (!k) continue;
    exact.add(k);
    if (k.length >= 4 && !exactOnly) skel.add(skeleton(k));
  }
  return {
    has(key) {
      if (!key) return false;
      if (exact.has(key)) return true;
      return key.length >= 4 && skel.has(skeleton(key));
    },
  };
}
