import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gift, X } from 'lucide-react';
import { money, thumb, FALLBACK_IMG } from '../lib/format';
import { STORE_NAME } from '../lib/env';

/**
 * "Cana" — the brand's Santa.
 *  Activities: walks around · waves · rings a bell · decorates the tree ornament by ornament · hands out gifts.
 *  Click the scene → Cana walks over. Click Cana → he tosses a gift. Click a gift → it opens and shows a real product.
 *
 * Speed notes: the walk is ONE requestAnimationFrame loop that only writes `transform`; limbs animate with
 * CSS transforms; no filters, no per-frame React renders; everything pauses while the scene is off-screen.
 */

const GROUND = 22;            // px of snow under Cana's feet
const SPEED = 100;            // px per second
const UNITS_W = 176;          // artwork width in SVG units
const HAND_X = 169;           // front hand x (units from the left edge) while the arm is raised
const HAND_UP = 140;          // front hand height above the ground (units) while the arm is raised
const TREE_AT = 0.74;         // tree centre as a fraction of the scene width
const ORNAMENTS = 9;

const GIFT_COLORS = [['#a4161a', '#e3cfa6'], ['#1f3d2f', '#e3cfa6'], ['#b8935a', '#a4161a'], ['#f6f5f2', '#a4161a']];
const PHRASES = [
  'Ho ho ho! Click me for a gift 🎁',
  "Tap anywhere — I'll walk there!",
  `Merry Christmas from ${STORE_NAME}!`,
  'Psst… my sack is full of gifts 🎅',
];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ───────────── artwork ───────────── */
function GiftSvg({ i, open }) {
  const [box, ribbon] = GIFT_COLORS[i % GIFT_COLORS.length];
  return (
    <svg viewBox="0 0 44 44" className="h-11 w-11" aria-hidden="true">
      <rect x="6" y="19" width="32" height="22" rx="2" fill={box} />
      <rect x="19" y="19" width="6" height="22" fill={ribbon} />
      <g style={{ transformOrigin: '22px 18px', transition: 'transform .45s cubic-bezier(.3,1.6,.5,1)', transform: open ? 'translate(5px,-14px) rotate(24deg)' : 'none' }}>
        <rect x="3" y="12" width="38" height="9" rx="2" fill={box} />
        <rect x="19" y="12" width="6" height="9" fill={ribbon} />
        <path d="M22 12 C12 0 4 8 14 12 Z" fill={ribbon} />
        <path d="M22 12 C32 0 40 8 30 12 Z" fill={ribbon} />
      </g>
    </svg>
  );
}

const ORN_POINTS = [[100, 62], [80, 104], [122, 108], [62, 146], [100, 148], [138, 150], [46, 192], [92, 194], [150, 198]];
const ORN_COLORS = ['#c1272d', '#e3b23c', '#f6f5f2', '#2f6aa0', '#c1272d', '#e3b23c', '#f6f5f2', '#c1272d', '#2f6aa0'];

function Tree({ count }) {
  const lit = count >= ORNAMENTS;
  return (
    <svg viewBox="0 0 200 262" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="tr-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a8a58" /><stop offset="1" stopColor="#14502c" /></linearGradient>
        <linearGradient id="tr-s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity=".25" /><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".22" /></linearGradient>
        <radialGradient id="tr-star"><stop offset="0" stopColor="#fff6c8" /><stop offset="1" stopColor="#f0b429" /></radialGradient>
      </defs>
      <ellipse cx="100" cy="256" rx="58" ry="6" fill="#000" opacity=".12" />
      <rect x="88" y="222" width="24" height="32" rx="3" fill="#6b3f1d" />
      {['100,30 150,102 50,102', '100,70 164,152 36,152', '100,116 178,206 22,206', '100,160 190,236 10,236'].map((p, k) => (
        <g key={k}><polygon points={p} fill="url(#tr-g)" /><polygon points={p} fill="url(#tr-s)" /></g>
      ))}
      {ORN_POINTS.map(([x, y], k) => (
        <g key={k} className="orn" style={{ transformOrigin: `${x}px ${y}px`, transform: k < count ? 'scale(1)' : 'scale(0)', opacity: k < count ? 1 : 0, transition: 'transform .4s cubic-bezier(.3,1.7,.5,1), opacity .2s' }}>
          <circle cx={x} cy={y} r="8" fill={ORN_COLORS[k]} />
          <circle cx={x - 2.6} cy={y - 2.8} r="2.4" fill="#fff" opacity=".6" />
        </g>
      ))}
      {lit && [[70, 92], [128, 96], [58, 140], [114, 138], [150, 142], [40, 184], [78, 182], [122, 184], [162, 188]].map(([x, y], k) => (
        <circle key={k} className="twinkle" cx={x} cy={y} r="3" fill="#ffe08a" style={{ animationDelay: `${(k % 4) * 0.35}s` }} />
      ))}
      <polygon className={lit ? 'twinkle' : ''} points="100,2 106,20 126,20 110,31 116,50 100,39 84,50 90,31 74,20 94,20" fill="url(#tr-star)" />
    </svg>
  );
}

