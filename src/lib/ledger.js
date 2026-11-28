// The worker's record. Everything stays in this browser (localStorage):
// nothing is sent to a server, so the record is private unless he shares it.

import { addDays } from './dates.js';

export const STORAGE_KEYS = {
  entries: 'mh.entries.v1',
  seeded: 'mh.seeded.v1',
};

export const DEFAULT_RATE = 700;

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);

export const dayValue = (e) => (e.type === 'work' ? (e.dayType === 'half' ? 0.5 : 1) : 0);

export function sortEntries(entries) {
  return [...entries].sort((a, b) => (a.date === b.date ? a.createdAt - b.createdAt : a.date < b.date ? -1 : 1));
}

// "This week" is the last 7 days including today, so the card never goes
// empty just because a new calendar week started.
export function computeStats(entries, todayIso) {
  const from = addDays(todayIso, -6);
  const week = { days: 0, earned: 0, advance: 0, paid: 0, from, to: todayIso };
  const all = { days: 0, earned: 0, advance: 0, paid: 0, balance: 0 };
  for (const e of entries) {
    const buckets = e.date >= from && e.date <= todayIso ? [week, all] : [all];
    for (const b of buckets) {
      if (e.type === 'work') {
        b.days += dayValue(e);
        b.earned += e.amount;
      } else if (e.type === 'advance') {
        b.advance += e.amount;
      } else if (e.type === 'payment') {
        b.paid += e.amount;
      }
    }
  }
  // Balance = total earned minus advances minus payments.
  all.balance = all.earned - all.advance - all.paid;
  week.balance = all.balance;
  return { week, all };
}

// The worker's usual full-day rate: the most common recent full-day amount.
export function usualRate(entries) {
  const recent = sortEntries(entries)
    .filter((e) => e.type === 'work' && e.dayType !== 'half')
    .slice(-14)
    .map((e) => e.amount);
  if (!recent.length) return DEFAULT_RATE;
  const counts = new Map();
  for (const a of recent) counts.set(a, (counts.get(a) ?? 0) + 1);
  let best = recent[recent.length - 1];
  for (const [amount, n] of counts) if (n > (counts.get(best) ?? 0)) best = amount;
  return best;
}

export function lastSite(entries) {
  const work = sortEntries(entries).filter((e) => e.type === 'work' && e.site);
  return work.length ? work[work.length - 1].site : null;
}

export function workOn(entries, date) {
  return entries.filter((e) => e.type === 'work' && e.date === date);
}

const siteKey = (site) => (site?.roman ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

// A site named by voice ("sharma ji se 500 liye") is matched to one already in
// the book, so the same contractor is not counted twice under two spellings.
export function matchSite(site, entries) {
  if (!site) return null;
  const key = siteKey(site);
  const loose = key.replace(/\s*ji$/, '');
  for (const e of sortEntries(entries).reverse()) {
    if (!e.site) continue;
    const k = siteKey(e.site);
    if (k === key || k.replace(/\s*ji$/, '') === loose) return e.site;
  }
  return site;
}

// Unique recent sites, newest first, for the site chips in the form.
export function recentSites(entries, limit = 4) {
  const seen = new Set();
  const out = [];
  for (const e of sortEntries(entries).reverse()) {
    if (!e.site) continue;
    const key = e.site.roman.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e.site);
    if (out.length >= limit) break;
  }
  return out;
}

// The last 7 days ending today, for the week calendar on the home screen.
export function weekDays(entries, todayIso) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(todayIso, -i);
    const work = entries.filter((e) => e.type === 'work' && e.date === date);
    const value = work.reduce((s, e) => s + dayValue(e), 0);
    days.push({
      date,
      isToday: i === 0,
      status: value >= 1 ? 'full' : value > 0 ? 'half' : 'none',
      work,
      earned: work.reduce((s, e) => s + e.amount, 0),
    });
  }
  return days;
}

// Entries grouped by calendar week (Monday to Sunday), newest week first.
export function groupByWeek(entries) {
  const groups = new Map();
  for (const e of sortEntries(entries).reverse()) {
    const d = new Date(e.date + 'T00:00:00');
    const offset = (d.getDay() + 6) % 7; // days since Monday
    const monday = addDays(e.date, -offset);
    if (!groups.has(monday)) groups.set(monday, { from: monday, to: addDays(monday, 6), entries: [], days: 0, earned: 0, advance: 0, paid: 0 });
    const g = groups.get(monday);
    g.entries.push(e);
    if (e.type === 'work') {
      g.days += dayValue(e);
      g.earned += e.amount;
    } else if (e.type === 'advance') g.advance += e.amount;
    else g.paid += e.amount;
  }
  return [...groups.values()];
}

