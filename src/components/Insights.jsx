import { useState } from 'react';
import { formatMoney, shortDate, siteText } from '../lib/messages.js';
import { fill } from '../lib/strings.js';
import { fromIso, weekday } from '../lib/dates.js';
import { showDays } from '../lib/view.js';
import { ChartIcon, PinIcon } from './Icons.jsx';

const money = (n) => `₹${formatMoney(n)}`;

// Daily earnings for the last 14 days: one bar per day on one scale, with the
// usual daily wage drawn as a dashed line. Money taken that day is written as
// a small tag under the line rather than drawn to scale, so a big payment never
// squashes the earnings bars.
export function EarningsChart({ S, L, W, flow, rate, todayIso }) {
  const [active, setActive] = useState(null);
  const total = flow.reduce((a, d) => a + d.earned, 0);
  const days = flow.reduce((a, d) => a + d.work, 0);
  const max = Math.max(rate, ...flow.map((d) => d.earned)) * 1.12;
  const pct = (v) => `${Math.min(100, (v / max) * 100)}%`;
  const shown = active != null ? flow[active] : null;
  const any = flow.some((d) => d.earned || d.advance || d.paid);

  return (
    <section className="card chart">
      <div className="card-head">
        <h2>
          <ChartIcon size={21} />
          {S.graphTitle}
        </h2>
        <span className="pill pill--brick">{fill(S.daysN, showDays(days))}</span>
        <span className="pill pill--money" lang="en">
          {money(total)}
        </span>
      </div>
      <p className="chart-sub">{fill(S.graphSub, flow.length)}</p>

      <ul className="chart-legend">
        <li>
          <i className="sw sw--earn" />
          {L.earned}
        </li>
        <li>
          <i className="sw sw--adv" />
          {L.advance}
        </li>
        <li>
          <i className="sw sw--pay" />
          {L.paid}
        </li>
      </ul>

      {any ? (
        <div className="chart-plot" onMouseLeave={() => setActive(null)}>
          <div className="chart-tip" aria-live="polite">
            {shown ? (
              <>
                <b>
                  {W.weekdays[weekday(shown.date)]}, <span lang="en">{shortDate(shown.date)}</span>
                </b>
                <span>
                  {L.earned} <em className="hand" lang="en">{money(shown.earned)}</em>
                </span>
                {shown.advance > 0 && (
                  <span>
                    {L.advance} <em className="hand is-minus" lang="en">−{money(shown.advance)}</em>
                  </span>
                )}
                {shown.paid > 0 && (
                  <span>
                    {L.paid} <em className="hand is-minus" lang="en">−{money(shown.paid)}</em>
                  </span>
                )}
              </>
            ) : (
              <small>{S.tapBar}</small>
            )}
          </div>
          <div className="chart-area">
            <div className="chart-wage" style={{ bottom: pct(rate) }}>
              <span>
                {S.dailyWage} <b lang="en">{money(rate)}</b>
              </span>
            </div>
            <div className="chart-cols" style={{ '--n': flow.length }}>
              {flow.map((d, i) => {
                const isToday = d.date === todayIso;
                return (
                  <button
                    key={d.date}
                    type="button"
                    className={`chart-col${active === i ? ' is-on' : ''}${isToday ? ' is-today' : ''}`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(active === i ? null : i)}
                    aria-label={`${shortDate(d.date)}: ${L.earned} ${money(d.earned)}`}
                  >
                    <span className="chart-bar-slot">
                      {d.earned > 0 && <i className={`chart-bar${d.work < 1 ? ' is-half' : ''}`} style={{ height: pct(d.earned), '--i': i }} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="chart-cols chart-under" style={{ '--n': flow.length }} aria-hidden="true">
            {flow.map((d, i) => (
              <span key={d.date} className={`chart-x${d.date === todayIso ? ' is-today' : ''}${active === i ? ' is-on' : ''}`}>
                <b lang="en">{fromIso(d.date).getDate()}</b>
                {d.advance > 0 && <i className="tag tag--adv" title={`${L.advance} ${money(d.advance)}`} />}
                {d.paid > 0 && <i className="tag tag--pay" title={`${L.paid} ${money(d.paid)}`} />}
              </span>
            ))}
          </div>
          <table className="sr-only">
            <caption>{S.graphTitle}</caption>
            <tbody>
              {flow.map((d) => (
                <tr key={d.date}>
                  <th scope="row">{shortDate(d.date)}</th>
                  <td>{money(d.earned)}</td>
                  <td>{d.advance ? `−${money(d.advance)}` : ''}</td>
                  <td>{d.paid ? `−${money(d.paid)}` : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-note">{S.graphEmpty}</p>
      )}
    </section>
  );
}

// What each site earned, what was received from it, and what it still owes.
export function SiteSplit({ S, L, lang, script, split }) {
  const { rows, unlinked } = split;
  if (!rows.length && !unlinked) return null;
  const maxEarned = Math.max(1, ...rows.map((r) => r.earned));
  return (
    <section className="card sites">
      <div className="card-head">
        <h2>
          <PinIcon size={21} />
          {S.sitesTitle}
        </h2>
      </div>
      <p className="chart-sub">{S.sitesSub}</p>
      <ul className="site-list">
        {rows.map((r) => {
          const got = r.advance + r.paid;
          const gotPct = r.earned ? Math.min(100, (got / r.earned) * 100) : got ? 100 : 0;
          return (
            <li key={r.site.roman} className={`site-row${r.balance < 0 ? ' is-over' : ''}`}>
              <div className="site-top">
                <b>{siteText(r.site, lang, script)}</b>
                <span className="site-bal">
                  <small>{L.balance}</small>
                  <span className="hand" lang="en">
                    {r.balance < 0 ? '−' : ''}
                    {money(Math.abs(r.balance))}
                  </span>
                </span>
              </div>
              <div className="site-bar" style={{ width: `${Math.max(18, (r.earned / maxEarned) * 100)}%` }} aria-hidden="true">
                <i style={{ width: `${gotPct}%` }} />
              </div>
              <div className="site-meta">
                <span>{fill(S.daysN, showDays(r.days))}</span>
                <span>
                  {L.earned} <b className="hand" lang="en">{money(r.earned)}</b>
                </span>
                <span>
                  {S.receivedLabel} <b className="hand" lang="en">{money(got)}</b>
                </span>
              </div>
            </li>
          );
        })}
        {unlinked && (
          <li className="site-row site-row--loose">
            <div className="site-top">
              <b>{S.unlinkedTitle}</b>
              <span className="site-bal">
                <span className="hand is-minus" lang="en">
                  −{money(unlinked.advance + unlinked.paid)}
                </span>
              </span>
            </div>
            <div className="site-meta">
              {unlinked.advance > 0 && (
                <span>
                  {L.advance} <b className="hand" lang="en">{money(unlinked.advance)}</b>
                </span>
              )}
              {unlinked.paid > 0 && (
                <span>
                  {L.paid} <b className="hand" lang="en">{money(unlinked.paid)}</b>
                </span>
              )}
            </div>
            <p className="site-hint">{S.unlinkedHint}</p>
          </li>
        )}
      </ul>
    </section>
  );
}