function Santa() {
  return (
    <svg viewBox="-8 0 176 256" className="block h-auto w-[136px] sm:w-[176px]" role="img" aria-label={`Cana, the ${STORE_NAME} Santa`}>
      <defs>
        <linearGradient id="sc-coat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#951a20" /><stop offset=".45" stopColor="#d23a3f" /><stop offset="1" stopColor="#a31d24" /></linearGradient>
        <linearGradient id="sc-dark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7b1519" /><stop offset=".5" stopColor="#a8242a" /><stop offset="1" stopColor="#7b1519" /></linearGradient>
        <linearGradient id="sc-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".24" /></linearGradient>
        <linearGradient id="sc-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e2ddd2" /></linearGradient>
        <linearGradient id="sc-beard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d9d4c8" /></linearGradient>
        <radialGradient id="sc-skin" cx=".42" cy=".38" r=".75"><stop offset="0" stopColor="#ffe3c8" /><stop offset="1" stopColor="#ebb48b" /></radialGradient>
        <linearGradient id="sc-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6dc8e" /><stop offset="1" stopColor="#b7872c" /></linearGradient>
        <linearGradient id="sc-boot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3b3836" /><stop offset="1" stopColor="#141312" /></linearGradient>
        <linearGradient id="sc-sack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d6b57e" /><stop offset="1" stopColor="#92703a" /></linearGradient>
        <radialGradient id="sc-sh"><stop offset="0" stopColor="#000" stopOpacity=".34" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      </defs>

      <ellipse cx="80" cy="250" rx="52" ry="7" fill="url(#sc-sh)" />

      {/* sack on his back */}
      <g className="mc-bob">
        <path d="M34 128 Q2 150 10 192 Q22 218 58 210 Q80 176 64 134 Z" fill="url(#sc-sack)" />
        <path d="M22 160 Q32 172 28 192 M40 150 Q46 170 42 196" stroke="#7a5a2a" strokeWidth="1.6" fill="none" opacity=".45" strokeDasharray="3 4" />
        <path d="M30 128 Q48 118 68 132" stroke="#7a5a2a" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M34 128 Q36 110 48 106 Q60 112 64 130" fill="#b8935a" />
        <g transform="rotate(-12 48 104)"><rect x="39" y="92" width="19" height="19" rx="2" fill="#a4161a" /><rect x="46" y="92" width="5" height="19" fill="url(#sc-gold)" /><rect x="39" y="99" width="19" height="5" fill="url(#sc-gold)" /></g>
      </g>

      {/* back arm */}
      <g className="arm arm-b" style={{ transformOrigin: '56px 122px' }}>
        <path d="M44 118 Q56 110 68 120 L70 160 Q56 168 44 160 Z" fill="url(#sc-dark)" />
        <rect x="42" y="155" width="28" height="12" rx="6" fill="url(#sc-fur)" />
        <ellipse cx="56" cy="177" rx="9.5" ry="10" fill="url(#sc-boot)" />
      </g>

      {/* legs: thigh pivots at the hip, calf pivots at the knee */}
      <g className="leg leg-b" style={{ transformOrigin: '98px 176px' }}>
        <rect x="87" y="168" width="22" height="42" rx="10" fill="url(#sc-dark)" />
        <g className="calf" style={{ transformOrigin: '98px 206px' }}>
          <rect x="88" y="204" width="20" height="30" rx="9" fill="url(#sc-dark)" />
          <path d="M86 224 H110 V240 H124 Q130 240 130 247 V250 H82 Q79 250 79 246 V230 Q79 224 86 224Z" fill="url(#sc-boot)" />
          <rect x="84" y="219" width="28" height="8" rx="4" fill="url(#sc-fur)" />
          <path d="M92 236 H118" stroke="#fff" strokeWidth="1.4" opacity=".16" strokeLinecap="round" />
        </g>
      </g>
      <g className="leg leg-a" style={{ transformOrigin: '66px 176px' }}>
        <rect x="55" y="168" width="22" height="42" rx="10" fill="url(#sc-coat)" />
        <g className="calf" style={{ transformOrigin: '66px 206px' }}>
          <rect x="56" y="204" width="20" height="30" rx="9" fill="url(#sc-coat)" />
          <path d="M54 224 H78 V240 H92 Q98 240 98 247 V250 H50 Q47 250 47 246 V230 Q47 224 54 224Z" fill="url(#sc-boot)" />
          <rect x="52" y="219" width="28" height="8" rx="4" fill="url(#sc-fur)" />
          <path d="M60 236 H86" stroke="#fff" strokeWidth="1.4" opacity=".16" strokeLinecap="round" />
        </g>
      </g>

      <g className="mc-bob">
        {/* coat */}
        <path d="M34 128 Q80 104 126 128 L136 204 Q80 218 24 204 Z" fill="url(#sc-coat)" />
        <path d="M34 128 Q80 104 126 128 L136 204 Q80 218 24 204 Z" fill="url(#sc-shade)" />
        <path d="M50 150 Q57 174 47 198 M112 150 Q105 174 114 198" stroke="#7d1216" strokeWidth="2" fill="none" opacity=".32" strokeLinecap="round" />
        <path d="M74 118 H86 L89 210 Q80 212 71 210 Z" fill="url(#sc-fur)" />
        <path d="M22 198 Q80 216 138 198 L141 214 Q80 234 19 214 Z" fill="url(#sc-fur)" />
        <rect x="30" y="156" width="100" height="14" fill="#1b1918" />
        <rect x="30" y="156" width="100" height="3" fill="#fff" opacity=".12" />
        <rect x="65" y="151" width="30" height="24" rx="4" fill="url(#sc-gold)" />
        <rect x="72" y="158" width="16" height="10" rx="2" fill="#1b1918" />
        {/* brand mark */}
        <rect x="45" y="134" width="11" height="11" transform="rotate(45 50.5 139.5)" fill="url(#sc-gold)" />

        {/* head */}
        <g className="mc-head" style={{ transformOrigin: '80px 110px' }}>
          <ellipse cx="80" cy="118" rx="35" ry="11" fill="url(#sc-fur)" />
          <ellipse cx="52" cy="84" rx="5" ry="8" fill="#e9b189" />
          <ellipse cx="108" cy="84" rx="5" ry="8" fill="#e9b189" />
          <ellipse cx="80" cy="82" rx="28" ry="30" fill="url(#sc-skin)" />
          <circle cx="62" cy="91" r="6.5" fill="#ef8a84" opacity=".42" />
          <circle cx="98" cy="91" r="6.5" fill="#ef8a84" opacity=".42" />
          {/* beard, moustache */}
          <path d="M53 88 Q47 130 80 152 Q113 130 107 88 Q98 108 80 106 Q62 108 53 88Z" fill="url(#sc-beard)" />
          <path d="M64 114 Q70 132 80 144 M96 114 Q90 132 80 144 M80 112 V146" stroke="#cfc9bb" strokeWidth="1.4" fill="none" opacity=".7" strokeLinecap="round" />
          <path d="M73 105 Q80 111 87 105" stroke="#a8453f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M80 91 Q66 84 54 95 Q59 106 74 101 Q80 99 80 99 Q80 99 86 101 Q101 106 106 95 Q94 84 80 91Z" fill="url(#sc-beard)" />
          <path d="M60 97 Q68 96 76 99 M100 97 Q92 96 84 99" stroke="#d9d4c8" strokeWidth="1.2" fill="none" opacity=".8" />
          {/* nose */}
          <ellipse cx="80" cy="87" rx="7.5" ry="6.2" fill="#ee9d88" />
          <ellipse cx="78" cy="85" rx="2.3" ry="1.6" fill="#fff" opacity=".45" />
          {/* eyes */}
          <g className="eye"><ellipse cx="69" cy="76" rx="5" ry="3.9" fill="#fff" /><circle cx="69.6" cy="76" r="2.8" fill="#2f6aa0" /><circle cx="69.6" cy="76" r="1.3" fill="#10161f" /><circle cx="70.4" cy="75" r=".9" fill="#fff" /></g>
          <g className="eye"><ellipse cx="91" cy="76" rx="5" ry="3.9" fill="#fff" /><circle cx="91.6" cy="76" r="2.8" fill="#2f6aa0" /><circle cx="91.6" cy="76" r="1.3" fill="#10161f" /><circle cx="92.4" cy="75" r=".9" fill="#fff" /></g>
          <path d="M61 68 Q69 62 77 67 M83 67 Q91 62 99 68" stroke="#fff" strokeWidth="4.6" fill="none" strokeLinecap="round" />
          {/* hat */}
          <path d="M52 52 C52 22 70 8 90 10 C106 12 112 28 112 52 Z" fill="url(#sc-coat)" />
          <path d="M96 12 C118 10 132 26 131 46 C125 36 114 32 106 36 Z" fill="url(#sc-dark)" />
          <rect x="47" y="44" width="68" height="15" rx="7.5" fill="url(#sc-fur)" />
          <g className="pom" style={{ transformOrigin: '128px 40px' }}><circle cx="131" cy="52" r="9.5" fill="url(#sc-fur)" /></g>
        </g>

        {/* front arm (the working arm) */}
        <g className="arm arm-f" style={{ transformOrigin: '108px 122px' }}>
          <path d="M96 118 Q109 110 122 120 L122 160 Q109 168 96 160 Z" fill="url(#sc-coat)" />
          <rect x="94" y="155" width="30" height="12" rx="6" fill="url(#sc-fur)" />
          <ellipse cx="109" cy="177" rx="9.5" ry="10" fill="url(#sc-boot)" />
          <ellipse cx="117" cy="172" rx="3.4" ry="5.4" fill="url(#sc-boot)" transform="rotate(-18 117 172)" />
          {/* things he can be holding */}
          <g className="it it-bell" transform="rotate(74 109 177)">
            <g className="bell-swing" style={{ transformOrigin: '109px 177px' }}>
              <path d="M109 177 V183" stroke="#8a6a2a" strokeWidth="2" />
              <path d="M99 198 Q99 184 109 184 Q119 184 119 198 Z" fill="url(#sc-gold)" />
              <rect x="97" y="197" width="24" height="3.5" rx="1.7" fill="#b7872c" />
              <circle cx="109" cy="203.5" r="2.8" fill="#6b4a14" />
            </g>
          </g>
          <g className="it it-gift"><rect x="112" y="160" width="17" height="17" rx="2" fill="#1f3d2f" /><rect x="119" y="160" width="4" height="17" fill="#e3cfa6" /></g>
          <g className="it it-orn"><circle cx="112" cy="172" r="6.4" fill="#c1272d" /><circle cx="110" cy="170" r="1.9" fill="#fff" opacity=".6" /></g>
        </g>
      </g>
    </svg>
  );
}

