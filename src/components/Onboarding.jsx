import { useEffect, useState } from 'react';
import { both } from '../lib/strings.js';
import { EXAMPLES, formatMoney, labels, render } from '../lib/messages.js';
import { isoDate } from '../lib/dates.js';
import { textLang } from '../lib/view.js';
import {
  BrickIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  MicIcon,
  ShareIcon,
  SpeakerIcon,
  TallyMark,
} from './Icons.jsx';

const RATES = [500, 600, 700, 800, 900];

function ArtLedger() {
  return (
    <div className="art art--ledger" aria-hidden="true">
      <div className="art-paper">
        <TallyMark size={74} color="var(--brick)" strike="var(--ink)" />
        <div className="art-lines">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="art-coin">₹</div>
      <div className="art-bubble art-bubble--small">
        <span className="art-wave">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}

function ArtMic({ sample }) {
  return (
    <div className="art art--mic" aria-hidden="true">
      <span className="art-ring" />
      <span className="art-ring art-ring--2" />
      <span className="art-mic">
        <MicIcon size={54} />
      </span>
      <div className="art-bubble art-bubble--say">{sample}</div>
    </div>
  );
}

function ArtConfirm({ L, question }) {
  return (
    <div className="art art--confirm" aria-hidden="true">
      <div className="art-bubble art-bubble--q">
        <BrickIcon size={20} />
        <span>{question}</span>
      </div>
      <div className="art-choices">
        <span className="art-yes">
          <CheckIcon size={22} />
          {L.yes}
        </span>
        <span className="art-no">
          <CloseIcon size={22} />
          {L.no}
        </span>
      </div>
    </div>
  );
}

function ArtShare({ name }) {
  return (
    <div className="art art--share" aria-hidden="true">
      <div className="art-card">
        <div className="art-card-head">
          <TallyMark size={22} color="#fff" />
          <b>{name}</b>
        </div>
        <div className="art-card-bal">₹2,300</div>
        <div className="art-lines">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <span className="art-share">
        <ShareIcon size={26} />
      </span>
    </div>
  );
}

export default function Onboarding({ lang, script, S, initialName, initialRate, micState, nameListening, onSpeak, onRequestMic, onListenName, onDone }) {
  const L = labels(lang, script);
  const [i, setI] = useState(0);
  const [name, setName] = useState(initialName ?? '');
  const [rate, setRate] = useState(initialRate ?? 700);
  const today = isoDate();
  const example = (EXAMPLES[lang] ?? EXAMPLES.hi)[0];
  const slides = [
    { key: 1, art: <ArtLedger /> },
    { key: 2, art: <ArtMic sample={`“${script === 'roman' ? example.roman : example.native}”`} /> },
    { key: 3, art: <ArtConfirm L={L} question={render(lang, script, 'confirmWork', { date: today, site: { roman: 'Sharma ji', deva: 'शर्मा जी' }, dayType: 'full', amount: 700 }, { today })} /> },
    { key: 4, art: <ArtShare name={name || 'Ramesh'} /> },
  ];
  const setup = i === slides.length;
  const tl = textLang(lang, script);

  const speakSlide = (n) => onSpeak([both(lang, `ob${n}t`), both(lang, `ob${n}b`)]);

  useEffect(() => {
    if (!setup) speakSlide(slides[i].key);
    else onSpeak([both(lang, 'obNameTitle')]);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="tour" lang={tl}>
      <div className="tour-top">
        <div className="tour-dots" aria-hidden="true">
          {[...slides, { key: 'setup' }].map((s, k) => (
            <i key={s.key} className={k === i ? 'is-on' : k < i ? 'is-done' : ''} />
          ))}
        </div>
        {!setup && (
          <button type="button" className="tour-skip" onClick={() => setI(slides.length)}>
            {S.obSkip}
          </button>
        )}
      </div>

      {!setup ? (
        <div className="tour-slide" key={i}>
          {slides[i].art}
          <h1>{S[`ob${slides[i].key}t`]}</h1>
          <p>{S[`ob${slides[i].key}b`]}</p>
          <button type="button" className="hear-inline" onClick={() => speakSlide(slides[i].key)}>
            <SpeakerIcon size={18} />
            {S.hear}
          </button>
        </div>
      ) : (
        <div className="tour-slide tour-setup" key="setup">
          <label className="setup-field">
            <span>{S.obNameTitle}</span>
            <div className="setup-name">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ramesh" maxLength={28} />
              <button type="button" className={`icon-pill icon-pill--go${nameListening ? ' is-speaking' : ''}`} onClick={() => onListenName(setName)}>
                <MicIcon size={18} />
                <span>{S.sayName}</span>
              </button>
            </div>
            <small>{S.obNameHint}</small>
          </label>

          <div className="setup-field">
            <span>{S.obRateTitle}</span>
            <div className="chips">
              {RATES.map((r) => (
                <button key={r} type="button" className={`chip${rate === r ? ' is-on' : ''}`} onClick={() => setRate(r)} lang="en">
                  ₹{formatMoney(r)}
                </button>
              ))}
            </div>
          </div>

          <div className="setup-field">
            <button type="button" className={`mic-permission${micState === 'granted' ? ' is-ok' : ''}`} onClick={onRequestMic} disabled={micState === 'granted'}>
              <span className="mic-permission-ic">{micState === 'granted' ? <CheckIcon size={22} /> : <MicIcon size={22} />}</span>
              <span>
                <b>{micState === 'granted' ? S.obMicOk : S.obMic}</b>
                {micState !== 'granted' && <small>{S.obMicHint}</small>}
              </span>
            </button>
          </div>
        </div>
      )}

      <div className="tour-nav">
        {i > 0 ? (
          <button type="button" className="btn btn--ghost" onClick={() => setI(i - 1)}>
            <ChevronLeftIcon size={22} />
            {S.obBack}
          </button>
        ) : (
          <span />
        )}
        {!setup ? (
          <button type="button" className="btn btn--primary btn--grow" onClick={() => setI(i + 1)}>
            {S.obNext}
            <ChevronRightIcon size={22} />
          </button>
        ) : (
          <button type="button" className="btn btn--accent btn--grow" onClick={() => onDone({ name: name.trim() || 'Ramesh', rate })}>
            {L.start}
            <ChevronRightIcon size={22} />
          </button>
        )}
      </div>
    </section>
  );
}
