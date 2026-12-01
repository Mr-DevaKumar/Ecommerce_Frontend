// Small festive SVG objects used for floating/parallax decoration and category icons.

export function Bauble({ color = '#a4161a', className = '' }) {
  return (
    <svg viewBox="0 0 80 100" className={className} aria-hidden="true">
      <rect x="32" y="2" width="16" height="14" rx="2" fill="#b8935a" />
      <path d="M40 2 q0-8 10-8" fill="none" stroke="#a29d92" strokeWidth="2" />
      <circle cx="40" cy="58" r="36" fill={color} />
      <ellipse cx="27" cy="44" rx="8" ry="14" fill="#fff" opacity=".3" transform="rotate(25 27 44)" />
      <path d="M6 62 Q40 80 74 62" fill="none" stroke="#e3cfa6" strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" />
    </svg>
  );
}

export function GiftBox({ color = '#1f3d2f', ribbon = '#e3cfa6', className = '' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect x="10" y="38" width="80" height="54" rx="4" fill={color} />
      <rect x="6" y="28" width="88" height="18" rx="4" fill={color} />
      <rect x="6" y="28" width="88" height="18" rx="4" fill="#000" opacity=".12" />
      <rect x="44" y="28" width="12" height="64" fill={ribbon} />
      <path d="M50 28 C32 6 12 14 28 28 Z" fill={ribbon} />
      <path d="M50 28 C68 6 88 14 72 28 Z" fill={ribbon} />
    </svg>
  );
}

export function StarShape({ color = '#e3cfa6', className = '' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <polygon points="50,4 62,36 96,38 69,59 79,93 50,74 21,93 31,59 4,38 38,36" fill={color} />
    </svg>
  );
}

export function CandyCane({ className = '' }) {
  return (
    <svg viewBox="0 0 60 120" className={className} aria-hidden="true">
      <path d="M14 116 V40 a22 22 0 1 1 44 0" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
      <path d="M14 116 V40 a22 22 0 1 1 44 0" fill="none" stroke="#a4161a" strokeWidth="14" strokeLinecap="round" strokeDasharray="10 14" />
    </svg>
  );
}

export function Bell({ className = '' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M50 10 C28 10 24 32 24 50 C24 66 14 72 10 80 H90 C86 72 76 66 76 50 C76 32 72 10 50 10 Z" fill="#b8935a" />
      <ellipse cx="38" cy="38" rx="6" ry="14" fill="#fff" opacity=".35" />
      <circle cx="50" cy="86" r="8" fill="#85110f" />
      <circle cx="50" cy="8" r="5" fill="#85110f" />
    </svg>
  );
}

export function Holly({ className = '' }) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <path d="M60 60 C40 30 6 40 14 66 C30 56 44 62 60 60 Z" fill="#1f3d2f" />
      <path d="M60 60 C80 30 114 40 106 66 C90 56 76 62 60 60 Z" fill="#2d5a44" />
      <circle cx="52" cy="66" r="9" fill="#a4161a" /><circle cx="68" cy="66" r="9" fill="#bd2e29" /><circle cx="60" cy="76" r="9" fill="#85110f" />
    </svg>
  );
}

// Department icons (used when a category has no product photo yet)
export function DeptIcon({ name = '', className = '' }) {
  const n = name.toLowerCase();
  if (/tree/.test(n)) return <svg viewBox="0 0 100 100" className={className}><polygon points="50,8 78,48 22,48" fill="#2d5a44" /><polygon points="50,28 86,76 14,76" fill="#1f3d2f" /><rect x="44" y="76" width="12" height="14" fill="#6b3f1d" /><circle cx="50" cy="8" r="4" fill="#e3cfa6" /></svg>;
  if (/candle|lantern/.test(n)) return <svg viewBox="0 0 100 100" className={className}><rect x="38" y="38" width="24" height="52" rx="3" fill="#f6f5f2" stroke="#d6d2c8" /><path d="M50 14 C58 24 58 32 50 36 C42 32 42 24 50 14 Z" fill="#e3a23a" /></svg>;
  if (/gift/.test(n)) return <GiftBox className={className} />;
  if (/wreath|garland/.test(n)) return <svg viewBox="0 0 100 100" className={className}><circle cx="50" cy="50" r="34" fill="none" stroke="#1f3d2f" strokeWidth="16" /><circle cx="50" cy="50" r="34" fill="none" stroke="#2d5a44" strokeWidth="6" strokeDasharray="3 6" /><circle cx="34" cy="26" r="5" fill="#a4161a" /><circle cx="42" cy="22" r="5" fill="#a4161a" /><path d="M42 84 l8 10 l8 -10 z" fill="#a4161a" /></svg>;
  if (/light/.test(n)) return <svg viewBox="0 0 100 100" className={className}><path d="M6 30 Q50 70 94 30" fill="none" stroke="#6b6b6b" strokeWidth="2" />{[16, 32, 50, 68, 84].map((x, i) => <circle key={x} cx={x} cy={[40, 52, 56, 52, 40][i]} r="7" fill={['#a4161a', '#e3a23a', '#2d5a44', '#a4161a', '#e3a23a'][i]} />)}</svg>;
  if (/star|nativity/.test(n)) return <StarShape className={className} color="#b8935a" />;
  if (/mug/.test(n)) return <svg viewBox="0 0 100 100" className={className}><rect x="20" y="30" width="46" height="50" rx="6" fill="#a4161a" /><path d="M66 42 h8 a10 10 0 0 1 0 22 h-8" fill="none" stroke="#a4161a" strokeWidth="7" /></svg>;
  return <Bauble className={className} />;
}