// Earnings and money taken per day, oldest first, for the graph.
export function dailyFlow(entries, todayIso, days = 14) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(todayIso, -i);
    const day = { date, earned: 0, advance: 0, paid: 0, work: 0 };
    for (const e of entries) {
      if (e.date !== date) continue;
      if (e.type === 'work') {
        day.earned += e.amount;
        day.work += dayValue(e);
      } else if (e.type === 'advance') day.advance += e.amount;
      else if (e.type === 'payment') day.paid += e.amount;
    }
    out.push(day);
  }
  return out;
}

// What each site (or contractor) owes. Money taken without a site stays in a
// separate line, so the per-site figures never hide it.
export function siteSplit(entries) {
  const map = new Map();
  const loose = { site: null, days: 0, earned: 0, advance: 0, paid: 0, last: '' };
  for (const e of sortEntries(entries)) {
    let row = loose;
    if (e.site) {
      const key = siteKey(e.site);
      if (!map.has(key)) map.set(key, { site: e.site, days: 0, earned: 0, advance: 0, paid: 0, last: '' });
      row = map.get(key);
    }
    if (e.type === 'work') {
      row.days += dayValue(e);
      row.earned += e.amount;
    } else if (e.type === 'advance') row.advance += e.amount;
    else if (e.type === 'payment') row.paid += e.amount;
    row.last = e.date > row.last ? e.date : row.last;
  }
  const rows = [...map.values()]
    .map((r) => ({ ...r, balance: r.earned - r.advance - r.paid }))
    .sort((a, b) => (a.last === b.last ? b.earned - a.earned : a.last < b.last ? 1 : -1));
  const unlinked = loose.advance + loose.paid > 0 ? { ...loose, balance: -(loose.advance + loose.paid) } : null;
  return { rows, unlinked };
}

export function demoEntries(todayIso) {
  const base = Date.now() - 4 * 86400000;
  const sharma = { roman: 'Sharma ji', deva: 'शर्मा जी' };
  return [
    { type: 'work', date: addDays(todayIso, -3), site: { roman: 'Gupta ji', deva: 'गुप्ता जी' }, dayType: 'full', amount: 700 },
    { type: 'work', date: addDays(todayIso, -2), site: sharma, dayType: 'full', amount: 700 },
    { type: 'work', date: addDays(todayIso, -1), site: sharma, dayType: 'full', amount: 700 },
  ].map((e, i) => ({ ...e, id: uid(), createdAt: base + i * 3600000, demo: true }));
}

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

function safeStorage(storage) {
  try {
    const s = storage ?? globalThis.localStorage;
    const probe = '__mh_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return memoryStorage();
  }
}

export function createStore(storage) {
  const mem = safeStorage(storage);
  const listeners = new Set();

  const read = () => {
    try {
      const list = JSON.parse(mem.getItem(STORAGE_KEYS.entries) ?? '[]');
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  };
  let entries = read();

  const write = (next) => {
    entries = next;
    try {
      mem.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
    } catch {
      /* storage full or blocked: keep working in memory */
    }
    listeners.forEach((fn) => fn(entries));
  };

  return {
    all: () => entries,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    ensureSeeded(todayIso) {
      if (mem.getItem(STORAGE_KEYS.seeded)) return false;
      mem.setItem(STORAGE_KEYS.seeded, '1');
      if (!entries.length) write(demoEntries(todayIso));
      return true;
    },
    add(entry) {
      const full = { ...entry, id: uid(), createdAt: Date.now() + entries.length };
      write([...entries, full]);
      return full;
    },
    update(id, patch) {
      let updated = null;
      write(
        entries.map((e) => {
          if (e.id !== id) return e;
          updated = { ...e, ...patch };
          return updated;
        }),
      );
      return updated;
    },
    remove(id) {
      const found = entries.find((e) => e.id === id) ?? null;
      write(entries.filter((e) => e.id !== id));
      return found;
    },
    last() {
      return entries.reduce((latest, e) => (!latest || e.createdAt > latest.createdAt ? e : latest), null);
    },
    removeLast() {
      const latest = this.last();
      if (latest) write(entries.filter((e) => e.id !== latest.id));
      return latest;
    },
    resetDemo(todayIso) {
      write(demoEntries(todayIso));
    },
    clear() {
      write([]);
    },
  };
}
