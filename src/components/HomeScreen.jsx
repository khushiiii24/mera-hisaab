import { EXAMPLES, formatMoney } from '../lib/messages.js';
import { fill } from '../lib/strings.js';
import { fromIso, weekday } from '../lib/dates.js';
import { useAnimatedNumber, useBump } from '../lib/ui.js';
import { cap, showDays, textLang } from '../lib/view.js';
import EntryRow from './EntryRow.jsx';
import {
  AdvanceIcon,
  BrickIcon,
  CardIcon,
  CheckIcon,
  PlayIcon,
  PlusIcon,
  RupeeIcon,
  SparkIcon,
  SpeakerIcon,
  WalletIcon,
} from './Icons.jsx';

const ACTIONS = [
  { id: 'work', Icon: BrickIcon, title: 'actWork', sub: 'actWorkSub', tone: 'work' },
  { id: 'advance', Icon: AdvanceIcon, title: 'actAdvance', sub: 'actAdvanceSub', tone: 'advance' },
  { id: 'payment', Icon: WalletIcon, title: 'actPayment', sub: 'actPaymentSub', tone: 'payment' },
  { id: 'share', Icon: CardIcon, title: 'actShare', sub: 'actShareSub', tone: 'share' },
];

const TRY = [0, 2, 4];

function Money({ value }) {
  const shown = useAnimatedNumber(value);
  return <>₹{formatMoney(Math.abs(shown))}</>;
}

