import { formatMoney } from '../lib/messages.js';
import { fromIso } from '../lib/dates.js';
import { entryDate, entryIcon, entryTitle } from '../lib/view.js';
import { ICONS, PencilIcon } from './Icons.jsx';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// One line of the ledger: the date sits in the margin, the amount is written in ink.
export default function EntryRow({ entry, lang, script, todayIso, onClick }) {
  const Icon = ICONS[entryIcon(entry)];
  const d = fromIso(entry.date);
  return (
    <li>
      <button type="button" className={`entry-row entry-row--${entry.type}`} onClick={() => onClick(entry)}>
        <span className="entry-date-col" lang="en" aria-hidden="true">
          <b className="hand">{d.getDate()}</b>
          <small>{MONTHS[d.getMonth()]}</small>
        </span>
        <span className="entry-ic">
          <Icon size={20} />
        </span>
        <span className="entry-main">
          <b>{entryTitle(entry, lang, script)}</b>
          <small>{entryDate(entry, lang, script, todayIso)}</small>
        </span>
        <span className="entry-amt hand" lang="en">
          {entry.type === 'work' ? '+' : '−'}
          {formatMoney(entry.amount)}
        </span>
        <span className="entry-edit" aria-hidden="true">
          <PencilIcon size={15} />
        </span>
      </button>
    </li>
  );
}
