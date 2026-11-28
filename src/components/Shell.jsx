import { LANG_META, words } from '../lib/messages.js';
import { langAttr } from '../lib/view.js';
import { fromIso, weekday } from '../lib/dates.js';
import { shortDate } from '../lib/messages.js';
import { ChatIcon, GearIcon, HelpIcon, HomeIcon, ListIcon, MicIcon, MoonIcon, SunIcon, TallyMark } from './Icons.jsx';

const NAV = [
  ['home', HomeIcon, 'tabHome'],
  ['chat', ChatIcon, 'tabChat'],
  ['history', ListIcon, 'tabHistory'],
  ['help', HelpIcon, 'tabHelp'],
];


// Laptop: navigation, the big speak button and settings on the left.
export function Sidebar({ S, tab, onTab, name, lang, theme, listening, unread, onMic, onToggleTheme, onSettings, onLanguage }) {
  return (
    <aside className="sidebar">
      <div className="side-brand">
        <span className="side-logo">
          <TallyMark size={30} color="#FFFFFF" />
        </span>
        <div>
          <b>Mera Hisaab</b>
          <small>{name}</small>
        </div>
      </div>

      <nav className="side-nav" aria-label="Main">
        {NAV.map(([id, Icon, key]) => (
          <button key={id} type="button" className={tab === id ? 'is-on' : ''} aria-current={tab === id ? 'page' : undefined} onClick={() => onTab(id)}>
            <Icon size={22} />
            <span>{S[key]}</span>
            {id === 'chat' && unread > 0 && <i className="dot" aria-label={`${unread} new`} />}
          </button>
        ))}
      </nav>

      <button type="button" className={`side-mic${listening ? ' is-on' : ''}`} onClick={onMic}>
        <span className="side-mic-ic">
          <MicIcon size={26} />
        </span>
        <span className="side-mic-text">
          <b>{S.tapToSpeak}</b>
          <small>
            <kbd>Space</kbd>
          </small>
        </span>
      </button>

      <div className="side-foot">
        <button type="button" className="side-lang" onClick={onLanguage} aria-label={S.language}>
          <span lang={langAttr(lang)}>{LANG_META[lang]?.native}</span>
          <small>{S.language}</small>
        </button>
        <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Light theme' : 'Dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'}>
          <span key={theme} className="theme-icon">
            {theme === 'dark' ? <SunIcon size={22} /> : <MoonIcon size={22} />}
          </span>
        </button>
        <button type="button" className="icon-btn" onClick={onSettings} aria-label={S.settings} title={S.settings}>
          <GearIcon size={22} />
        </button>
      </div>
    </aside>
  );
}

// Phone: four tabs with the speak button raised in the middle.
export function TabBar({ S, tab, onTab, listening, unread, onMic }) {
  const tabBtn = ([id, Icon, key]) => (
    <button key={id} type="button" className={`tab${tab === id ? ' is-on' : ''}`} aria-current={tab === id ? 'page' : undefined} onClick={() => onTab(id)}>
      <span className="tab-ic">
        <Icon size={23} />
        {id === 'chat' && unread > 0 && <i className="dot" />}
      </span>
      <span className="tab-label">{S[key]}</span>
    </button>
  );
  return (
    <nav className="tabbar" aria-label="Main">
      {NAV.slice(0, 2).map(tabBtn)}
      <div className="fab-slot">
        <button type="button" className={`fab${listening ? ' is-on' : ''}`} onClick={onMic} aria-label={S.tapToSpeak}>
          <span className="fab-ring" />
          <MicIcon size={30} />
        </button>
        <span className="fab-label">{S.speak}</span>
      </div>
      {NAV.slice(2).map(tabBtn)}
    </nav>
  );
}

export function TopBar({ S, tab, name, lang, script, theme, todayIso, onToggleTheme, onSettings, onLanguage }) {
  const w = words(lang, script);
  const titles = { chat: S.tabChat, history: S.historyTitle, help: S.helpTitle };
  const day = w.weekdays[weekday(todayIso)];
  return (
    <header className="topbar">
      <div className="topbar-text">
        {tab === 'home' ? (
          <>
            <small>
              {day}, {shortDate(todayIso)} {fromIso(todayIso).getFullYear()}
            </small>
            <h1>
              {S.greeting}, {name}
              {S.honorific ? ` ${S.honorific}` : ''}
            </h1>
          </>
        ) : (
          <h1>{titles[tab]}</h1>
        )}
      </div>
      <div className="topbar-actions">
        <button type="button" className="lang-chip" onClick={onLanguage} aria-label={S.language} lang={langAttr(lang)}>
          {LANG_META[lang]?.native}
        </button>
        <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Light theme' : 'Dark theme'}>
          <span key={theme} className="theme-icon">
            {theme === 'dark' ? <SunIcon size={22} /> : <MoonIcon size={22} />}
          </span>
        </button>
        <button type="button" className="icon-btn" onClick={onSettings} aria-label={S.settings}>
          <GearIcon size={22} />
        </button>
      </div>
    </header>
  );
}
