import { AppBubble } from './Bubbles.jsx';
import { ChatIcon, CloseIcon, MicIcon } from './Icons.jsx';

// The app's answer, shown over whatever screen the worker is on, so he does
// not have to switch to the chat to see or answer it.
export default function ReplyPanel({ panel, replies, script, S, playing, activeChoiceId, onPlay, onChoice, onSpeakAgain, onSeeChat, onClose, onInteract }) {
  const open = panel.open && replies.length > 0;
  return (
    <div className={`reply${open ? ' is-open' : ''}`} aria-hidden={!open} onPointerDown={onInteract}>
      <div className="reply-card" role="dialog" aria-label={S.tabChat}>
        <div className="reply-head">
          {panel.userText ? (
            <p className="reply-said">
              <span className="reply-said-ic">
                <MicIcon size={14} />
              </span>
              <span className="reply-said-text">
                <small>{S.youSaid}</small>“{panel.userText}”
              </span>
            </p>
          ) : (
            <span />
          )}
          <button type="button" className="icon-btn icon-btn--plain" onClick={onClose} aria-label="Close">
            <CloseIcon size={20} />
          </button>
        </div>
        <div className="reply-body">
          {replies.map((m) => (
            <AppBubble
              key={m.id}
              msg={m}
              script={script}
              playing={playing === m.id}
              onPlay={() => onPlay(m)}
              choicesActive={activeChoiceId === m.id}
              onChoice={onChoice}
              tail={false}
            />
          ))}
        </div>
        <div className="reply-foot">
          <button type="button" className="btn btn--soft" onClick={onSpeakAgain}>
            <MicIcon size={18} />
            {S.speakAgain}
          </button>
          <button type="button" className="btn btn--link" onClick={onSeeChat}>
            <ChatIcon size={18} />
            {S.seeChat}
          </button>
        </div>
      </div>
    </div>
  );
}
