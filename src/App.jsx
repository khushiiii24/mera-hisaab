import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createStore, computeStats, recentSites, usualRate, weekDays } from './lib/ledger.js';
import { createEngine } from './lib/engine.js';
import { createRecognizer, createSpeaker, recognitionSupported } from './lib/speech.js';
import { LANG_META, LANG_ORDER, effectiveScript, formatMoney, labels as getLabels, renderBoth, words as getWords } from './lib/messages.js';
import { strings } from './lib/strings.js';
import { drawSummaryCard, downloadBlob, shareCard, summaryText } from './lib/summaryCard.js';
import { isoDate } from './lib/dates.js';
import { devaToOdia, displayRoman, hasDeva, hasOdia, odiaToDeva } from './lib/translit.js';
import { textLang } from './lib/view.js';
import { switchThemeFrom, uid, usePersistentState, useResolvedTheme } from './lib/ui.js';
import LanguagePicker from './components/LanguagePicker.jsx';
import Onboarding from './components/Onboarding.jsx';
import { Sidebar, TabBar, TopBar } from './components/Shell.jsx';
import HomeScreen from './components/HomeScreen.jsx';
import ChatScreen from './components/ChatScreen.jsx';
import HistoryScreen from './components/HistoryScreen.jsx';
import HelpScreen from './components/HelpScreen.jsx';
import VoiceOverlay from './components/VoiceOverlay.jsx';
import ReplyPanel from './components/ReplyPanel.jsx';
import EntrySheet from './components/EntrySheet.jsx';
import SummarySheet from './components/SummarySheet.jsx';
import Settings from './components/Settings.jsx';

// One of each for the whole app.
const store = createStore();
const wageRef = { current: 700 };
const engine = createEngine({ store, getRate: (entries) => wageRef.current || usualRate(entries) });
const speaker = createSpeaker();
const recognizer = createRecognizer();

const DEFAULT_PROFILE = {
  lang: null,
  name: 'Ramesh',
  script: 'native',
  theme: 'system',
  voiceRate: 0.95,
  wage: 700,
  typeBox: false,
  onboarded: false,
  textSize: 'normal',
};
const MAX_MESSAGES = 80;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function micPermission() {
  try {
    const status = await navigator.permissions?.query({ name: 'microphone' });
    if (status?.state === 'granted') return 'granted';
    if (status?.state === 'denied') return 'denied';
  } catch {
    return 'granted'; // no permissions API: let the recogniser ask
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return 'granted';
  } catch {
    return 'denied';
  }
}

// "Mera naam Ramesh hai" -> "Ramesh"
function cleanName(text) {
  return text
    .replace(/\b(i['’]m|it['’]s)\b/gi, ' ')
    .replace(/\b(mera|meraa|hamar|hamaar|mor|mo|naam|nam|hai|ha|he|hoon|hun|ate|achhi|my|name|is|i|am|im|its|this|called)\b/gi, ' ')
    .replace(/(मेरा|मेरो|हमार|हमरा|नाम|है|हऽ|ह|ମୋ|ମୋର|ନାମ|ଅଟେ)/g, ' ')
    .replace(/[।.,!?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 28);
}

const isTypingTarget = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);

