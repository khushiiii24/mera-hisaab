// Hand-drawn style icons. Each one stands on its own so the app makes sense
// to someone who can't read the text under it.

const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const make = (paths) =>
  function Icon({ size = 24, className, style }) {
    return (
      <svg {...base} width={size} height={size} className={className} style={style}>
        {paths}
      </svg>
    );
  };

export const MicIcon = make(
  <>
    <rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor" stroke="none" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
  </>,
);

export const BrickIcon = make(
  <>
    <rect x="2.5" y="5" width="9" height="5.5" rx="1.2" fill="currentColor" stroke="none" />
    <rect x="12.5" y="5" width="9" height="5.5" rx="1.2" fill="currentColor" stroke="none" />
    <rect x="7.5" y="12" width="9" height="5.5" rx="1.2" fill="currentColor" stroke="none" />
    <rect x="2.5" y="12" width="4" height="5.5" rx="1.2" fill="currentColor" stroke="none" opacity=".55" />
    <rect x="17.5" y="12" width="4" height="5.5" rx="1.2" fill="currentColor" stroke="none" opacity=".55" />
  </>,
);

export const HalfBrickIcon = make(
  <>
    <rect x="2.5" y="5" width="9" height="5.5" rx="1.2" fill="currentColor" stroke="none" />
    <rect x="12.5" y="5" width="9" height="5.5" rx="1.2" stroke="currentColor" strokeDasharray="2 2" />
    <rect x="7.5" y="12" width="9" height="5.5" rx="1.2" stroke="currentColor" strokeDasharray="2 2" />
    <rect x="2.5" y="12" width="4" height="5.5" rx="1.2" fill="currentColor" stroke="none" />
  </>,
);

export const RupeeIcon = make(
  <>
    <rect x="2" y="5.5" width="20" height="13" rx="2.5" />
    <path d="M9.5 9h5M9.5 11.2h5M11 9c1.8 0 2.2 2.2 0 2.2H9.5l3.4 3.6" />
  </>,
);

export const AdvanceIcon = make(
  <>
    <path d="M3 15.5h3.2l3.6 2.3c.6.4 1.4.4 2 0l6.4-4.2a1.4 1.4 0 0 0-1.5-2.4L13 13" />
    <path d="M3 12.5h4.5l3 1.5h2.3a1.3 1.3 0 0 1 0 2.6H9.5" />
    <circle cx="15.5" cy="6" r="3.3" />
    <path d="M14.4 5h2.3M14.4 6.3h2.3" />
  </>,
);

export const WalletIcon = make(
  <>
    <path d="M4 7.5h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h11" />
    <path d="M16 13.5h4.5" />
    <circle cx="16.5" cy="13.5" r=".6" fill="currentColor" />
  </>,
);

export const CheckIcon = make(<path d="M4.5 12.5 9.5 17.5 19.5 6.5" />);
export const CloseIcon = make(<path d="M6 6l12 12M18 6 6 18" />);

export const QuestionIcon = make(
  <>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.2-2.6 4" />
    <circle cx="12" cy="17.4" r=".7" fill="currentColor" />
  </>,
);

export const EarIcon = make(
  <>
    <path d="M7 9a5 5 0 0 1 10 0c0 3-2.4 3.6-3 6-.4 1.7-1.5 3-3.3 3A2.8 2.8 0 0 1 8 15.5" />
    <path d="M10 9.5a2 2 0 0 1 4 0c0 1-.8 1.4-1.5 1.8" />
    <path d="M19.5 4.5l-15 15" opacity=".5" />
  </>,
);

export const HandIcon = make(
  <>
    <path d="M9 11V4.8a1.5 1.5 0 0 1 3 0V10" />
    <path d="M12 9.5V8a1.5 1.5 0 0 1 3 0v2.5M15 10a1.5 1.5 0 0 1 3 0v4a7 7 0 0 1-7 7h-.4a6 6 0 0 1-4.6-2.2L3.7 16a1.6 1.6 0 0 1 2.4-2.1L9 16" />
  </>,
);

export const CardIcon = make(
  <>
    <path d="M6 2.5h12v19l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z" />
    <path d="M9 7.5h6M9 11h6M9 14.5h3.5" />
  </>,
);

export const UndoIcon = make(
  <>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  </>,
);

export const InfoIcon = make(
  <>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 11v6" />
    <circle cx="12" cy="7.6" r=".8" fill="currentColor" />
  </>,
);

export const SunIcon = make(
  <>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
  </>,
);

export const MoonIcon = make(<path d="M20 14.6A8.5 8.5 0 0 1 9.4 4a8.5 8.5 0 1 0 10.6 10.6z" />);

export const GearIcon = make(
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </>,
);

