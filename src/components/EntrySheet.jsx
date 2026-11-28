import { useEffect, useState } from 'react';
import { formatMoney, shortDate, siteText } from '../lib/messages.js';
import { fill } from '../lib/strings.js';
import { addDays } from '../lib/dates.js';
import { hasDeva, hasOdia, odiaToDeva } from '../lib/translit.js';
import { cap, textLang } from '../lib/view.js';
import {
  AdvanceIcon,
  BackspaceIcon,
  BrickIcon,
  CheckIcon,
  CloseIcon,
  HalfBrickIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
  WalletIcon,
} from './Icons.jsx';

const TILES = [
  { mode: 'work', dayType: 'full', Icon: BrickIcon, label: (W) => cap(W.full), tone: 'work' },
  { mode: 'work', dayType: 'half', Icon: HalfBrickIcon, label: (W) => cap(W.half), tone: 'half' },
  { mode: 'advance', Icon: AdvanceIcon, label: (W, L) => L.advance, tone: 'advance' },
  { mode: 'payment', Icon: WalletIcon, label: (W, L) => L.paid, tone: 'payment' },
];

function makeSite(name) {
  const text = name.trim();
  if (!text) return null;
  const native = hasDeva(text) || hasOdia(text);
  const roman = native ? text : text.replace(/\b\p{L}/gu, (c) => c.toUpperCase()).replace(/\bJi\b/g, 'ji');
  return { roman, deva: native ? (hasOdia(text) ? odiaToDeva(text) : text) : null };
}

function NumberPad({ value, setValue, quick }) {
  const press = (d) => setValue((v) => (v.length >= 6 ? v : v === '0' ? d : v + d));
  return (
    <>
      <div className="pad-display" lang="en" aria-live="polite">
        <span className="pad-rupee">₹</span>
        <span className="pad-value">{value ? formatMoney(Number(value)) : ''}</span>
        <span className="pad-caret" />
      </div>
      <div className="pad-quick">
        {quick.map((q) => (
          <button key={q} type="button" className={`pad-chip${String(q) === value ? ' is-on' : ''}`} onClick={() => setValue(String(q))} lang="en">
            ₹{formatMoney(q)}
          </button>
        ))}
      </div>
      <div className="pad" lang="en">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" className="pad-key" onClick={() => press(d)}>
            {d}
          </button>
        ))}
        <button type="button" className="pad-key pad-key--soft" onClick={() => setValue('')} aria-label="Clear">
          C
        </button>
        <button type="button" className="pad-key" onClick={() => press('0')}>
          0
        </button>
        <button type="button" className="pad-key pad-key--soft" onClick={() => setValue((v) => v.slice(0, -1))} aria-label="Delete">
          <BackspaceIcon size={24} />
        </button>
      </div>
    </>
  );
}

