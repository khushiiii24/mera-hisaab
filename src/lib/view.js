// Small display helpers shared by the home, history and form screens.

import { dateLabel, labels, shortDate, siteText, words } from './messages.js';
import { daysBetween } from './dates.js';

// The HTML lang attribute for text in this language and script (picks the font and voice hints).
export const langAttr = (lang) => (lang === 'en' ? 'en' : lang === 'or' ? 'or' : 'hi');
export const textLang = (lang, script) => (script === 'roman' || lang === 'en' ? 'en' : langAttr(lang));

export function entryTitle(e, lang, script) {
  const L = labels(lang, script);
  const w = words(lang, script);
  if (e.type === 'work') return `${siteText(e.site, lang, script) || L.work}, ${w[e.dayType ?? 'full']}`;
  const what = e.type === 'advance' ? L.advance : L.paid;
  return e.site ? `${what}, ${siteText(e.site, lang, script)}` : what;
}

export function entryDate(e, lang, script, todayIso) {
  const w = words(lang, script);
  const label = dateLabel(e.date, todayIso, w);
  const diff = daysBetween(e.date, todayIso);
  // Within the week the label is a word ("Aaj", "Mangalvar"), so add the date.
  return diff >= 0 && diff < 7 ? `${label}, ${shortDate(e.date)}` : label;
}

export const entryIcon = (e) => (e.type === 'work' ? (e.dayType === 'half' ? 'halfBrick' : 'brick') : e.type === 'advance' ? 'advance' : 'wallet');

export const showDays = (x) => {
  const v = Math.round(x * 2) / 2;
  if (Number.isInteger(v)) return String(v);
  return `${Math.floor(v) || ''}½`;
};

// Capitalise the first letter of English-letter labels ("poora din" -> "Poora din").
export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
