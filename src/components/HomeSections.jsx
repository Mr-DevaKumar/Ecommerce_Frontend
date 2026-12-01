import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import Reveal from './Reveal';
import { Bauble, GiftBox, StarShape, CandyCane, Bell, Holly, DeptIcon } from './Ornaments';
import { img } from '../lib/images';
import { money, FALLBACK_IMG } from '../lib/format';
import { nextChristmas, useCountdown, useInterval } from '../lib/hooks';

/* ───────── infinite marquee (pauses on hover) ───────── */
export function Marquee({ items, speed = 40, className = '', itemClass = '' }) {
  const row = [...items, ...items];
  return (
    <div className={`marquee overflow-hidden ${className}`} aria-hidden="true">
      <div className="marquee-track" style={{ '--speed': `${speed}s` }}>
        {row.map((t, i) => <span key={i} className={`shrink-0 ${itemClass}`}>{t}</span>)}
      </div>
    </div>
  );
}

/* ───────── shop by department ───────── */
export function Departments({ cats }) {
  if (!cats.length) return null;
  return (
    <section className="container-luxe pt-20">
      <Reveal><h2 className="text-center text-xl font-normal sm:text-2xl">Shop by Department</h2></Reveal>
      <div className="mt-9 flex flex-wrap justify-center gap-x-8 gap-y-8 sm:gap-x-14">
        {cats.map((c, i) => (
          <Reveal key={c.name} delay={i * 70}>
            <Link to={`/shop?category=${encodeURIComponent(c.name)}`} className="group flex w-24 flex-col items-center gap-3 sm:w-28">
              <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-sand transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-xl sm:h-28 sm:w-28">
                {c.image
                  ? <img src={c.image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  : <DeptIcon name={c.name} className="h-14 w-14 transition duration-500 group-hover:scale-110 group-hover:rotate-6" />}
              </span>
              <span className="text-center text-[13px] text-slate-700 transition group-hover:text-indigo-600">{c.name}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────── sale banner with live countdown ───────── */
function Unit({ v, label }) {
  return (
    <div className="text-center">
      <p key={v} className="tick text-3xl font-light tabular-nums sm:text-4xl">{String(v).padStart(2, '0')}</p>
      <p className="mt-1 text-[8px] uppercase tracking-[0.18em] text-white/70">{label}</p>
    </div>
  );
}

export function SaleBanner() {
  const [target] = useState(() => nextChristmas());
  const t = useCountdown(target);
  return (
    <section className="container-luxe pt-24">
      <Reveal zoom className="grid overflow-hidden md:grid-cols-[1.45fr_1fr]">
        <div className="group relative min-h-[300px] overflow-hidden">
          <img src={img('sale')} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] transform-gpu group-hover:scale-105" />
        </div>
        <div className="flex flex-col justify-between bg-wine p-8 text-white sm:p-10">
          <div>
            <h2 className="text-5xl font-normal !text-white">Sale</h2>
            <p className="mt-6 max-w-xs text-[13px] leading-relaxed text-white/85">Discover a curated selection of festive pieces at joyful prices. From sparkling décor to gifts worth unwrapping, find the perfect addition to your Christmas.</p>
            <Link to="/shop?sale=1" className="link-under mt-6 !text-white">Shop the Sale</Link>
          </div>
          <div className="mt-10 flex items-end gap-3">
            <Unit v={t.days} label="Days" /><span className="pb-4 text-2xl text-white/50">:</span>
            <Unit v={t.hours} label="Hours" /><span className="pb-4 text-2xl text-white/50">:</span>
            <Unit v={t.mins} label="Min" /><span className="pb-4 text-2xl text-white/50">:</span>
            <Unit v={t.secs} label="Sec" />
          </div>
          <p className="mt-3 text-[11px] text-white/60">until Christmas Day</p>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────── shop the room (hotspots) ───────── */
export function ShopTheRoom({ products }) {
  const [open, setOpen] = useState(null);
  const spots = [
    { x: 18, y: 76, label: 'Festive décor', to: '/shop?sort=newest' },
    { x: 49, y: 56, label: 'The living room', to: '/shop' },
    { x: 71, y: 38, label: 'Warm lights', to: '/shop?search=light' },
    { x: 86, y: 78, label: 'Gifts & more', to: '/shop?search=gift' },
  ].map((s, i) => ({ ...s, p: products[i] }));

  return (
    <section className="cv mt-24 bg-sand py-16">
      <div className="container-luxe">
        <Reveal><h2 className="text-center text-xl font-normal">Shop the room</h2></Reveal>
        <Reveal zoom delay={100} className="relative mt-8 overflow-hidden">
          <img src={img('shop-room')} alt="A decorated Christmas living room" loading="lazy" className="aspect-[16/8] w-full object-cover" />
          {spots.map((s, i) => (
            <div key={s.label} className="absolute" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
              <button onClick={() => setOpen(open === i ? null : i)} aria-label={s.label} aria-expanded={open === i}
                className="relative flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white shadow-lg transition hover:scale-125">
                <span className="ping-ring absolute inset-0 rounded-full bg-white" />
                <span className="relative h-2 w-2 rounded-full bg-slate-800" />
              </button>
              {open === i && (
                <div className="rise absolute left-1/2 top-4 z-10 w-52 -translate-x-1/2 rounded-xl bg-white p-3 text-left shadow-2xl">
                  {s.p ? (
                    <Link to={`/products/${s.p.id}`} className="flex items-center gap-3">
                      <img src={s.p.image_url || FALLBACK_IMG} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }} className="h-14 w-12 shrink-0 bg-slate-100 object-cover" />
                      <span className="min-w-0"><span className="block truncate text-[10px] uppercase tracking-wider text-slate-400">{s.p.dealer_name}</span><span className="block truncate text-sm text-slate-900">{s.p.name}</span><span className="text-sm text-slate-600">{money(s.p.price)}</span></span>
                    </Link>
                  ) : (
                    <Link to={s.to} className="block text-sm text-slate-900">{s.label}<span className="mt-1 block text-xs text-slate-500 underline">Shop now</span></Link>
                  )}
                </div>
              )}
            </div>
          ))}
        </Reveal>
        <div className="mt-6 text-center"><Link to="/shop" className="link-under text-xs">See all inspirations</Link></div>
      </div>
    </section>
  );
}

/* ───────── centre-stage inspiration carousel ───────── */
const GALLERY = ['gal-1', 'gal-2', 'gal-3', 'gal-4', 'gal-5', 'gal-6'];

export function InspirationCarousel({ products }) {
  const [c, setC] = useState(2);
  const [paused, setPaused] = useState(false);
  const n = GALLERY.length;
  useInterval(() => setC((v) => (v + 1) % n), paused ? null : 4200);
  const p = products.length ? products[c % products.length] : null;
  const rel = (i) => { let d = i - c; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; };

  return (
    <section id="inspiration" className="pt-24" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <Reveal><h2 className="text-center text-xl font-normal">Festive Inspiration</h2></Reveal>
      <div className="relative mx-auto mt-10 h-[420px] max-w-[1400px] overflow-hidden sm:h-[500px]">
        {GALLERY.map((g, i) => {
          const d = rel(i);
          const active = d === 0;
          const hidden = Math.abs(d) > 2;
          return (
            // fixed-size cards animated with transform + opacity only (no layout work per frame)
            <button key={g} onClick={() => setC(i)} aria-label={`Show inspiration ${i + 1}`}
              className="absolute left-1/2 top-0 cursor-pointer overflow-hidden will-change-transform"
              style={{
                width: 'min(46vw, 250px)', height: 'min(88vw, 400px)', transformOrigin: '50% 0',
                transform: `translateX(calc(-50% + ${d} * min(50vw, 275px))) translateY(${active ? '0px' : 'min(9vw, 45px)'}) scale(${active ? 1 : 0.775})`,
                opacity: hidden ? 0 : active ? 1 : 0.88, zIndex: 10 - Math.abs(d), pointerEvents: hidden ? 'none' : 'auto',
                transition: 'transform .8s cubic-bezier(.2,.7,.2,1), opacity .8s ease',
              }}>
              <img src={img(g)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </button>
          );
        })}
        {p && (
          <Link to={`/products/${p.id}`} key={p.id} className="rise absolute bottom-0 left-1/2 z-20 flex w-[min(46vw,250px)] -translate-x-1/2 items-center gap-3 bg-white p-2.5 shadow-xl">
            <img src={p.image_url || FALLBACK_IMG} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }} className="h-12 w-10 shrink-0 bg-slate-100 object-cover" />
            <span className="min-w-0 text-left"><span className="block truncate text-[9px] uppercase tracking-wider text-slate-400">{p.dealer_name}</span><span className="block truncate text-xs text-slate-900">{p.name}</span><span className="text-xs text-slate-600">{money(p.price)}</span></span>
          </Link>
        )}
      </div>
      <div className="mt-6 flex justify-center gap-2">
        {GALLERY.map((g, i) => <button key={g} onClick={() => setC(i)} aria-label={`Go to ${i + 1}`} className={`h-1.5 cursor-pointer rounded-full transition-all duration-500 ${i === c ? 'w-6 bg-slate-800' : 'w-1.5 bg-slate-300'}`} />)}
      </div>
    </section>
  );
}

/* ───────── floating parallax objects around a big heading ───────── */
const OBJECTS = [
  { C: Bauble, p: { color: '#a4161a' }, x: 4, y: 10, s: 84, k: 0.1, t: 7 },
  { C: GiftBox, p: { color: '#1f3d2f' }, x: 9, y: 66, s: 96, k: -0.07, t: 8 },
  { C: StarShape, p: {}, x: 17, y: 4, s: 52, k: 0.14, t: 5 },
  { C: CandyCane, p: {}, x: 1, y: 42, s: 56, k: 0.06, t: 9 },
  { C: Bell, p: {}, x: 86, y: 8, s: 80, k: -0.1, t: 7 },
  { C: Bauble, p: { color: '#1f3d2f' }, x: 90, y: 46, s: 90, k: 0.08, t: 8 },
  { C: Holly, p: {}, x: 82, y: 76, s: 100, k: -0.06, t: 6 },
  { C: GiftBox, p: { color: '#a4161a', ribbon: '#e3cfa6' }, x: 76, y: 2, s: 64, k: 0.12, t: 7 },
  { C: StarShape, p: { color: '#b8935a' }, x: 94, y: 78, s: 34, k: -0.14, t: 4 },
];

export function FloatingInspiration() {
  const wrap = useRef(null);
  const nodes = useRef([]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;
    const el = wrap.current;
    if (!el) return undefined;
    let raf = 0;
    let live = false;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2 - window.innerHeight / 2; // 0 when centered
      nodes.current.forEach((n, i) => { if (n) n.style.transform = `translate3d(0, ${mid * OBJECTS[i].k}px, 0)`; });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const start = () => {
      if (live) return;
      live = true; el.dataset.live = 'true'; update();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
    };
    const stop = () => {
      if (!live) return;
      live = false; el.dataset.live = 'false';
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    // only do any scroll work while this section is actually near the screen
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: '150px 0px' });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
  }, []);

  return (
    <section ref={wrap} className="relative mt-24 overflow-hidden py-28 text-center sm:py-36">
      {OBJECTS.map(({ C, p, x, y, s, t }, i) => (
        <div key={i} ref={(el) => { nodes.current[i] = el; }} className="pointer-events-none absolute will-change-transform max-md:opacity-40" style={{ left: `${x}%`, top: `${y}%`, width: s }}>
          <div className="float" style={{ '--t': `${t}s`, '--r': `${(i % 3 - 1) * 8}deg` }}><C {...p} className="w-full drop-shadow-xl" /></div>
        </div>
      ))}
      <Reveal className="relative">
        <p className="eyebrow">Get creative with us</p>
        <h2 className="mx-auto mt-5 max-w-4xl text-[2.6rem] font-normal leading-[1.02] tracking-tight sm:text-7xl lg:text-8xl">Make this Christmas unforgettable</h2>
        <Link to="/shop" className="btn-ghost mt-9 !border-slate-300 !px-6 !py-2 text-xs">See more</Link>
        <ChevronDown className="mx-auto mt-12 animate-bounce text-slate-400" size={22} />
      </Reveal>
    </section>
  );
}

/* ───────── quote slider ───────── */
const QUOTES = [
  ['Christmas is the season for kindling the fire of hospitality in the hall, the genial flame of charity in the heart.', 'Washington Irving'],
  ['I will honour Christmas in my heart, and try to keep it all the year.', 'Charles Dickens, A Christmas Carol'],
  ['Christmas, children, is not a date. It is a state of mind.', 'Mary Ellen Chase'],
];

export function QuoteSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useInterval(() => setI((v) => (v + 1) % QUOTES.length), paused ? null : 6000);
  return (
    <section className="cv container-luxe pt-24 text-center" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <Reveal>
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center"><Holly className="w-14" /></div>
        <div className="relative mx-auto h-28 max-w-2xl sm:h-24">
          {QUOTES.map(([q, a], k) => (
            <figure key={a} className={`absolute inset-0 transition-all duration-700 ${k === i ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`} aria-hidden={k !== i}>
              <blockquote className="text-[17px] italic leading-relaxed text-slate-800">{q}</blockquote>
              <figcaption className="mt-3 text-xs text-slate-500">— {a}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-center gap-3">
          <button onClick={() => setI((i + QUOTES.length - 1) % QUOTES.length)} aria-label="Previous quote" className="cursor-pointer text-slate-400 transition hover:text-slate-900"><ChevronLeft size={16} /></button>
          {QUOTES.map(([, a], k) => <button key={a} onClick={() => setI(k)} aria-label={`Quote ${k + 1}`} className={`h-1.5 cursor-pointer rounded-full transition-all duration-500 ${k === i ? 'w-6 bg-slate-800' : 'w-1.5 bg-slate-300'}`} />)}
          <button onClick={() => setI((i + 1) % QUOTES.length)} aria-label="Next quote" className="cursor-pointer text-slate-400 transition hover:text-slate-900"><ChevronRight size={16} /></button>
        </div>
      </Reveal>
    </section>
  );
}
