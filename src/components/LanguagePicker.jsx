import { useState } from 'react';
import { CHOOSE_LANGUAGE, LANG_META, LANG_ORDER, labels } from '../lib/messages.js';
import { langAttr } from '../lib/view.js';
import { CheckIcon, ChevronRightIcon, CloseIcon, SpeakerIcon, TallyMark } from './Icons.jsx';

// First screen: four big buttons. Each one says its name out loud when
// tapped, so the worker can pick by ear.
export default function LanguagePicker({ current, speakingLang, onSpeak, onChoose, onBack }) {
  const [picked, setPicked] = useState(current);

  const tap = (lang) => {
    setPicked(lang);
    onSpeak(lang);
  };

  return (
    <section className="picker">
      {onBack && (
        <button type="button" className="picker-back icon-btn" onClick={onBack} aria-label="Close">
          <CloseIcon size={22} />
        </button>
      )}
      <div className="picker-brand">
        <div className="picker-logo">
          <TallyMark size={68} color="#FFFFFF" animate />
        </div>
        <h1 className="picker-title">Mera Hisaab</h1>
        <div className="picker-ask">
          {CHOOSE_LANGUAGE.map((c) => (
            <span key={c.lang} lang={langAttr(c.lang)}>
              {c.text}
            </span>
          ))}
        </div>
      </div>

      <div className="picker-list" role="radiogroup" aria-label="Language">
        {LANG_ORDER.map((lang, i) => {
          const m = LANG_META[lang];
          const on = picked === lang;
          return (
            <button
              key={lang}
              type="button"
              role="radio"
              aria-checked={on}
              className={`lang-btn${on ? ' is-on' : ''}${speakingLang === lang ? ' is-speaking' : ''}`}
              style={{ '--i': i }}
              onClick={() => tap(lang)}
            >
              <span className="lang-glyph" lang={langAttr(lang)}>
                {m.glyph}
              </span>
              <span className="lang-names">
                <span className="lang-native" lang={langAttr(lang)}>
                  {m.native}
                </span>
                <span className="lang-roman" lang={m.sub ? 'hi' : 'en'}>{m.sub ?? m.roman}</span>
              </span>
              <span className="lang-speaker">
                <SpeakerIcon size={22} />
              </span>
              <span className="lang-check" aria-hidden="true">
                <CheckIcon size={16} />
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={`picker-start${picked ? ' is-ready' : ''}`}
        disabled={!picked}
        onClick={() => onChoose(picked)}
        lang={langAttr(picked)}
      >
        <span>{picked ? labels(picked, 'native').start : ''}</span>
        <ChevronRightIcon size={26} />
      </button>
    </section>
  );
}
