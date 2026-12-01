// Festive artwork drawn in SVG/CSS so the storefront looks rich before any photos exist.
// All values are deterministic (no Math.random) so renders are stable.

export function Snow({ count = 40, className = '' }) {
  return (
    <div className={`snow ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const size = 2 + ((i * 5) % 7);
        return (
          <i key={i} style={{
            left: `${(i * 37 + 11) % 100}%`, width: size, height: size,
            opacity: 0.35 + ((i * 13) % 6) / 10,
            filter: size > 6 ? 'blur(1.5px)' : undefined,
            animationDuration: `${8 + ((i * 7) % 10)}s`, animationDelay: `-${(i * 3) % 14}s`,
          }} />
        );
      })}
    </div>
  );
}

const BOKEH = [
  [8, 18, 46, '#f0b429', 0.35], [22, 62, 30, '#ff6b6b', 0.3], [40, 12, 22, '#f8d98a', 0.4],
  [55, 70, 52, '#f0b429', 0.22], [68, 28, 26, '#ffffff', 0.25], [80, 55, 38, '#ff8a8a', 0.28],
  [90, 14, 24, '#f8d98a', 0.35], [30, 84, 20, '#ffffff', 0.25], [74, 86, 34, '#f0b429', 0.25],
];

export function Bokeh() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {BOKEH.map(([x, y, s, c, o], i) => (
        <span key={i} className="bokeh" style={{
          left: `${x}%`, top: `${y}%`, width: s, height: s, background: c, opacity: o,
          animationDelay: `${(i * 0.7) % 4}s`, animationDuration: `${3 + (i % 4)}s`,
        }} />
      ))}
    </div>
  );
}

const BAUBLES = [
  [150, 98, 9, '#e8334e'], [118, 150, 10, '#f0b429'], [186, 156, 9, '#ffffff'],
  [92, 214, 11, '#e8334e'], [150, 205, 10, '#f0b429'], [208, 218, 11, '#e8334e'],
  [64, 285, 12, '#f0b429'], [122, 270, 11, '#ffffff'], [180, 288, 12, '#e8334e'], [236, 280, 11, '#f0b429'],
  [46, 338, 11, '#e8334e'], [100, 332, 12, '#ffffff'], [160, 340, 11, '#f0b429'], [214, 334, 12, '#e8334e'], [262, 340, 10, '#ffffff'],
];

export function TreeArt({ className = '' }) {
  return (
    <svg viewBox="0 0 300 400" className={`tree-glow ${className}`} role="img" aria-label="Decorated Christmas tree">
      <defs>
        <linearGradient id="treeG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f9e57" /><stop offset="1" stopColor="#0d5a2c" />
        </linearGradient>
        <linearGradient id="treeD" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".28" /><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
        <radialGradient id="starG"><stop offset="0" stopColor="#fff6c8" /><stop offset="1" stopColor="#f0b429" /></radialGradient>
      </defs>
      <rect x="132" y="352" width="36" height="36" rx="3" fill="#6b3f1d" />
      {[
        '150,52 218,150 82,150', '150,100 240,222 60,222', '150,160 262,300 38,300', '150,225 286,360 14,360',
      ].map((p, i) => (
        <g key={i}><polygon points={p} fill="url(#treeG)" /><polygon points={p} fill="url(#treeD)" /></g>
      ))}
      {/* garlands */}
      {[['M92 140 Q150 168 208 140', 140], ['M72 208 Q150 244 228 208', 208], ['M52 284 Q150 330 248 284', 284]].map(([d], i) => (
        <path key={i} d={d} fill="none" stroke="#f0b429" strokeWidth="3.5" strokeDasharray="1 9" strokeLinecap="round" />
      ))}
      {BAUBLES.map(([x, y, r, c], i) => (
        <g key={i}><circle cx={x} cy={y} r={r} fill={c} /><circle cx={x - r / 3} cy={y - r / 3} r={r / 3.2} fill="#fff" opacity=".55" /></g>
      ))}
      <g className="star-pulse">
        <polygon points="150,10 157,31 180,31 162,44 169,66 150,53 131,66 138,44 120,31 143,31" fill="url(#starG)" />
      </g>
    </svg>
  );
}

// Night-time village skyline for the footer / banners
export function Village({ className = '' }) {
  const houses = Array.from({ length: 11 }, (_, i) => {
    const w = 70 + ((i * 17) % 40), h = 46 + ((i * 29) % 50), x = i * 112 + ((i * 13) % 20);
    return { w, h, x, lit: i % 3 !== 1 };
  });
  return (
    <svg viewBox="0 0 1240 170" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <rect y="150" width="1240" height="20" fill="#e8eefc" opacity=".9" />
      {houses.map((hs, i) => {
        const base = 150;
        return (
          <g key={i}>
            <rect x={hs.x} y={base - hs.h} width={hs.w} height={hs.h} fill="#070b19" />
            <polygon points={`${hs.x - 6},${base - hs.h} ${hs.x + hs.w / 2},${base - hs.h - 34} ${hs.x + hs.w + 6},${base - hs.h}`} fill="#070b19" />
            <polygon points={`${hs.x - 6},${base - hs.h} ${hs.x + hs.w / 2},${base - hs.h - 34} ${hs.x + hs.w + 6},${base - hs.h}`} fill="none" stroke="#e8eefc" strokeWidth="3" opacity=".85" />
            {hs.lit && <rect x={hs.x + 14} y={base - hs.h + 14} width="13" height="16" fill="#f0b429" />}
            {hs.lit && <rect x={hs.x + hs.w - 28} y={base - hs.h + 14} width="13" height="16" fill="#f8d98a" />}
          </g>
        );
      })}
      {Array.from({ length: 14 }, (_, i) => {
        const x = 40 + i * 92 + ((i * 11) % 30);
        return <polygon key={i} points={`${x},150 ${x + 18},108 ${x + 36},150`} fill="#0b1a14" />;
      })}
    </svg>
  );
}
