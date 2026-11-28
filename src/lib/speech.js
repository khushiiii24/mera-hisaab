// Browser voice in and voice out. No API keys: Chrome's built-in speech
// recognition and the speech voices that come with the browser/OS.
//
// Fallbacks, in order:
//  - Odia voice missing  -> speak the Odia text with a Hindi voice, after
//    converting Odia script to Devanagari (the sounds line up closely).
//  - Hindi voice missing -> speak the English-letters version with an
//    Indian-English voice.
//  - no voice at all     -> show the text and animate the voice note anyway.

import { odiaToDeva } from './translit.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function recognitionSupported() {
  return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function synthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

// Tap to talk: start() once, and it stops by itself when the speaker goes
// quiet (silenceMs after the last word), when nothing is said for noSpeechMs,
// or after maxMs. stop() ends early and still delivers what was heard;
// abort() throws it away. Results arrive in onEnd.
export function createRecognizer() {
  const Ctor = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  if (!Ctor) return null;
  let rec = null;
  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  return {
    get active() {
      return Boolean(rec);
    },
    start({ lang, onInterim, onSpeech, onEnd, silenceMs = 1600, noSpeechMs = 7000, maxMs = 20000 }) {
      this.abort();
      const finals = [];
      const scores = [];
      let interim = '';
      let error = null;
      let heard = false;
      let silenceTimer = null;
      const r = new Ctor();
      rec = r;
      r.lang = lang;
      r.continuous = true;
      r.interimResults = true;
      r.maxAlternatives = 1;

      const stopSoon = () => {
        clearTimeout(silenceTimer);
        silenceTimer = setTimeout(() => {
          try {
            r.stop();
          } catch {
            /* already stopping */
          }
        }, silenceMs);
        timers.push(silenceTimer);
      };

      timers.push(
        setTimeout(() => {
          if (!heard) {
            try {
              r.stop();
            } catch {
              /* ignore */
            }
          }
        }, noSpeechMs),
        setTimeout(() => {
          try {
            r.stop();
          } catch {
            /* ignore */
          }
        }, maxMs),
      );

      r.onspeechstart = () => {
        heard = true;
        onSpeech?.();
      };
      r.onresult = (e) => {
        interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) {
            finals.push(res[0].transcript);
            scores.push(res[0].confidence);
          } else {
            interim += res[0].transcript;
          }
        }
        heard = true;
        onInterim?.(`${finals.join(' ')} ${interim}`.trim());
        stopSoon();
      };
      r.onerror = (e) => {
        error = e.error;
      };
      r.onend = () => {
        clearTimers();
        if (rec === r) rec = null;
        const text = finals.join(' ').trim() || interim.trim();
        const confidence = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : interim ? 0.55 : null;
        onEnd?.({ text, confidence, error, heard });
      };
      try {
        r.start();
      } catch {
        rec = null;
        clearTimers();
        onEnd?.({ text: '', confidence: null, error: 'start-failed', heard: false });
      }
    },
    stop() {
      try {
        rec?.stop();
      } catch {
        /* already stopped */
      }
    },
    abort() {
      clearTimers();
      if (!rec) return;
      const r = rec;
      rec = null;
      r.onend = null;
      try {
        r.abort();
      } catch {
        /* ignore */
      }
    },
  };
}

function normLang(v) {
  return (v.lang || '').toLowerCase().replace('_', '-');
}

function bestVoice(voices, prefixes) {
  const list = voices.filter((v) => prefixes.some((p) => normLang(v).startsWith(p)));
  return (
    list.find((v) => /google/i.test(v.name)) ||
    list.find((v) => /natural|online|neural/i.test(v.name)) ||
    list[0] ||
    null
  );
}

// Clean text for speaking: drop quotes and symbols voices read out literally.
function forSpeech(text) {
  return text.replace(/[“”"«»]/g, '').replace(/[—–]/g, ', ').replace(/₹\s?/g, '').replace(/\s+/g, ' ').trim();
}

export function estimateSeconds(text, rate = 1) {
  return Math.max(1.2, text.length / 14 / rate);
}

export function createSpeaker() {
  const synth = synthesisSupported() ? window.speechSynthesis : null;
  let voices = [];
  let token = 0;
  const alive = new Set(); // keeps utterances referenced so Chrome fires onend
  const listeners = new Set();

  const load = () => {
    voices = synth?.getVoices() ?? [];
    listeners.forEach((fn) => fn());
  };
  if (synth) {
    load();
    synth.addEventListener?.('voiceschanged', load);
  }

  function pick(lang) {
    if (!synth || !voices.length) return { mode: 'none' };
    if (lang === 'en') {
      // An Indian English voice first; a Hindi voice can read English letters too.
      const english = bestVoice(voices, ['en-in']) || bestVoice(voices, ['en-gb']) || bestVoice(voices, ['en']);
      if (english) return { mode: 'roman', voice: english };
      const hindiVoice = bestVoice(voices, ['hi']);
      return hindiVoice ? { mode: 'roman', voice: hindiVoice } : { mode: 'none' };
    }
    if (lang === 'or') {
      const odia = bestVoice(voices, ['or', 'od']);
      if (odia) return { mode: 'native', voice: odia };
    }
    const hindi = bestVoice(voices, ['hi']);
    if (hindi) return { mode: lang === 'or' ? 'deva' : 'native', voice: hindi };
    const english = bestVoice(voices, ['en-in']) || bestVoice(voices, ['en']);
    if (english) return { mode: 'roman', voice: english };
    return { mode: 'none' };
  }

  function speakOne(text, voice, rate) {
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = rate;
      alive.add(u);
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        alive.delete(u);
        clearTimeout(timer);
        resolve();
      };
      // Safety net: some voices never fire onend.
      const timer = setTimeout(finish, 3000 + estimateSeconds(text, rate) * 1600);
      u.onend = finish;
      u.onerror = finish;
      synth.speak(u);
    });
  }

  return {
    supported: Boolean(synth),
    onVoicesChanged(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    describe(lang) {
      const c = pick(lang);
      return { mode: c.mode, name: c.voice?.name ?? null, lang: c.voice?.lang ?? null };
    },
    // parts: [{ native, roman }]. Resolves true when finished, false if cut off.
    async say(parts, { lang = 'hi', rate = 0.95, pauseMs = 0, onStart } = {}) {
      const my = ++token;
      synth?.cancel();
      const choice = pick(lang);
      const texts = parts.map((part) =>
        forSpeech(choice.mode === 'roman' ? part.roman : choice.mode === 'deva' ? odiaToDeva(part.native) : part.native),
      );
      onStart?.({ mode: choice.mode, seconds: texts.reduce((s, t) => s + estimateSeconds(t, rate), 0) + (pauseMs * texts.length) / 1000 });
      if (choice.mode === 'none') {
        await sleep(texts.reduce((s, t) => s + estimateSeconds(t, rate), 0) * 1000);
        return my === token;
      }
      await sleep(60); // Chrome drops speak() calls made right after cancel()
      for (let i = 0; i < texts.length; i++) {
        if (my !== token) return false;
        await speakOne(texts[i], choice.voice, rate);
        if (pauseMs && i < texts.length - 1) await sleep(pauseMs);
      }
      return my === token;
    },
    cancel() {
      token++;
      synth?.cancel();
    },
  };
}