export const SpeakerIcon = make(
  <>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18.2 6.5a7.5 7.5 0 0 1 0 11" />
  </>,
);

export const PlayIcon = make(<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />);
export const PauseIcon = make(
  <>
    <rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" />
    <rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" />
  </>,
);

export const GridIcon = make(
  <>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
  </>,
);

export const BackspaceIcon = make(
  <>
    <path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z" />
    <path d="M17 9.5l-5 5M12 9.5l5 5" />
  </>,
);

export const ShareIcon = make(
  <>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="M8.2 13.2l7.6 4.1M15.8 6.7l-7.6 4.1" />
  </>,
);

export const DownloadIcon = make(<path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15" />);
export const ChevronLeftIcon = make(<path d="M15 5l-7 7 7 7" />);
export const ChevronRightIcon = make(<path d="M9 5l7 7-7 7" />);
export const KeyboardIcon = make(
  <>
    <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
    <path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M8 14h8" />
  </>,
);
export const TapIcon = make(
  <>
    <path d="M9 13V6.5a1.5 1.5 0 0 1 3 0V12M12 11.5a1.5 1.5 0 0 1 3 0v1M15 12.5a1.5 1.5 0 0 1 3 0V16a5 5 0 0 1-5 5h-1a5 5 0 0 1-4-2l-2.3-3a1.6 1.6 0 0 1 2.4-2L9 15" />
    <path d="M6.5 6.5a4 4 0 0 1 8 0" opacity=".5" />
  </>,
);
export const TrashIcon = make(<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12.5a2 2 0 0 0 2 1.5h7a2 2 0 0 0 2-1.5L18.5 7M9 7V4.5h6V7" />);
export const CalendarIcon = make(
  <>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </>,
);


export const HomeIcon = make(
  <>
    <path d="M3.5 10.5 12 3.5l8.5 7" />
    <path d="M5.5 9v10.5a1 1 0 0 0 1 1h4v-6h3v6h4a1 1 0 0 0 1-1V9" />
  </>,
);
export const ChatIcon = make(
  <>
    <path d="M20.5 11.5a8 8 0 0 1-11.8 7L3.5 20l1.6-4.6A8 8 0 1 1 20.5 11.5z" />
    <path d="M8.5 10.5h7M8.5 13.5h4.5" />
  </>,
);
export const ListIcon = make(
  <>
    <rect x="4" y="3" width="16" height="18" rx="2.5" />
    <path d="M8 8h8M8 12h8M8 16h5" />
  </>,
);
export const HelpIcon = make(
  <>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.2-2.6 4" />
    <circle cx="12" cy="17.4" r=".8" fill="currentColor" />
  </>,
);
export const PlusIcon = make(<path d="M12 5v14M5 12h14" />);
export const PencilIcon = make(
  <>
    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" />
    <path d="M13.5 6.5l4 4" />
  </>,
);
export const StopIcon = make(<rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor" stroke="none" />);
export const ShieldIcon = make(
  <>
    <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z" />
    <path d="M8.8 12.2l2.2 2.2 4.4-4.6" />
  </>,
);
export const WifiOffIcon = make(
  <>
    <path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4.5-2.6M12 9.5a10 10 0 0 1 7 3.5M2 9.5a15 15 0 0 1 4-2.6M10.5 5.1A15 15 0 0 1 22 9.5" />
    <circle cx="12" cy="19.5" r=".9" fill="currentColor" />
  </>,
);
export const ChartIcon = make(
  <>
    <path d="M4 20h16" />
    <path d="M7 16.5V11M12 16.5V6.5M17 16.5v-4" />
  </>,
);
export const PinIcon = make(
  <>
    <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </>,
);
export const SparkIcon = make(<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />);

// The app mark: a tally of five, the way workers count days on a wall.
export function TallyMark({ size = 40, color = 'currentColor', strike = '#E9A23B', animate = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className={animate ? 'tally-mark tally-mark--draw' : 'tally-mark'}>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${10 + i * 6.2} 9 L${10.6 + i * 6.2} 31`} strokeWidth="3.4" strokeLinecap="round" style={{ stroke: color, '--i': i }} />
      ))}
      <path d="M6 27.5 L34.5 13" strokeWidth="3.6" strokeLinecap="round" style={{ stroke: strike, '--i': 4 }} />
    </svg>
  );
}

export const ICONS = {
  brick: BrickIcon,
  halfBrick: HalfBrickIcon,
  rupee: RupeeIcon,
  advance: AdvanceIcon,
  wallet: WalletIcon,
  check: CheckIcon,
  question: QuestionIcon,
  ear: EarIcon,
  hand: HandIcon,
  card: CardIcon,
  undo: UndoIcon,
  info: InfoIcon,
};