function Scene() {
  const pines = [[70, 1], [128, 0.75], [905, 0.9], [962, 1.05], [330, 0.55], [452, 0.5]];
  return (
    <svg viewBox="0 0 1000 380" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <path d="M0 296 Q180 226 400 288 T780 268 T1000 296 V380 H0Z" fill="#ffffff" opacity=".75" />
      {pines.map(([x, s], k) => (
        <g key={k} transform={`translate(${x} ${326 - 96 * s}) scale(${s})`}>
          <polygon points="0,0 26,46 -26,46" fill="#2d5a44" /><polygon points="0,26 34,78 -34,78" fill="#1f3d2f" /><polygon points="0,56 42,110 -42,110" fill="#2d5a44" />
          <path d="M-9 14 L0 0 L9 14 Q0 18 -9 14Z M-13 40 L0 26 L13 40 Q0 45 -13 40Z" fill="#fff" opacity=".9" />
        </g>
      ))}
      <path d="M0 330 Q250 300 500 326 T1000 318 V380 H0Z" fill="#ffffff" />
      {[[120, 90], [300, 50], [520, 110], [740, 70], [880, 130], [60, 160]].map(([x, y], k) => (
        <circle key={k} className="twinkle" cx={x} cy={y} r="2.4" fill="#b8935a" style={{ animationDelay: `${k * 0.4}s` }} />
      ))}
    </svg>
  );
}

