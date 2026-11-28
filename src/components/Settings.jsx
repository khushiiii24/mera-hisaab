import { useState } from 'react';
import { LANG_META, LANG_ORDER, formatMoney, shortDate, siteText } from '../lib/messages.js';
import { langAttr } from '../lib/view.js';
import { ChevronLeftIcon, KeyboardIcon, TrashIcon } from './Icons.jsx';

function Segmented({ value, options, onChange, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? 'is-on' : ''} onClick={() => onChange(o.value)} lang={o.lang}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const MODE_TEXT = {
  native: 'own voice',
  deva: 'read by the Hindi voice',
  roman: 'read in English letters by an English voice',
  none: 'no voice found, text only',
};

// Hidden settings page for testers. The "type instead" box lives here, not on
// the main screen, as the spec asks.
export default function Settings({
  open,
  profile,
  setProfile,
  entries,
  lastJson,
  voiceStatus,
  onClose,
  onType,
  onDelete,
  onResetDemo,
  onClearEntries,
  onClearChat,
  onReplayTour,
}) {
  const [draft, setDraft] = useState('');
  const sorted = [...entries].sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1));
  const set = (patch) => setProfile((p) => ({ ...p, ...patch }));

  return (
    <div className={`settings${open ? ' is-open' : ''}`} aria-hidden={!open} role="dialog" aria-label="Settings">
      <header className="settings-bar">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Back to chat">
          <ChevronLeftIcon size={24} />
        </button>
        <h2>Settings</h2>
      </header>
      <div className="settings-body">
        <section className="set-group">
          <h3>Worker</h3>
          <label className="field">
            <span>Name shown in the header and on the card</span>
            <input value={profile.name} onChange={(e) => set({ name: e.target.value })} maxLength={28} />
          </label>
          <label className="field">
            <span>
              Usual daily wage <b>₹{formatMoney(profile.wage)}</b> (used for half days and the forms)
            </span>
            <input type="range" min="300" max="1500" step="50" value={profile.wage} onChange={(e) => set({ wage: Number(e.target.value) })} />
          </label>
          <div className="field">
            <span>Language for replies</span>
            <Segmented
              label="Language"
              value={profile.lang}
              onChange={(lang) => set({ lang })}
              options={LANG_ORDER.map((l) => ({ value: l, label: LANG_META[l].native, lang: langAttr(l) }))}
            />
          </div>
          {profile.lang !== 'en' && (
          <div className="field">
            <span>Text on screen</span>
            <Segmented
              label="Script"
              value={profile.script}
              onChange={(script) => set({ script })}
              options={[
                { value: 'native', label: profile.lang === 'or' ? 'ଓଡ଼ିଆ ଲିପି' : 'देवनागरी' },
                { value: 'roman', label: 'English letters' },
              ]}
            />
          </div>
          )}
        </section>

        <section className="set-group">
          <h3>Look and sound</h3>
          <div className="field">
            <span>Theme</span>
            <Segmented
              label="Theme"
              value={profile.theme}
              onChange={(theme) => set({ theme })}
              options={[
                { value: 'system', label: 'Match phone' },
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
            />
          </div>
          <div className="field">
            <span>Text size</span>
            <Segmented
              label="Text size"
              value={profile.textSize}
              onChange={(textSize) => set({ textSize })}
              options={[
                { value: 'normal', label: 'Normal' },
                { value: 'large', label: 'Large' },
              ]}
            />
          </div>
          <label className="field">
            <span>
              Voice speed <b>{profile.voiceRate.toFixed(2)}×</b>
            </span>
            <input type="range" min="0.7" max="1.2" step="0.05" value={profile.voiceRate} onChange={(e) => set({ voiceRate: Number(e.target.value) })} />
          </label>
          <div className="voice-status">
            <p>
              <b>Voice input:</b> {voiceStatus.recognition ? 'available (Chrome speech recognition, no key needed)' : 'not available in this browser. Open in Google Chrome, or use the picture buttons.'}
            </p>
            {LANG_ORDER.map((l) => (
              <p key={l}>
                <b>{LANG_META[l].roman} replies:</b> {voiceStatus.voices[l]?.name ? `${voiceStatus.voices[l].name}, ${MODE_TEXT[voiceStatus.voices[l].mode]}` : MODE_TEXT.none}
              </p>
            ))}
          </div>
        </section>

        <section className="set-group">
          <h3>Testing</h3>
          <form
            className="type-test"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim()) return;
              onType(draft);
              setDraft('');
            }}
          >
            <span className="type-test-label">
              <KeyboardIcon size={18} /> Type instead of speaking
            </span>
            <div className="type-test-row">
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Aaj Sharma ji ki site pe poora din kiya, 700" />
              <button type="submit" className="btn btn--primary btn--small">
                Send
              </button>
            </div>
          </form>
          <label className="check">
            <input type="checkbox" checked={profile.typeBox} onChange={(e) => set({ typeBox: e.target.checked })} />
            <span>Also show a typing box on the Baatein (chat) screen</span>
          </label>
          <div className="json">
            <span>Last sentence understood as</span>
            <pre>{lastJson ? JSON.stringify(lastJson, null, 2) : 'Nothing yet. Speak or type a sentence.'}</pre>
          </div>
        </section>

        <section className="set-group">
          <h3>Entries ({entries.length})</h3>
          <ul className="entries">
            {sorted.map((e) => (
              <li key={e.id} className={`entry entry--${e.type}`}>
                <span className="entry-date">{shortDate(e.date)}</span>
                <span className="entry-what">
                  {e.type === 'work' ? `${siteText(e.site, 'hi', 'roman')}, ${e.dayType === 'half' ? 'half day' : 'full day'}` : e.type === 'advance' ? 'Advance' : 'Payment'}
                </span>
                <span className="entry-amt">
                  {e.type === 'work' ? '+' : '−'}₹{formatMoney(e.amount)}
                </span>
                <button type="button" className="icon-btn icon-btn--plain" onClick={() => onDelete(e.id)} aria-label="Delete entry">
                  <TrashIcon size={18} />
                </button>
              </li>
            ))}
            {!entries.length && <li className="entry entry--empty">No entries. Load the demo week or log a day by voice.</li>}
          </ul>
          <div className="set-actions">
            <button type="button" className="btn btn--ghost" onClick={onResetDemo}>
              Load demo week again
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClearChat}>
              Clear chat
            </button>
            <button type="button" className="btn btn--ghost" onClick={onReplayTour}>
              Show the first-time guide
            </button>
            <button type="button" className="btn btn--danger" onClick={onClearEntries}>
              Delete all entries
            </button>
          </div>
        </section>

        <p className="set-note">
          Mera Hisaab runs without any API keys. Entries are saved only in this browser, so the record stays private until the worker shares
          the card.
        </p>
      </div>
    </div>
  );
}