export default function App() {
  const [profile, setProfile] = usePersistentState('mh.profile.v2', DEFAULT_PROFILE);
  const theme = useResolvedTheme(profile.theme);
  const [screen, setScreen] = useState(profile.lang ? (profile.onboarded ? 'main' : 'tour') : 'lang');
  const [tab, setTab] = useState('home');
  const [entries, setEntries] = useState(() => {
    store.ensureSeeded(isoDate());
    return store.all();
  });
  const [messages, setMessages] = usePersistentState('mh.chat.v2', []);
  const [voice, setVoice] = useState(null);
  const [panel, setPanel] = useState({ open: false, userText: null, ids: [] });
  const [sheet, setSheet] = useState({ open: false, mode: 'choose', key: 'init' });
  const [summary, setSummary] = useState({ open: false, url: null, blob: null });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [playing, setPlaying] = useState(null);
  const [speakingKey, setSpeakingKey] = useState(null);
  const [toast, setToast] = useState(null);
  const [recogOverride, setRecogOverride] = useState(null);
  const [lastJson, setLastJson] = useState(null);
  const [cardUrls, setCardUrls] = useState({});
  const [micState, setMicState] = useState('unknown');
  const [nameListening, setNameListening] = useState(false);
  const [installEvent, setInstallEvent] = useState(null);
  const [voiceTick, setVoiceTick] = useState(0);

  const tabRef = useRef(tab);
  const panelTimer = useRef(0);
  const toastTimer = useRef(0);
  const micChecked = useRef(false);
  const formFlow = useRef(false);
  const chatRef = useRef(null);
  const handlers = useRef({});
  tabRef.current = tab;
  // The chat tab shows every reply inline, so the floating panel steps aside there.
  useEffect(() => {
    if (tab === 'chat') {
      clearTimeout(panelTimer.current);
      setPanel((p) => (p.open ? { ...p, open: false } : p));
    }
  }, [tab]);
  wageRef.current = profile.wage;

  const lang = profile.lang ?? 'hi';
  const script = effectiveScript(lang, profile.script);
  const S = strings(lang, script);
  const L = getLabels(lang, script);
  const W = getWords(lang, script);
  const today = isoDate();
  const stats = useMemo(() => computeStats(entries, today), [entries, today]);
  const days = useMemo(() => weekDays(entries, today), [entries, today]);
  const sites = useMemo(() => recentSites(entries), [entries]);
  // A spoken name may arrive in another script; show it in the screen's own one.
  const nativeName = hasDeva(profile.name) || hasOdia(profile.name);
  const displayName =
    script === 'roman'
      ? nativeName ? displayRoman(profile.name) : profile.name
      : lang === 'or' && hasDeva(profile.name) ? devaToOdia(profile.name) : lang !== 'or' && hasOdia(profile.name) ? odiaToDeva(profile.name) : profile.name;

  useEffect(() => store.subscribe(setEntries), []);
  useEffect(() => speaker.onVoicesChanged(() => setVoiceTick((t) => t + 1)), []);
  useEffect(() => {
    document.documentElement.lang = textLang(lang, script);
    document.documentElement.dataset.text = profile.textSize;
  }, [lang, script, profile.textSize]);
  useEffect(() => {
    if (messages.length > MAX_MESSAGES) setMessages((m) => m.slice(-MAX_MESSAGES));
  }, [messages.length, setMessages]);
  useEffect(() => {
    const el = chatRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages.length, typing, tab]);
  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallEvent(e);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  const showToast = useCallback((text, ms = 3200) => {
    clearTimeout(toastTimer.current);
    setToast(text);
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);

  const say = useCallback(
    (parts, key, forLang = lang) => {
      setSpeakingKey(key);
      return speaker.say(parts, { lang: forLang, rate: profile.voiceRate }).then((done) => {
        setSpeakingKey((k) => (k === key ? null : k));
        return done;
      });
    },
    [lang, profile.voiceRate],
  );

  const speakMessage = useCallback(
    async (msg) => {
      setPlaying(msg.id);
      const parts = renderBoth(msg.lang, msg.key, msg.params, { speech: true, today: msg.today });
      const done = await speaker.say(parts, {
        lang: msg.lang,
        rate: msg.slow ? profile.voiceRate * 0.85 : profile.voiceRate,
        pauseMs: msg.slow ? 700 : 0,
      });
      setPlaying((p) => (p === msg.id ? null : p));
      return done;
    },
    [profile.voiceRate],
  );

  const openSheet = useCallback((mode, extra = {}) => setSheet({ open: true, mode, key: uid(), ...extra }), []);
  const closeSheet = useCallback(() => setSheet((s) => ({ ...s, open: false })), []);

  const openSummary = useCallback(
    async (msgId, forLang = lang) => {
      setSummary({ open: true, url: null, blob: null });
      const card = await drawSummaryCard({ entries: store.all(), todayIso: isoDate(), name: displayName, lang: forLang, script });
      if (msgId) setCardUrls((m) => ({ ...m, [msgId]: card.url }));
      setSummary({ open: true, url: card.url, blob: card.blob });
    },
    [lang, displayName, script],
  );

  // Show the app's replies and speak them. Off the chat tab, they appear in a
  // panel over the current screen.
  const deliver = useCallback(
    async (out, opts = {}) => {
      const forLang = opts.forLang ?? lang;
      if (!out.replies.length && !out.summary) {
        setVoice(null);
        return;
      }
      clearTimeout(panelTimer.current);
      if (tabRef.current === 'chat') setTyping(true);
      await sleep(360 + Math.random() * 200);
      setTyping(false);
      const now = Date.now();
      const day = isoDate();
      const replies = out.replies.map((r, i) => ({
        id: uid(),
        from: 'app',
        key: r.key,
        params: r.params,
        icon: r.icon,
        tone: r.tone,
        choices: r.choices,
        slow: r.slow,
        lang: forLang,
        today: day,
        at: now + i,
      }));
      const summaryMsg = out.summary ? { id: uid(), from: 'app', kind: 'summary', lang: forLang, today: day, at: now + replies.length } : null;
      setMessages((m) => [...m, ...replies, ...(summaryMsg ? [summaryMsg] : [])]);
      setVoice(null);
      if (tabRef.current !== 'chat' && replies.length) setPanel({ open: true, userText: opts.userText ?? null, ids: replies.map((r) => r.id) });

      const asking = replies.some((r) => r.key === 'askAmount' || r.key === 'askAmountAgain');
      if (out.fallback === 'show') openSheet('choose');
      else if (out.fallback === 'pad' || (asking && formFlow.current)) openSheet('answer');
      else if (out.fallback === 'hide') closeSheet();
      if (out.saved || out.fallback === 'hide') formFlow.current = false;
      if (out.help && tabRef.current !== 'chat') setTab('help');
      if (summaryMsg) openSummary(summaryMsg.id, forLang);

      let finished = true;
      for (const msg of replies) {
        if (!(await speakMessage(msg))) {
          finished = false;
          break;
        }
      }
      const last = replies[replies.length - 1];
      if (finished && last && !last.choices?.length && !out.summary && !out.fallback) {
        panelTimer.current = setTimeout(() => setPanel((p) => ({ ...p, open: false })), 2600);
      }
    },
    [closeSheet, lang, openSheet, openSummary, setMessages, speakMessage],
  );

  const addUserMessage = useCallback((kind, text, extra = {}) => setMessages((m) => [...m, { id: uid(), from: 'me', kind, text, at: Date.now(), ...extra }]), [setMessages]);

  const submitText = useCallback(
    (text, { asrConfidence = null, kind = 'voice', seconds = 2 } = {}) => {
      const clean = text.trim();
      if (!clean) return;
      speaker.cancel();
      if (kind === 'voice') formFlow.current = false;
      addUserMessage(kind, clean, { seconds });
      const out = engine.handleText({ text: clean, asrConfidence });
      setLastJson(out.parsed?.json ?? null);
      deliver(out, { userText: clean });
    },
    [addUserMessage, deliver],
  );

  const doAction = useCallback(
    (action, label) => {
      speaker.cancel();
      if (label) addUserMessage('tap', label);
      deliver(engine.handleAction(action), { userText: label });
    },
    [addUserMessage, deliver],
  );

  const reply = useCallback((key, extra = {}) => deliver({ replies: [{ key, params: {}, icon: 'info', tone: 'error', ...extra }] }), [deliver]);

  // --- Tap to speak -------------------------------------------------------------

  const listenStart = useRef(0);

  const onRecEnd = useCallback(
    ({ text, confidence, error }) => {
      if (error === 'not-allowed' || error === 'service-not-allowed') {
        setVoice(null);
        setMicState('denied');
        reply('micDenied');
        return;
      }
      if (error === 'language-not-supported' && lang === 'or' && !recogOverride) {
        // Chrome has no Odia recognition here: listen with Hindi instead.
        setRecogOverride('hi-IN');
        showToast(S.odiaFallback, 4200);
        recognizer.start({ lang: 'hi-IN', onInterim: (t) => setVoice((v) => (v ? { ...v, interim: t } : v)), onEnd: (r) => handlers.current.onRecEnd(r) });
        return;
      }
      if (error === 'network') {
        setVoice(null);
        openSheet('choose');
        reply('network');
        return;
      }
      if (!text) {
        setVoice(null);
        showToast(S.heardNothing);
        return;
      }
      setVoice({ state: 'thinking', interim: text });
      submitText(text, { asrConfidence: confidence, kind: 'voice', seconds: Math.max(1, (Date.now() - listenStart.current) / 1000 - 1.4) });
    },
    [S.heardNothing, S.odiaFallback, lang, openSheet, recogOverride, reply, showToast, submitText],
  );
  handlers.current.onRecEnd = onRecEnd;

  const startListening = useCallback(async () => {
    speaker.cancel();
    setPlaying(null);
    clearTimeout(panelTimer.current);
    if (!recognizer) {
      openSheet('choose');
      reply('noSpeech');
      return;
    }
    if (!micChecked.current) {
      const st = await micPermission();
      setMicState(st);
      if (st === 'denied') {
        reply('micDenied');
        return;
      }
      micChecked.current = true;
    }
    setPanel((p) => ({ ...p, open: false }));
    setVoice({ state: 'listening', interim: '' });
    listenStart.current = Date.now();
    recognizer.start({
      lang: recogOverride ?? LANG_META[lang].recog,
      onInterim: (t) => setVoice((v) => (v && v.state === 'listening' ? { ...v, interim: t } : v)),
      onEnd: (r) => handlers.current.onRecEnd(r),
    });
  }, [lang, openSheet, recogOverride, reply]);

  const stopListening = useCallback(() => recognizer?.stop(), []);
  const cancelListening = useCallback(() => {
    recognizer?.abort();
    setVoice(null);
  }, []);

  const toggleMic = useCallback(() => {
    if (voice?.state === 'listening') stopListening();
    else if (!voice) startListening();
  }, [startListening, stopListening, voice]);
  handlers.current.toggleMic = toggleMic;
  handlers.current.cancelListening = cancelListening;

  // Space starts and stops listening on a laptop; Escape cancels or closes.
  useEffect(() => {
    const onKey = (e) => {
      if (screen !== 'main') return;
      if (e.code === 'Space' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !isTypingTarget(e.target) && e.target?.tagName !== 'BUTTON') {
        e.preventDefault();
        handlers.current.toggleMic();
      } else if (e.key === 'Escape') {
        document.activeElement?.blur?.();
        handlers.current.cancelListening();
        setSheet((s) => ({ ...s, open: false }));
        setSummary((s) => ({ ...s, open: false }));
        setPanel((p) => ({ ...p, open: false }));
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen]);

  // --- Language, guide ---------------------------------------------------------

  const chooseLanguage = (l) => {
    setProfile((p) => ({ ...p, lang: l }));
    setRecogOverride(null);
    speaker.cancel();
    setScreen(profile.onboarded ? 'main' : 'tour');
  };

  const finishTour = ({ name, rate }) => {
    speaker.cancel();
    setProfile((p) => ({ ...p, name, wage: rate, onboarded: true }));
    setScreen('main');
    setTab('home');
    setTimeout(() => deliver({ replies: [{ key: 'welcome', params: { name }, icon: 'info', tone: 'info' }] }, { forLang: lang }), 250);
  };

  const listenName = (setName) => {
    if (!recognizer || nameListening) return;
    speaker.cancel();
    setNameListening(true);
    recognizer.start({
      lang: lang === 'or' ? 'hi-IN' : LANG_META[lang].recog,
      silenceMs: 1200,
      onInterim: (t) => setName(cleanName(t)),
      onEnd: ({ text }) => {
        setNameListening(false);
        if (text) setName(cleanName(text));
      },
    });
  };

  // --- Taps --------------------------------------------------------------------

  const onChoice = (c) => {
    clearTimeout(panelTimer.current);
    if (c.kind === 'yes') doAction({ type: 'yes' }, L.yes);
    else if (c.kind === 'no') doAction({ type: 'no' }, L.no);
    else doAction({ type: 'amount', value: c.value }, `₹${formatMoney(c.value)}`);
  };

  const onHomeAction = (id) => {
    if (id === 'share') {
      addUserMessage('tap', S.actShare);
      deliver({ replies: [{ key: 'summaryReady', params: {}, icon: 'card', tone: 'info' }], summary: true }, { userText: S.actShare });
    } else {
      formFlow.current = true;
      openSheet(id);
    }
  };

  const balanceNow = () => computeStats(store.all(), isoDate()).all.balance;

  const onSave = (entry, label) => {
    closeSheet();
    doAction({ type: 'save', entry }, label);
  };
  const onUpdate = (id, patch, label) => {
    closeSheet();
    store.update(id, patch);
    engine.reset();
    addUserMessage('tap', label);
    deliver({ replies: [{ key: 'updated', params: { balance: balanceNow() }, icon: 'check', tone: 'saved' }] }, { userText: label });
  };
  const onDelete = (id) => {
    closeSheet();
    const removed = store.remove(id);
    engine.reset();
    deliver({ replies: [{ key: 'undone', params: { balance: balanceNow(), entry: removed }, icon: 'undo', tone: 'saved' }] });
  };

  const onPlay = (msg) => {
    clearTimeout(panelTimer.current);
    if (playing === msg.id) {
      speaker.cancel();
      setPlaying(null);
    } else speakMessage(msg);
  };

  const toggleTheme = (e) => switchThemeFrom(e, () => setProfile((p) => ({ ...p, theme: theme === 'dark' ? 'light' : 'dark' })));

  const exampleText = (ex) => (script === 'roman' ? ex.roman : ex.native);

  // Only the newest question's buttons are live.
  let activeChoiceId = null;
  if (engine.getState().mode !== 'idle') {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.from === 'me') break;
      if (m.choices?.length) {
        activeChoiceId = m.id;
        break;
      }
    }
  }

  const panelReplies = messages.filter((m) => panel.ids.includes(m.id));
  const balanceSpeaking = messages.some((m) => m.id === playing && m.key === 'balance');
  const voiceStatus = useMemo(
    () => ({ recognition: recognitionSupported(), voices: Object.fromEntries(LANG_ORDER.map((l) => [l, speaker.describe(l)])) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [voiceTick, settingsOpen],
  );

  if (screen === 'lang') {
    return (
      <div className="app app--intro">
        <LanguagePicker
          current={profile.lang}
          speakingLang={speakingKey?.startsWith('lang:') ? speakingKey.slice(5) : null}
          onSpeak={(l) => say([{ native: LANG_META[l].native, roman: LANG_META[l].roman }], `lang:${l}`, l)}
          onChoose={chooseLanguage}
          onBack={profile.onboarded ? () => setScreen('main') : null}
        />
      </div>
    );
  }

  if (screen === 'tour') {
    return (
      <div className="app app--intro">
        <Onboarding
          lang={lang}
          script={script}
          S={S}
          initialName={profile.name}
          initialRate={profile.wage}
          micState={micState}
          nameListening={nameListening}
          onSpeak={(parts) => say(parts, 'tour')}
          onRequestMic={async () => setMicState(await micPermission())}
          onListenName={listenName}
          onDone={finishTour}
        />
      </div>
    );
  }

  return (
    <div className="app">
      <div className={`shell tab-${tab}`}>
        <Sidebar
          S={S}
          tab={tab}
          onTab={setTab}
          name={displayName}
          lang={lang}
          theme={theme}
          listening={voice?.state === 'listening'}
          unread={0}
          onMic={toggleMic}
          onToggleTheme={toggleTheme}
          onSettings={() => setSettingsOpen(true)}
          onLanguage={() => setScreen('lang')}
        />
        <main className="main">
          <TopBar
            S={S}
            tab={tab}
            name={displayName}
            lang={lang}
            script={script}
            theme={theme}
            todayIso={today}
            onToggleTheme={toggleTheme}
            onSettings={() => setSettingsOpen(true)}
            onLanguage={() => setScreen('lang')}
          />
          <div className="screen" key={tab}>
            {tab === 'home' && (
              <HomeScreen
                S={S}
                L={L}
                W={W}
                lang={lang}
                script={script}
                stats={stats}
                days={days}
                entries={entries}
                todayIso={today}
                speakingBalance={balanceSpeaking}
                speakingExample={speakingKey?.startsWith('home:') ? Number(speakingKey.slice(5)) : null}
                onHearBalance={() => doAction({ type: 'balance' })}
                onAction={onHomeAction}
                onDay={(d) => (d.work.length ? openSheet('edit', { entry: d.work[0] }) : (formFlow.current = true, openSheet('work', { date: d.date })))}
                onSeeAll={() => setTab('history')}
                onEdit={(e) => openSheet('edit', { entry: e })}
                onHearExample={(ex, idx) => say([ex], `home:${idx}`)}
                onTryExample={(ex) => submitText(exampleText(ex), { kind: 'typed' })}
              />
            )}
            {tab === 'chat' && (
              <ChatScreen
                S={S}
                lang={lang}
                script={script}
                messages={messages}
                typing={typing}
                playing={playing}
                activeChoiceId={activeChoiceId}
                cardUrls={cardUrls}
                chatRef={chatRef}
                typeBox={profile.typeBox}
                onPlay={onPlay}
                onChoice={onChoice}
                onOpenCard={(m) => openSummary(m.id, m.lang)}
                onQuick={(ex) => (ex ? submitText(exampleText(ex), { kind: 'tap' }) : doAction({ type: 'help' }, S.tabHelp))}
                onType={(t) => submitText(t, { kind: 'typed' })}
              />
            )}
            {tab === 'history' && (
              <HistoryScreen
                S={S}
                L={L}
                W={W}
                rate={profile.wage}
                lang={lang}
                script={script}
                entries={entries}
                stats={stats}
                todayIso={today}
                onEdit={(e) => openSheet('edit', { entry: e })}
                onSettle={() => doAction({ type: 'settle' }, S.settle)}
                onShare={() => onHomeAction('share')}
              />
            )}
            {tab === 'help' && (
              <HelpScreen
                S={S}
                lang={lang}
                script={script}
                speakingKey={speakingKey}
                canInstall={Boolean(installEvent)}
                onHear={(ex, id) => say([ex], id)}
                onTry={(ex) => submitText(exampleText(ex), { kind: 'typed' })}
                onReplayTour={() => setScreen('tour')}
                onInstall={async () => {
                  await installEvent?.prompt();
                  setInstallEvent(null);
                }}
                onSettings={() => setSettingsOpen(true)}
              />
            )}
          </div>
        </main>
        <TabBar S={S} tab={tab} onTab={setTab} listening={voice?.state === 'listening'} unread={0} onMic={toggleMic} />

        <ReplyPanel
          panel={panel}
          replies={panelReplies}
          script={script}
          S={S}
          playing={playing}
          activeChoiceId={activeChoiceId}
          onPlay={onPlay}
          onChoice={onChoice}
          onSpeakAgain={startListening}
          onSeeChat={() => {
            setPanel((p) => ({ ...p, open: false }));
            setTab('chat');
          }}
          onClose={() => setPanel((p) => ({ ...p, open: false }))}
          onInteract={() => clearTimeout(panelTimer.current)}
        />
        <VoiceOverlay voice={voice} S={S} lang={lang} onStop={stopListening} onCancel={cancelListening} />
        <EntrySheet
          sheet={sheet}
          S={S}
          L={L}
          W={W}
          lang={lang}
          script={script}
          rate={profile.wage}
          sites={sites}
          todayIso={today}
          onClose={closeSheet}
          onChoose={(mode, dayType) => {
            formFlow.current = true;
            openSheet(mode, { dayType });
          }}
          onSave={onSave}
          onUpdate={onUpdate}
          onDelete={onDelete}
          onAnswer={(amount) => {
            closeSheet();
            doAction({ type: 'amount', value: amount }, `₹${formatMoney(amount)}`);
          }}
        />
        <SummarySheet
          sheet={summary}
          L={L}
          lang={lang}
          onShare={() => summary.blob && shareCard({ blob: summary.blob, text: summaryText({ entries: store.all(), todayIso: isoDate(), name: displayName, lang }) })}
          onDownload={() => summary.blob && downloadBlob(summary.blob, 'mera-hisaab.png')}
          onClose={() => setSummary((s) => ({ ...s, open: false }))}
        />
        <Settings
          open={settingsOpen}
          profile={{ ...profile, lang }}
          setProfile={setProfile}
          entries={entries}
          lastJson={lastJson}
          voiceStatus={voiceStatus}
          onClose={() => setSettingsOpen(false)}
          onType={(t) => {
            setSettingsOpen(false);
            submitText(t, { kind: 'typed' });
          }}
          onDelete={(id) => store.remove(id)}
          onResetDemo={() => {
            store.resetDemo(isoDate());
            engine.reset();
          }}
          onClearEntries={() => {
            store.clear();
            engine.reset();
          }}
          onClearChat={() => {
            setMessages([]);
            engine.reset();
          }}
          onReplayTour={() => {
            setSettingsOpen(false);
            setScreen('tour');
          }}
        />
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