const CONFETTI = Array.from({ length: 16 }, (_, k) => ({
  dx: `${Math.cos(k * 0.7) * (40 + (k % 4) * 14)}px`,
  dy: `${-30 - ((k * 13) % 70)}px`,
  r: `${(k * 53) % 360}deg`,
  c: ['#a4161a', '#1f3d2f', '#b8935a', '#e3cfa6', '#f08f8a'][k % 5],
}));

/* ───────────── component ───────────── */
export default function Mascot({ products = [] }) {
  const stage = useRef(null);
  const mover = useRef(null);
  const root = useRef(null);      // the flipped `.mc` element (also carries data-s)
  const bubbleEl = useRef(null);
  const api = useRef({});
  const productsRef = useRef(products);
  const pick = useRef(0);
  const nextId = useRef(0);
  const cardOpen = useRef(false);
  const bubbleW = useRef(190);

  const [bubble, setBubble] = useState(PHRASES[0]);
  const [gifts, setGifts] = useState([]);
  const [card, setCard] = useState(null);
  const [orn, setOrn] = useState(0);

  useEffect(() => { productsRef.current = products; }, [products]);
  useEffect(() => { cardOpen.current = Boolean(card); }, [card]);
  useEffect(() => { if (bubbleEl.current) bubbleW.current = bubbleEl.current.offsetWidth; }, [bubble]);

  /* movement + behaviour loop */
  useEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = { x: 0, tx: null, dir: 1, mode: 'idle', until: 0, w: 800, cw: 176, plan: null };
    let raf = 0; let last = 0; let running = false; let phraseTimer = 0;
    let timers = [];
    const later = (fn, ms) => { const id = window.setTimeout(fn, ms); timers.push(id); };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

    const sc = () => S.cw / UNITS_W;
    const treeW = () => clamp(S.w * 0.18, 110, 170);
    const treeCenter = () => S.w * TREE_AT;

    const measure = () => {
      S.w = el.clientWidth;
      S.cw = mover.current ? mover.current.offsetWidth : 176;
      S.x = clamp(S.x, 4, Math.max(4, S.w - S.cw - 4));
      draw();
    };
    const setMode = (m) => { S.mode = m; if (root.current) root.current.dataset.s = m; };
    function draw() {
      if (!mover.current) return;
      mover.current.style.transform = `translate3d(${S.x}px,0,0)`;
      if (root.current) root.current.style.transform = `scaleX(${S.dir})`;
      if (bubbleEl.current) {
        const cx = S.x + S.cw / 2; const half = bubbleW.current / 2;
        const shift = cx - half < 8 ? 8 - (cx - half) : cx + half > S.w - 8 ? S.w - 8 - (cx + half) : 0;
        bubbleEl.current.style.transform = `translateX(${shift}px)`;
      }
    }
    const bounds = () => [4, Math.max(4, S.w - S.cw - 4)];
    const settle = (t) => { setMode('idle'); S.until = t + 1500 + Math.random() * 2200; };
    const walkTo = (x) => {
      const [a, b] = bounds();
      S.tx = clamp(x, a, b);
      if (Math.abs(S.tx - S.x) < 3) { S.tx = null; return false; }
      S.dir = S.tx > S.x ? 1 : -1;
      if (reduce) { S.x = S.tx; S.tx = null; draw(); return false; } // no walking animation for reduced-motion users
      setMode('walk');
      return true;
    };

    /* ----- activities ----- */
    const wander = () => {
      const [a, b] = bounds();
      let t = a + Math.random() * (b - a);
      if (Math.abs(t - S.x) < 140) t = S.x < (a + b) / 2 ? b - Math.random() * 90 : a + Math.random() * 90;
      walkTo(t);
    };
    const wave = (t) => { setMode('wave'); S.until = t + 2400; setBubble('Hello there! 👋'); };
    const bell = (t) => { setMode('bell'); S.until = t + 2600; setBubble('Ding-ding! Jingle bells! 🔔'); };
    const decorate = (t) => {
      S.dir = 1; draw();                       // face the tree
      setMode('decorate'); S.until = t + 2900;
      setBubble('Let me hang another ornament… ✨');
      [820, 1760, 2700].forEach((ms) => later(() => {
        setOrn((n) => {
          const next = Math.min(ORNAMENTS, n + 1);
          if (next === ORNAMENTS && n !== ORNAMENTS) {
            setBubble('The tree looks beautiful! 🎄');
            later(() => setOrn(0), 15000);      // start over after a while
          }
          return next;
        });
      }, ms));
    };
    const goDecorate = () => {
      const target = treeCenter() - treeW() * 0.34 - sc() * 124;
      S.plan = 'decorate';
      if (!walkTo(target)) { S.plan = null; decorate(performance.now()); }
    };
    const give = () => {
      if (S.mode === 'give') return;
      clearTimers(); S.plan = null; S.tx = null;
      setMode('give'); S.until = performance.now() + 1150;
      setBubble('Ho ho ho! A gift for you! 🎁');
      draw();
      later(spawn, 430);
    };
    function spawn() {
      const k = sc();
      const handX = S.x + (S.dir > 0 ? HAND_X + 8 : UNITS_W - (HAND_X + 8)) * k;
      const handH = HAND_UP * k;
      const land = clamp(handX + S.dir * (46 + Math.random() * 70), 24, S.w - 68);
      const id = ++nextId.current;
      setGifts((g) => [...g.slice(-2), { id, x: land - 22, ci: id, h: handH, dx: handX - land, open: false }]);
    }
    const chooseNext = (t) => {
      const r = Math.random();
      if (r < 0.3) wander();
      else if (r < 0.5) wave(t);
      else if (r < 0.68) bell(t);
      else goDecorate();
    };

    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (S.mode === 'walk' && S.tx !== null) {
        const step = Math.sign(S.tx - S.x) * SPEED * dt;
        if (Math.abs(S.tx - S.x) <= Math.abs(step)) {
          S.x = S.tx; S.tx = null;
          if (S.plan === 'decorate') { S.plan = null; decorate(t); } else settle(t);
        } else S.x += step;
        draw();
      } else if (S.mode !== 'idle' && S.mode !== 'walk') {
        if (t > S.until) settle(t);            // wave / bell / give / decorate finished
      } else if (S.mode === 'idle' && t > S.until && !reduce && !cardOpen.current) {
        chooseNext(t);
      }
    };
    const start = () => { if (running) return; running = true; last = 0; el.dataset.live = 'true'; raf = requestAnimationFrame(tick); };
    const stop = () => { running = false; el.dataset.live = 'false'; cancelAnimationFrame(raf); };

    api.current = {
      give,
      walkToStage: (clientX) => {
        const r = el.getBoundingClientRect();
        clearTimers(); S.plan = null;
        if (S.mode !== 'walk') setMode('idle');
        walkTo(clientX - r.left - S.cw / 2);
        S.until = performance.now() + 2500;
      },
    };

    S.x = Math.max(4, (el.clientWidth - 176) * 0.3);
    measure();
    S.until = performance.now() + 1500;
    const ro = new ResizeObserver(measure); ro.observe(el);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.15 });
    io.observe(el);

    // rotate the speech bubble while Cana is just standing around
    phraseTimer = window.setInterval(() => {
      if (S.mode === 'idle') setBubble((b) => (PHRASES.includes(b) ? PHRASES[(PHRASES.indexOf(b) + 1) % PHRASES.length] : PHRASES[0]));
    }, 7000);

    return () => { stop(); io.disconnect(); ro.disconnect(); clearInterval(phraseTimer); clearTimers(); };
  }, []);

  /* gifts */
  const openGift = (g) => {
    if (g.open) return;
    setGifts((all) => all.map((x) => (x.id === g.id ? { ...x, open: true } : x)));
    const list = productsRef.current;
    const product = list.length ? list[pick.current++ % list.length] : null;
    setTimeout(() => setCard({ id: g.id, product }), 520);
  };
  const closeCard = () => {
    setGifts((all) => all.filter((x) => x.id !== card?.id));
    setCard(null);
    setBubble('Hope you like it! Want another? 🎅');
  };

  return (
    <div className="relative mx-auto mt-10 w-full max-w-5xl">
      <div ref={stage} data-live="false" onClick={(e) => { if (!e.target.closest('[data-stop]')) api.current.walkToStage?.(e.clientX); }}
        className="relative h-[310px] cursor-pointer select-none overflow-hidden rounded-[28px] bg-gradient-to-b from-[#dbe6f2] via-[#eef2f6] to-[#fbfaf8] ring-1 ring-black/5 sm:h-[390px]"
        role="group" aria-label={`Interactive scene: Cana the ${STORE_NAME} Santa walks around, decorates a tree and hands out gifts`}>
        <Scene />

        {/* the tree Cana decorates */}
        <div className="pointer-events-none absolute" style={{ left: `${TREE_AT * 100}%`, bottom: GROUND - 6, width: 'clamp(110px, 18%, 170px)', transform: 'translateX(-50%)' }}>
          <Tree count={orn} />
        </div>

        {/* Cana */}
        <div ref={mover} className="absolute left-0 will-change-transform" style={{ bottom: GROUND - 4 }}>
          <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2" aria-hidden="true">
            <div ref={bubbleEl} className="relative w-max max-w-[200px] rounded-2xl bg-white px-3.5 py-2 text-center text-[13px] leading-snug text-slate-800 shadow-lg">
              <span key={bubble} className="rise inline-block">{bubble}</span>
            </div>
          </div>
          <div ref={root} className="mc" data-s="idle">
            <button data-stop onClick={() => api.current.give?.()} className="block cursor-pointer bg-transparent p-0" aria-label="Cana the Santa — click for a gift">
              <Santa />
            </button>
          </div>
        </div>

        {/* gifts on the snow */}
        {gifts.map((g) => (
          <div key={g.id} className="gift-x absolute z-[5]" style={{ left: g.x, bottom: GROUND - 4, '--dx': `${g.dx}px`, '--h': `${g.h}px` }}>
            <div className="gift-y relative">
              <button data-stop onClick={() => openGift(g)} aria-label="Open the gift"
                className={`block cursor-pointer bg-transparent p-0 transition-transform duration-200 ${g.open ? '' : 'hover:-rotate-6 hover:scale-110'}`}>
                <GiftSvg i={g.ci} open={g.open} />
              </button>
              {g.open && (
                <span className="confetti pointer-events-none absolute inset-0" aria-hidden="true">
                  {CONFETTI.map((c, k) => <i key={k} style={{ '--dx': c.dx, '--dy': c.dy, '--r': c.r, background: c.c }} />)}
                </span>
              )}
            </div>
          </div>
        ))}

        {/* what was inside the gift */}
        {card && (
          <div data-stop className="absolute inset-0 z-20 flex items-center justify-center bg-black/25 p-4" onClick={closeCard}>
            <div role="dialog" aria-label="Your gift" onClick={(e) => e.stopPropagation()} className="rise relative w-full max-w-[320px] rounded-2xl bg-white p-5 text-center shadow-2xl">
              <button onClick={closeCard} aria-label="Close" className="absolute right-3 top-3 cursor-pointer text-slate-400 hover:text-slate-900"><X size={18} /></button>
              <p className="eyebrow !text-indigo-600">A gift idea from Cana</p>
              {card.product ? (
                <>
                  <img src={thumb(card.product.image_url, 400) || FALLBACK_IMG} alt="" referrerPolicy="no-referrer" decoding="async"
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }}
                    className="mx-auto mt-3 h-36 w-28 bg-slate-100 object-cover" />
                  <p className="mt-3 text-lg leading-tight text-slate-900">{card.product.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{card.product.dealer_name && <>by {card.product.dealer_name} · </>}{money(card.product.price)}</p>
                  <Link to={`/products/${card.product.id}`} className="btn-primary mt-4 !py-2.5">See this gift</Link>
                </>
              ) : (
                <>
                  <p className="mt-4 text-lg text-slate-900">Something special is on its way!</p>
                  <p className="mt-1 text-xs text-slate-500">Our collection is being prepared. Have a look around.</p>
                  <Link to="/shop" className="btn-primary mt-4 !py-2.5">Browse the shop</Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-col items-center gap-2">
        <button onClick={() => api.current.give?.()} className="btn-primary"><Gift size={16} /> Get a gift from Cana</button>
        <p className="text-xs text-slate-500">Tap anywhere in the scene and Cana will walk there.</p>
      </div>
    </div>
  );
}
