import { useMemo, useState } from 'react';
import { formatMoney, shortDate } from '../lib/messages.js';
import { dailyFlow, groupByWeek, siteSplit } from '../lib/ledger.js';
import { daysBetween } from '../lib/dates.js';
import { showDays, textLang } from '../lib/view.js';
import { fill } from '../lib/strings.js';
import EntryRow from './EntryRow.jsx';
import { EarningsChart, SiteSplit } from './Insights.jsx';
import { CheckIcon, ListIcon, PencilIcon, ShareIcon } from './Icons.jsx';

export default function HistoryScreen({ S, L, W, rate, lang, script, entries, stats, todayIso, onEdit, onSettle, onShare }) {
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? entries : entries.filter((e) => e.type === filter);
  const groups = groupByWeek(shown);
  const balance = stats.all.balance;
  // Show at least a week, and up to two weeks when there is that much history.
  const span = useMemo(() => {
    const first = entries.reduce((m, e) => (e.date < m ? e.date : m), todayIso);
    return Math.min(14, Math.max(7, daysBetween(first, todayIso) + 1));
  }, [entries, todayIso]);
  const flow = useMemo(() => dailyFlow(entries, todayIso, span), [entries, todayIso, span]);
  const split = useMemo(() => siteSplit(entries), [entries]);
  const filters = [
    ['all', S.filterAll],
    ['work', L.work],
    ['advance', L.advance],
    ['payment', L.paid],
  ];

  return (
    <div className="history" lang={textLang(lang, script)}>
      <section className="card hist-summary">
        <div className="hist-balance">
          <small>{balance < 0 ? S.overpaidTitle : S.balanceTitle}</small>
          <b lang="en">₹{formatMoney(Math.abs(balance))}</b>
        </div>
        <dl className="hist-stats">
          <div>
            <dt>{L.days}</dt>
            <dd lang="en">{showDays(stats.all.days)}</dd>
          </div>
          <div>
            <dt>{L.earned}</dt>
            <dd lang="en">₹{formatMoney(stats.all.earned)}</dd>
          </div>
          <div>
            <dt>{L.advance}</dt>
            <dd lang="en">₹{formatMoney(stats.all.advance)}</dd>
          </div>
          <div>
            <dt>{L.paid}</dt>
            <dd lang="en">₹{formatMoney(stats.all.paid)}</dd>
          </div>
        </dl>
        <div className="hist-actions">
          <button type="button" className="btn btn--primary" onClick={onShare}>
            <ShareIcon size={20} />
            {S.actShare}
          </button>
          {balance > 0 && (
            <button type="button" className="btn btn--ghost" onClick={onSettle}>
              <CheckIcon size={20} />
              {S.settle}
            </button>
          )}
        </div>
        {balance > 0 && <p className="hist-note">{S.settleSub}</p>}
      </section>

      <div className="insights">
        <EarningsChart S={S} L={L} W={W} flow={flow} rate={rate} todayIso={todayIso} />
        <SiteSplit S={S} L={L} lang={lang} script={script} split={split} />
      </div>

      <div className="filters" role="tablist">
        {filters.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={filter === id} className={filter === id ? 'is-on' : ''} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>

      {groups.length ? (
        <>
          <p className="hint-line">
            <PencilIcon size={16} />
            {S.tapToEdit}
          </p>
          {groups.map((g) => (
            <section key={g.from} className="card week-group">
              <header>
                <b lang="en">
                  {shortDate(g.from)} – {shortDate(g.to)}
                </b>
                {g.days > 0 && <span className="pill pill--brick">{fill(S.daysN, showDays(g.days))}</span>}
                {g.earned > 0 && (
                  <span className="pill" lang="en">
                    +₹{formatMoney(g.earned)}
                  </span>
                )}
              </header>
              <ul className="entry-list">
                {g.entries.map((e) => (
                  <EntryRow key={e.id} entry={e} lang={lang} script={script} todayIso={todayIso} onClick={onEdit} />
                ))}
              </ul>
            </section>
          ))}
        </>
      ) : (
        <div className="empty-state">
          <ListIcon size={40} />
          <p>{S.emptyHistory}</p>
        </div>
      )}
    </div>
  );
}