export default function EntrySheet({ sheet, S, L, W, lang, script, rate, sites, todayIso, onClose, onChoose, onSave, onUpdate, onDelete, onAnswer }) {
  const editing = sheet.mode === 'edit';
  const type = editing ? sheet.entry?.type : sheet.mode;
  const [date, setDate] = useState(todayIso);
  const [dayType, setDayType] = useState('full');
  const [site, setSite] = useState(null);
  const [newSite, setNewSite] = useState('');
  const [addingSite, setAddingSite] = useState(false);
  const [amount, setAmount] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const half = Math.round(rate / 2);

  useEffect(() => {
    if (!sheet.open) return;
    setConfirmDelete(false);
    setNewSite('');
    if (editing && sheet.entry) {
      const e = sheet.entry;
      setDate(e.date);
      setDayType(e.dayType ?? 'full');
      setSite(e.site ?? null);
      setAddingSite(!e.site && e.type === 'work' && !sites.length);
      setAmount(String(e.amount));
    } else {
      const dt = sheet.dayType ?? 'full';
      setDate(sheet.date ?? todayIso);
      setDayType(dt);
      const money = sheet.mode === 'advance' || sheet.mode === 'payment';
      setSite(money ? null : sites[0] ?? null);
      setAddingSite(!money && !sites.length);
      setAmount(sheet.mode === 'work' ? String(dt === 'half' ? half : rate) : '');
    }
  }, [sheet.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickDayType = (dt) => {
    setDayType(dt);
    if (dt === 'half' && amount === String(rate)) setAmount(String(half));
    if (dt === 'full' && amount === String(half)) setAmount(String(rate));
  };

  const chosenSite = addingSite ? makeSite(newSite) : site;
  const n = Number(amount || 0);
  const valid = n > 0 && (type !== 'work' || chosenSite);
  const tl = textLang(lang, script);

  const dateChips = [
    [todayIso, W.today],
    [addDays(todayIso, -1), W.yesterday],
    [addDays(todayIso, -2), W.dayBefore],
  ];
  if (!dateChips.some(([d]) => d === date)) dateChips.push([date, shortDate(date)]);

  const quick =
    type === 'work'
      ? [...new Set([dayType === 'half' ? half : rate, dayType === 'half' ? 300 : 600, dayType === 'half' ? 400 : 800])]
      : [500, 1000, 2000];

  const title = editing ? S.formEdit : type === 'work' ? S.actWork : type === 'advance' ? S.actAdvance : type === 'payment' ? S.actPayment : sheet.mode === 'answer' ? L.amountTitle : S.actionsTitle;
  const HeadIcon = sheet.mode === 'choose' ? PencilIcon : type === 'work' ? (dayType === 'half' ? HalfBrickIcon : BrickIcon) : type === 'advance' ? AdvanceIcon : WalletIcon;

  const label = () =>
    type === 'work'
      ? `${cap(W[dayType])}, ${siteText(chosenSite, lang, script)}, ₹${formatMoney(n)}`
      : `${type === 'advance' ? L.advance : L.paid}${chosenSite ? `, ${siteText(chosenSite, lang, script)}` : ''}, ₹${formatMoney(n)}`;

  const submit = () => {
    if (!valid) return;
    const entry = { type, date, amount: n, dayType: type === 'work' ? dayType : null, site: chosenSite ?? null };
    if (editing) onUpdate(sheet.entry.id, entry, label());
    else onSave(entry, label());
  };

  return (
    <div className={`sheet-wrap${sheet.open ? ' is-open' : ''}`} aria-hidden={!sheet.open}>
      <button type="button" className="sheet-backdrop" tabIndex={-1} aria-label={L.close} onClick={onClose} />
      <div className={`sheet sheet--form sheet--${type ?? sheet.mode}`} role="dialog" aria-modal="true" aria-label={title} lang={tl}>
        <div className="sheet-handle" />
        <div className="sheet-head">
          <span className={`sheet-ic tone--${type ?? 'choose'}`}>
            <HeadIcon size={22} />
          </span>
          <h2>{title}</h2>
          <button type="button" className="icon-btn icon-btn--plain" onClick={onClose} aria-label={L.close}>
            <CloseIcon size={22} />
          </button>
        </div>

        {sheet.mode === 'choose' && (
          <div className="tiles">
            {TILES.map((t, i) => (
              <button key={t.tone} type="button" className={`tile tile--${t.tone}`} style={{ '--i': i }} onClick={() => onChoose(t.mode, t.dayType)}>
                <span className="tile-art">
                  <t.Icon size={44} />
                </span>
                <span className="tile-label">{t.label(W, L)}</span>
              </button>
            ))}
          </div>
        )}

        {sheet.mode === 'answer' && (
          <div className="form">
            <NumberPad value={amount} setValue={setAmount} quick={[rate, 500, 1000]} />
            <button type="button" className="btn btn--primary btn--big" disabled={!n} onClick={() => onAnswer(n)}>
              <CheckIcon size={22} />
              <span lang="en">₹{formatMoney(n)}</span>
            </button>
          </div>
        )}

        {type && sheet.mode !== 'choose' && sheet.mode !== 'answer' && (
          <div className="form">
            <div className="field-row">
              <span className="field-label">{S.whenLabel}</span>
              <div className="chips">
                {dateChips.map(([d, text]) => (
                  <button key={d} type="button" className={`chip${date === d ? ' is-on' : ''}`} onClick={() => setDate(d)}>
                    {text}
                  </button>
                ))}
              </div>
            </div>

            {type === 'work' && (
              <>
                <div className="field-row">
                  <span className="field-label">{S.workTypeLabel}</span>
                  <div className="daytype">
                    <button type="button" className={dayType === 'full' ? 'is-on' : ''} onClick={() => pickDayType('full')}>
                      <BrickIcon size={24} />
                      {cap(W.full)}
                    </button>
                    <button type="button" className={dayType === 'half' ? 'is-on' : ''} onClick={() => pickDayType('half')}>
                      <HalfBrickIcon size={24} />
                      {cap(W.half)}
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="field-row">
              <span className="field-label">{type === 'work' ? S.siteLabel : S.moneyFromLabel}</span>
              <div className="chips">
                {type !== 'work' && (
                  <button
                    type="button"
                    className={`chip${!addingSite && !site ? ' is-on' : ''}`}
                    onClick={() => {
                      setSite(null);
                      setAddingSite(false);
                    }}
                  >
                    {S.noSite}
                  </button>
                )}
                {sites.map((s) => (
                  <button
                    key={s.roman}
                    type="button"
                    className={`chip${!addingSite && site?.roman === s.roman ? ' is-on' : ''}`}
                    onClick={() => {
                      setSite(s);
                      setAddingSite(false);
                    }}
                  >
                    {siteText(s, lang, script)}
                  </button>
                ))}
                <button type="button" className={`chip chip--add${addingSite ? ' is-on' : ''}`} onClick={() => setAddingSite(true)}>
                  <PlusIcon size={16} />
                  {S.newSite}
                </button>
              </div>
              {addingSite && (
                <input className="text-input" value={newSite} onChange={(e) => setNewSite(e.target.value)} placeholder={S.newSitePlaceholder} maxLength={30} autoFocus />
              )}
            </div>

            <div className="field-row">
              <span className="field-label">{L.amountTitle}</span>
              <NumberPad value={amount} setValue={setAmount} quick={quick} />
              {type === 'work' && n > 2000 && <p className="warn">{S.bigWarn}</p>}
            </div>

            <button type="button" className="btn btn--primary btn--big" disabled={!valid} onClick={submit}>
              <CheckIcon size={22} />
              {editing ? S.saveChanges : n ? fill(S.saveN, formatMoney(n)) : S.addToday}
            </button>

            {editing &&
              (confirmDelete ? (
                <button type="button" className="btn btn--danger" onClick={() => onDelete(sheet.entry.id)}>
                  <TrashIcon size={20} />
                  {S.confirmDelete}
                </button>
              ) : (
                <button type="button" className="btn btn--ghost btn--danger-text" onClick={() => setConfirmDelete(true)}>
                  <TrashIcon size={20} />
                  {S.deleteEntry}
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
