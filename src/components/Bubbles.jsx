import { useMemo } from 'react';
import { formatMoney, labels, render } from '../lib/messages.js';
import { estimateSeconds } from '../lib/speech.js';
import { clockTime, mmss, waveform } from '../lib/ui.js';
import { textLang } from '../lib/view.js';
import { strings } from '../lib/strings.js';

const STAMPED = { savedWork: 'stampSaved', savedAdvance: 'stampSaved', savedPayment: 'stampSaved', updated: 'stampSaved', savedSettle: 'stampSettled' };
import {
  AdvanceIcon,
  BrickIcon,
  CardIcon,
  CheckIcon,
  CloseIcon,
  ICONS,
  InfoIcon,
  KeyboardIcon,
  MicIcon,
  PauseIcon,
  PlayIcon,
  RupeeIcon,
  TapIcon,
  WalletIcon,
} from './Icons.jsx';


function Bars({ seed }) {
  const bars = useMemo(() => waveform(seed), [seed]);
  return bars.map((h, i) => <i key={i} style={{ '--h': h.toFixed(2), '--d': `${(i % 6) * 0.08}s` }} />);
}

function Ticks() {
  return (
    <svg className="ticks" width="17" height="11" viewBox="0 0 17 11" aria-label="Delivered">
      <path d="M1 6l3 3 6-7.5M7 8.2l.8.8 6-7.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// An app reply looks like a voice note: it plays on its own, with one short
// line of text and an icon under it.
function VoiceNote({ seed, playing, seconds, onPlay }) {
  return (
    <div className={`vn${playing ? ' is-playing' : ''}`} style={{ '--dur': `${seconds.toFixed(2)}s` }}>
      <button type="button" className="vn-btn" onClick={onPlay} aria-label={playing ? 'Stop' : 'Play'}>
        {playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
      </button>
      <div className="vn-wave" aria-hidden="true">
        <div className="vn-bars">
          <Bars seed={seed} />
        </div>
        <div className="vn-bars vn-bars--played">
          <Bars seed={seed} />
        </div>
      </div>
      <span className="vn-time">{mmss(seconds)}</span>
    </div>
  );
}

function BalanceTable({ params, L }) {
  const days = Number.isInteger(params.days) ? params.days : `${Math.floor(params.days) || ''}½`;
  return (
    <div className="bal">
      <div className="bal-row">
        <span className="bal-ic bal-ic--work">
          <BrickIcon size={18} />
        </span>
        <span>{L.days}</span>
        <b lang="en">{days}</b>
      </div>
      <div className="bal-row">
        <span className="bal-ic bal-ic--earn">
          <RupeeIcon size={18} />
        </span>
        <span>{L.earned}</span>
        <b lang="en">₹{formatMoney(params.earned)}</b>
      </div>
      <div className="bal-row">
        <span className="bal-ic bal-ic--adv">
          <AdvanceIcon size={18} />
        </span>
        <span>{L.advance}</span>
        <b lang="en">−₹{formatMoney(params.advance)}</b>
      </div>
      <div className="bal-row">
        <span className="bal-ic bal-ic--paid">
          <WalletIcon size={18} />
        </span>
        <span>{L.paid}</span>
        <b lang="en">−₹{formatMoney(params.paid)}</b>
      </div>
      <div className={`bal-total${params.balance < 0 ? ' is-negative' : ''}`}>
        <span>{params.balance < 0 ? L.overpaid : L.balance}</span>
        <b lang="en">₹{formatMoney(Math.abs(params.balance))}</b>
      </div>
    </div>
  );
}

export function AppBubble({ msg, script, playing, onPlay, choicesActive, onChoice, tail }) {
  const L = labels(msg.lang, script);
  const text = render(msg.lang, script, msg.key, msg.params, { today: msg.today });
  const spoken = render(msg.lang, 'native', msg.key, msg.params, { today: msg.today, speech: true });
  const spokenText = Array.isArray(spoken) ? spoken.join(' ') : spoken;
  const seconds = estimateSeconds(spokenText, msg.slow ? 0.8 : 0.95) + (msg.slow ? 2.4 : 0);
  const Icon = ICONS[msg.icon] ?? InfoIcon;
  const isBalance = msg.key === 'balance';

  return (
    <div className={`msg msg--in tone-${msg.tone ?? 'info'}${tail ? ' has-tail' : ''}`} lang={textLang(msg.lang, script)}>
      <div className="bubble">
        <VoiceNote seed={msg.id} playing={playing} seconds={seconds} onPlay={onPlay} />
        {isBalance ? (
          <BalanceTable params={msg.params} L={L} />
        ) : (
          <p className="msg-line">
            <span className={`msg-icon icon-${msg.icon ?? 'info'}`}>
              <Icon size={20} />
            </span>
            <span className="msg-text">{text}</span>
          </p>
        )}
        {msg.choices?.length ? (
          <div className="choices">
            {msg.choices.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`choice choice--${c.kind}`}
                disabled={!choicesActive}
                onClick={() => onChoice(c)}
              >
                {c.kind === 'yes' && <CheckIcon size={18} />}
                {c.kind === 'no' && <CloseIcon size={18} />}
                <span lang={c.kind === 'amount' ? 'en' : undefined}>
                  {c.kind === 'yes' ? L.yes : c.kind === 'no' ? L.no : `₹${formatMoney(c.value)}`}
                </span>
              </button>
            ))}
          </div>
        ) : null}
        {STAMPED[msg.key] && (
          <span
            className={`stamp${msg.key === 'savedSettle' ? ' stamp--settled' : ''}${Date.now() - (msg.at ?? 0) < 4000 ? ' is-fresh' : ''}`}
            lang={textLang(msg.lang, script)}
            aria-hidden="true"
          >
            {strings(msg.lang, script)[STAMPED[msg.key]]}
          </span>
        )}
        <span className="meta">{clockTime(msg.at)}</span>
      </div>
    </div>
  );
}

