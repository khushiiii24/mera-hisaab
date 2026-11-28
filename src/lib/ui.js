// Small UI helpers: persisted state, theme, animated numbers.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode or full: keep going in memory */
  }
}

export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    const stored = readJSON(key, null);
    return stored == null ? initial : typeof initial === 'object' && !Array.isArray(initial) ? { ...initial, ...stored } : stored;
  });
  useEffect(() => writeJSON(key, value), [key, value]);
  return [value, setValue];
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function systemTheme() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useResolvedTheme(pref) {
  const [system, setSystem] = useState(systemTheme);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;
    const onChange = () => setSystem(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const theme = pref === 'light' || pref === 'dark' ? pref : system;
  // Layout effect so the theme is on the page before a view transition snapshots it.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#12211C' : '#0E6B50');
  }, [theme]);
  return theme;
}

// Theme switch with a circle that grows from the button that was tapped.
export function switchThemeFrom(event, apply) {
  const doc = document;
  if (!doc.startViewTransition || prefersReducedMotion()) {
    apply();
    return;
  }
  const rect = event?.currentTarget?.getBoundingClientRect?.();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
  const y = rect ? rect.top + rect.height / 2 : 40;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = doc.startViewTransition(() => flushSync(apply));
  transition.ready
    .then(() => {
      doc.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 560, easing: 'cubic-bezier(.22,.8,.24,1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
}

// Counts from the old value to the new one, so a changed total is noticed.
export function useAnimatedNumber(value, duration = 650) {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    const from = fromRef.current;
    if (from === value || prefersReducedMotion()) {
      fromRef.current = value;
      setShown(value);
      return undefined;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - start) / duration);
      const eased = 1 - (1 - k) ** 3;
      setShown(from + (value - from) * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      fromRef.current = value;
    };
  }, [value, duration]);
  return shown;
}

// True for a short moment after the value changes (for a highlight flash).
export function useBump(value, ms = 900) {
  const [bump, setBump] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    setBump(true);
    const t = setTimeout(() => setBump(false), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return bump;
}

export const clockTime = (ts) => new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export const mmss = (seconds) => {
  const s = Math.max(1, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// Stable pseudo-random bar heights for a voice note's waveform.
export function waveform(seed, bars = 30) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const out = [];
  for (let i = 0; i < bars; i++) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const r = ((h >>> 0) % 1000) / 1000;
    const envelope = Math.sin((Math.PI * (i + 1)) / (bars + 1)) * 0.55 + 0.45;
    out.push(0.18 + r * 0.82 * envelope);
  }
  return out;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