export default function HomeScreen({
  S,
  L,
  W,
  lang,
  script,
  stats,
  days,
  entries,
  todayIso,
  speakingBalance,
  speakingExample,
  onHearBalance,
  onAction,
  onDay,
  onSeeAll,
  onEdit,
  onHearExample,
  onTryExample,
}) {
  const balance = stats.all.balance;
  const bump = useBump(balance);
  const recent = [...entries].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  const today = days[days.length - 1];
  const examples = EXAMPLES[lang] ?? EXAMPLES.hi;
  const tl = textLang(lang, script);

  return (
    <div className="home" lang={tl}>
      <div className="home-col home-col--main">
      <section className={`hero${balance < 0 ? ' is-negative' : ''}${bump ? ' bump' : ''}`}>
        <div className="hero-top">
          <span className="hero-label">{balance < 0 ? S.overpaidTitle : S.balanceTitle}</span>
          <button type="button" className={`hear-btn${speakingBalance ? ' is-speaking' : ''}`} onClick={onHearBalance}>
            <SpeakerIcon size={18} />
            <span>{S.hear}</span>
          </button>
        </div>
        {/* The balance written as a ledger sum: earnings, minus what was taken, a line, the total. */}
        <dl className="sum" lang={tl}>
          <div className="sum-line sum-line--earn">
            <dt>
              <RupeeIcon size={17} />
              {L.earned}
            </dt>
            <dd className="hand" lang="en">{formatMoney(stats.all.earned)}</dd>
          </div>
          <div className="sum-line sum-line--minus">
            <dt>
              <span className="sum-op">−</span>
              <AdvanceIcon size={17} />
              {L.advance}
            </dt>
            <dd className="hand" lang="en">{formatMoney(stats.all.advance)}</dd>
          </div>
          <div className="sum-line sum-line--minus">
            <dt>
              <span className="sum-op">−</span>
              <WalletIcon size={17} />
              {L.paid}
            </dt>
            <dd className="hand" lang="en">{formatMoney(stats.all.paid)}</dd>
          </div>
          <div className="sum-total">
            <dt>{L.balance}</dt>
            <dd className="hero-amount hand" lang="en">
              <Money value={balance} />
            </dd>
          </div>
        </dl>
        <p className="hero-how">{S.balanceHow}</p>
      </section>

      <section className="card week">
        <div className="card-head">
          <h2>{S.weekTitle}</h2>
          <span className="pill pill--brick">{fill(S.daysN, showDays(stats.week.days))}</span>
          <span className="pill pill--money" lang="en">
            ₹{formatMoney(stats.week.earned)}
          </span>
        </div>
        <div className="week-strip">
          {days.map((d) => (
            <button
              key={d.date}
              type="button"
              className={`day day--${d.status}${d.isToday ? ' is-today' : ''}`}
              onClick={() => onDay(d)}
              aria-label={`${S.weekdayShort[weekday(d.date)]} ${fromIso(d.date).getDate()}: ${d.status === 'full' ? W.full : d.status === 'half' ? W.half : S.legendNone}`}
            >
              <span className="day-name">{d.isToday ? W.today : S.weekdayShort[weekday(d.date)]}</span>
              <span className="day-num" lang="en">
                {fromIso(d.date).getDate()}
              </span>
              <span className="day-mark hand" lang="en" aria-hidden="true">
                {d.status === 'full' ? '✓' : d.status === 'half' ? '½' : d.isToday ? <PlusIcon size={16} /> : '–'}
              </span>
            </button>
          ))}
        </div>
        <div className="legend">
          <span>
            <i className="lg lg--full hand" lang="en">✓</i>
            {cap(W.full)}
          </span>
          <span>
            <i className="lg lg--half hand" lang="en">½</i>
            {cap(W.half)}
          </span>
          <span>
            <i className="lg lg--none hand" lang="en">–</i>
            {S.legendNone}
          </span>
        </div>
        {today.status === 'none' ? (
          <div className="nudge">
            <BrickIcon size={20} />
            <span>{S.todayMissing}</span>
            <button type="button" className="btn btn--small btn--primary" onClick={() => onAction('work')}>
              <PlusIcon size={18} />
              {S.addToday}
            </button>
          </div>
        ) : (
          <div className="nudge nudge--done">
            <CheckIcon size={20} />
            <span>{S.todayDone}</span>
          </div>
        )}
      </section>
      <section className="card recent">
        <div className="card-head">
          <h2>{S.recentTitle}</h2>
          <button type="button" className="link-btn" onClick={onSeeAll}>
            {S.seeAll}
          </button>
        </div>
        {recent.length ? (
          <ul className="entry-list">
            {recent.map((e) => (
              <EntryRow key={e.id} entry={e} lang={lang} script={script} todayIso={todayIso} onClick={onEdit} />
            ))}
          </ul>
        ) : (
          <p className="empty-note">{S.emptyRecent}</p>
        )}
      </section>
      </div>

      <div className="home-col home-col--side">
      <section className="actions-wrap">
        <div className="section-head">
          <h2>{S.actionsTitle}</h2>
          <p>{S.actionsHint}</p>
        </div>
        <div className="actions">
          {ACTIONS.map((a, i) => (
            <button key={a.id} type="button" className={`action action--${a.tone}`} style={{ '--i': i }} onClick={() => onAction(a.id)}>
              <span className="action-ic">
                <a.Icon size={30} />
              </span>
              <span className="action-text">
                <b>{S[a.title]}</b>
                <small>{S[a.sub]}</small>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="card try">
        <div className="card-head">
          <h2>
            <SparkIcon size={20} />
            {S.tryTitle}
          </h2>
        </div>
        <ul className="try-list">
          {TRY.map((idx) => {
            const ex = examples[idx];
            return (
              <li key={idx}>
                <div className="try-text">
                  <span>“{script === 'roman' ? ex.roman : ex.native}”</span>
                  {script !== 'roman' && <small lang="en">{ex.roman}</small>}
                </div>
                <div className="try-btns">
                  <button type="button" className={`icon-pill${speakingExample === idx ? ' is-speaking' : ''}`} onClick={() => onHearExample(ex, idx)} aria-label={S.hear} title={S.hear}>
                    <SpeakerIcon size={17} />
                  </button>
                  <button type="button" className="icon-pill icon-pill--go" onClick={() => onTryExample(ex)} title={S.tryIt}>
                    <PlayIcon size={15} />
                    <span>{S.tryIt}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      </div>
    </div>
  );
}