export function SummaryBubble({ msg, script, url, onOpen, tail }) {
  const L = labels(msg.lang, script);
  return (
    <div className={`msg msg--in tone-info${tail ? ' has-tail' : ''}`} lang={textLang(msg.lang, script)}>
      <div className="bubble bubble--card">
        <button type="button" className="card-thumb" onClick={onOpen} aria-label={L.openCard}>
          {url ? <img src={url} alt="" /> : <span className="card-thumb-empty"><CardIcon size={40} /></span>}
        </button>
        <button type="button" className="card-open" onClick={onOpen}>
          <CardIcon size={18} />
          <span>{L.openCard}</span>
        </button>
        <span className="meta">{clockTime(msg.at)}</span>
      </div>
    </div>
  );
}

export function UserBubble({ msg, tail }) {
  const Kind = msg.kind === 'typed' ? KeyboardIcon : TapIcon;
  return (
    <div className={`msg msg--out${tail ? ' has-tail' : ''}`}>
      <div className="bubble">
        {msg.kind === 'voice' ? (
          <div className="vn vn--me">
            <span className="vn-me">
              <MicIcon size={18} />
            </span>
            <div className="vn-wave" aria-hidden="true">
              <div className="vn-bars">
                <Bars seed={msg.id} />
              </div>
            </div>
            <span className="vn-time">{mmss(msg.seconds || 2)}</span>
          </div>
        ) : (
          <span className="tap-tag" aria-hidden="true">
            <Kind size={16} />
          </span>
        )}
        <p className={`transcript${msg.kind === 'voice' ? ' transcript--heard' : ''}`}>{msg.text}</p>
        <span className="meta">
          {clockTime(msg.at)} <Ticks />
        </span>
      </div>
    </div>
  );
}

export function TypingBubble() {
  return (
    <div className="msg msg--in has-tail" aria-label="Typing">
      <div className="bubble bubble--typing">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
