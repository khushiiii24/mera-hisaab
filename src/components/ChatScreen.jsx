import { useState } from 'react';
import { EXAMPLES } from '../lib/messages.js';
import { AppBubble, SummaryBubble, TypingBubble, UserBubble } from './Bubbles.jsx';
import { ChatIcon, KeyboardIcon } from './Icons.jsx';
import { textLang } from '../lib/view.js';

// Quick questions under the chat, so nobody has to guess what to say.
const QUICK = [4, 5, 6];

export default function ChatScreen({ S, lang, script, messages, typing, playing, activeChoiceId, cardUrls, chatRef, typeBox, onPlay, onChoice, onOpenCard, onQuick, onType }) {
  const examples = EXAMPLES[lang] ?? EXAMPLES.hi;
  const [draft, setDraft] = useState('');
  return (
    <div className="chat-screen">
      <div className="chat" ref={chatRef} role="log" aria-live="polite">
        {!messages.length && (
          <div className="chat-empty">
            <span className="chat-empty-ic">
              <ChatIcon size={34} />
            </span>
            <p>{S.chatEmpty}</p>
          </div>
        )}
        {messages.map((m, i) => {
          const tail = i === 0 || messages[i - 1].from !== m.from;
          if (m.from === 'me') return <UserBubble key={m.id} msg={m} tail={tail} />;
          if (m.kind === 'summary') return <SummaryBubble key={m.id} msg={m} script={script} url={cardUrls[m.id]} tail={tail} onOpen={() => onOpenCard(m)} />;
          return (
            <AppBubble
              key={m.id}
              msg={m}
              script={script}
              playing={playing === m.id}
              onPlay={() => onPlay(m)}
              choicesActive={activeChoiceId === m.id}
              onChoice={onChoice}
              tail={tail}
            />
          );
        })}
        {typing && <TypingBubble />}
      </div>
      <div className="quick" aria-label={S.quickTitle}>
        {QUICK.map((idx) => (
          <button key={idx} type="button" className="quick-chip" onClick={() => onQuick(examples[idx])} lang={textLang(lang, script)}>
            {script === 'roman' ? examples[idx].roman : examples[idx].native}
          </button>
        ))}
        <button type="button" className="quick-chip quick-chip--help" onClick={() => onQuick(null)}>
          {S.tabHelp}
        </button>
      </div>
      {typeBox && (
        <form
          className="typebox"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            onType(draft);
            setDraft('');
          }}
        >
          <KeyboardIcon size={18} />
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type a sentence to test" aria-label="Type a sentence to test" />
          <button type="submit">Send</button>
        </form>
      )}
    </div>
  );
}
