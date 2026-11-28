import { CheckIcon, CloseIcon, MicIcon } from './Icons.jsx';
import { langAttr } from '../lib/view.js';

// Shown while the app listens. It stops by itself when the worker goes quiet;
// the buttons are there to finish early or cancel.
export default function VoiceOverlay({ voice, S, lang, onStop, onCancel }) {
  const open = Boolean(voice);
  const thinking = voice?.state === 'thinking';
  const hearing = Boolean(voice?.interim);
  return (
    <div className={`voice${open ? ' is-open' : ''}${thinking ? ' is-thinking' : ''}${hearing ? ' is-hearing' : ''}`} aria-hidden={!open} role="dialog" aria-modal="true" aria-label={S.listening}>
      <button type="button" className="voice-backdrop" tabIndex={-1} aria-label={S.cancel} onClick={onCancel} />
      <div className="voice-card" lang={langAttr(lang)}>
        <div className="orb" aria-hidden="true">
          <span className="orb-ring" />
          <span className="orb-ring orb-ring--2" />
          <span className="orb-ring orb-ring--3" />
          <span className="orb-core">
            <MicIcon size={46} />
          </span>
        </div>
        <h2>{thinking ? S.thinking : S.listening}</h2>
        <p className={`voice-live${voice?.interim ? '' : ' is-empty'}`} aria-live="polite">
          {voice?.interim || '· · ·'}
        </p>
        {!thinking && <p className="voice-hint">{S.autoStop}</p>}
        {!thinking && (
          <div className="voice-actions">
            <button type="button" className="btn btn--ghost" onClick={onCancel}>
              <CloseIcon size={20} />
              {S.cancel}
            </button>
            <button type="button" className="btn btn--primary" onClick={onStop}>
              <CheckIcon size={20} />
              {S.stopSend}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
