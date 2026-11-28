import { EXAMPLES, HELP_GROUPS } from '../lib/messages.js';
import { textLang } from '../lib/view.js';
import {
  CheckIcon,
  ChevronRightIcon,
  DownloadIcon,
  GearIcon,
  HandIcon,
  ICONS,
  MicIcon,
  PlayIcon,
  ShieldIcon,
  SparkIcon,
  SpeakerIcon,
  UndoIcon,
  WifiOffIcon,
} from './Icons.jsx';

const STEPS = [
  { key: 'step1', Icon: MicIcon },
  { key: 'step2', Icon: SpeakerIcon },
  { key: 'step3', Icon: CheckIcon },
];

const FAQ = [
  { q: 'faq1q', a: 'faq1a', Icon: ShieldIcon },
  { q: 'faq2q', a: 'faq2a', Icon: UndoIcon },
  { q: 'faq3q', a: 'faq3a', Icon: HandIcon },
  { q: 'faq4q', a: 'faq4a', Icon: WifiOffIcon },
];

export default function HelpScreen({ S, lang, script, speakingKey, canInstall, onHear, onTry, onReplayTour, onInstall, onSettings }) {
  const examples = EXAMPLES[lang] ?? EXAMPLES.hi;
  return (
    <div className="help" lang={textLang(lang, script)}>
      <section className="card steps">
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.key} style={{ '--i': i }}>
              <span className="step-ic">
                <s.Icon size={26} />
              </span>
              <span className="step-num" lang="en">
                {i + 1}
              </span>
              <p>{S[s.key]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="say">
        <div className="section-head">
          <h2>
            <SparkIcon size={20} />
            {S.whatToSay}
          </h2>
        </div>
        <div className="say-grid">
          {HELP_GROUPS.map((g) => {
            const Icon = ICONS[g.icon];
            return (
              <article key={g.key} className={`card say-card say-card--${g.icon}`}>
                <h3>
                  <span className="say-ic">
                    <Icon size={20} />
                  </span>
                  {S[g.key]}
                </h3>
                <ul>
                  {g.pick.map((idx) => {
                    const ex = examples[idx];
                    const id = `ex${idx}`;
                    return (
                      <li key={idx}>
                        <div className="try-text">
                          <span>“{script === 'roman' ? ex.roman : ex.native}”</span>
                          {script !== 'roman' && <small lang="en">{ex.roman}</small>}
                        </div>
                        <div className="try-btns">
                          <button type="button" className={`icon-pill${speakingKey === id ? ' is-speaking' : ''}`} onClick={() => onHear(ex, id)} aria-label={S.hear} title={S.hear}>
                            <SpeakerIcon size={17} />
                          </button>
                          <button type="button" className="icon-pill icon-pill--go" onClick={() => onTry(ex)} title={S.tryIt}>
                            <PlayIcon size={15} />
                            <span>{S.tryIt}</span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section className="faq">
        <div className="section-head">
          <h2>{S.faqTitle}</h2>
        </div>
        <div className="card faq-list">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>
                <span className="faq-ic">
                  <f.Icon size={20} />
                </span>
                <span>{S[f.q]}</span>
                <ChevronRightIcon size={18} />
              </summary>
              <p>{S[f.a]}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="help-links">
        <button type="button" className="btn btn--ghost" onClick={onReplayTour}>
          <PlayIcon size={18} />
          {S.replayTour}
        </button>
        {canInstall && (
          <button type="button" className="btn btn--ghost" onClick={onInstall}>
            <DownloadIcon size={18} />
            {S.installApp}
          </button>
        )}
        <button type="button" className="btn btn--ghost" onClick={onSettings}>
          <GearIcon size={18} />
          {S.settings}
        </button>
      </section>
    </div>
  );
}
