import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Gem, Plus, ShieldCheck, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { FALLBACK_IMG, money, thumb } from '../lib/format';
import { FREE_SHIPPING_ABOVE } from '../lib/pricing';
import { nextChristmas } from '../lib/hooks';
import { STORE_NAME } from '../lib/env';
import { Bauble, StarShape } from './Ornaments';

const SLIDE_MS = 6500;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * Modern split hero: headline + actions on the left, an arch-shaped photo stage on the right with
 * floating details (product card, spinning badge, ornaments) that drift with the mouse.
 * Everything animates with transform/opacity only and pauses while the hero is off-screen.
 */
export default function HeroSlider({ slides, product }) {
  const { add } = useCart();
  const [i, setI] = useState(0);
  const [onScreen, setOnScreen] = useState(true);
  const [added, setAdded] = useState(false);
  const [days] = useState(() => Math.ceil((nextChristmas().getTime() - Date.now()) / 86400000));
  const box = useRef(null);
  const stage = useRef(null);
  const touch = useRef(0);
  const raf = useRef(0);
  const fine = useRef(false);
  const n = slides.length;
  const go = (k) => setI((k + n) % n);

  // pause everything while the hero is scrolled out of view
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.15 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  // slides advance on their own; the timer restarts whenever the slide changes (keeps it in step with the progress bar)
  useEffect(() => {
    if (!onScreen) return undefined;
    const id = window.setTimeout(() => setI((v) => (v + 1) % n), SLIDE_MS);
    return () => clearTimeout(id);
  }, [i, onScreen, n]);

  // mouse parallax only on devices with a real pointer, and never for reduced-motion users
  useEffect(() => {
    fine.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);
  const onMove = (e) => {
    if (!fine.current || raf.current) return;
    const { clientX, clientY } = e;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      const el = stage.current; if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', clamp(((clientX - r.left) / r.width - 0.5) * 2, -1, 1).toFixed(3));
      el.style.setProperty('--my', clamp(((clientY - r.top) / r.height - 0.5) * 2, -1, 1).toFixed(3));
    });
  };
  const onLeave = () => { stage.current?.style.setProperty('--mx', '0'); stage.current?.style.setProperty('--my', '0'); };

  const onKey = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
  };
  const quickAdd = () => {
    if (!product) return;
    add(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const chip = days > 360 ? 'Merry Christmas! 🎄' : days <= 1 ? 'Christmas is tomorrow!' : `${days} days to Christmas`;

  return (
    <section ref={box} data-live={onScreen ? 'true' : 'false'} onMouseMove={onMove} onMouseLeave={onLeave}
      aria-roledescription="carousel" aria-label="Featured collections"
      className="relative overflow-hidden bg-[radial-gradient(60%_50%_at_88%_10%,rgba(164,22,26,0.08),transparent),radial-gradient(50%_45%_at_6%_96%,rgba(184,147,90,0.16),transparent)]">
      <div className="container-luxe grid items-center gap-10 py-8 sm:py-10 lg:min-h-[calc(100svh-150px)] lg:max-h-[860px] lg:grid-cols-[1.02fr_.98fr] lg:gap-4 lg:py-6">

        {/* ───────── left: words ───────── */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white py-2 pl-3.5 pr-4 text-[13px] text-slate-700 shadow-sm ring-1 ring-black/5">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="ping-ring absolute inset-0 rounded-full bg-indigo-500" />
              <span className="relative h-2 w-2 rounded-full bg-indigo-600" />
            </span>
            {chip}
          </div>

          <div className="mt-5 grid sm:mt-6">
            {slides.map((s, k) => (
              <div key={s.title} className={`hs-text col-start-1 row-start-1 ${k === i ? 'active' : ''}`} aria-hidden={k !== i}
                role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`}>
                <p className="hs-r eyebrow !text-indigo-600" style={{ '--i': 0 }}>{s.eyebrow}</p>
                <h2 className="mt-4 text-[clamp(2.6rem,5.8vw,5.7rem)] font-medium leading-[1.01] tracking-[-0.035em] text-slate-900">
                  <span className="hs-r block" style={{ '--i': 1 }}>{s.lead}</span>
                  <span className="hs-r relative inline-block text-indigo-600" style={{ '--i': 2 }}>
                    {s.accent}
                    <svg viewBox="0 0 240 14" preserveAspectRatio="none" aria-hidden="true" className="swoosh pointer-events-none absolute -bottom-1 left-0 h-[0.2em] w-full text-gold">
                      <path d="M3 9 C 50 2, 110 2, 165 6 S 215 10, 237 4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                    </svg>
                  </span>
                </h2>
                <p className="hs-r mt-7 max-w-md text-[17px] leading-relaxed text-slate-600" style={{ '--i': 3 }}>{s.text}</p>
                <div className="hs-r mt-8 flex flex-wrap items-center gap-3" style={{ '--i': 4 }}>
                  <Link to={s.to} tabIndex={k === i ? 0 : -1}
                    className="group/b inline-flex items-center gap-4 rounded-full bg-slate-800 py-2 pl-7 pr-2 text-[15px] font-medium text-white transition-colors duration-300 hover:bg-indigo-600">
                    {s.cta}
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover/b:translate-x-0.5">
                      <ArrowRight size={17} strokeWidth={1.8} />
                    </span>
                  </Link>
                  <Link to="/shop?sale=1" tabIndex={k === i ? 0 : -1}
                    className="hidden h-[52px] items-center rounded-full border border-slate-300 px-6 text-[15px] text-slate-800 transition duration-300 hover:border-slate-800 hover:bg-white sm:inline-flex">
                    Browse the sale
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <ul className="mt-9 hidden flex-wrap gap-x-6 gap-y-3 text-[13px] text-slate-600 sm:flex">
            <li className="flex items-center gap-2"><Truck size={16} strokeWidth={1.5} className="text-indigo-600" /> Free shipping over {money(FREE_SHIPPING_ABOVE)}</li>
            <li className="flex items-center gap-2"><ShieldCheck size={16} strokeWidth={1.5} className="text-indigo-600" /> Secure checkout</li>
            <li className="flex items-center gap-2"><Gem size={16} strokeWidth={1.5} className="text-indigo-600" /> Trusted dealers</li>
          </ul>

          {/* story-style progress: click a bar to jump */}
          <div className="mt-6 flex max-w-xs gap-2 sm:mt-8" role="tablist" aria-label="Slides">
            {slides.map((s, k) => (
              <button key={s.title} role="tab" aria-selected={k === i} aria-label={`Show slide ${k + 1}: ${s.title}`} onClick={() => go(k)}
                className="group/p flex h-6 flex-1 cursor-pointer items-center">
                <span className="block h-[3px] w-full overflow-hidden rounded-full bg-slate-300 transition-[height] duration-200 group-hover/p:h-[5px]">
                  <i key={k === i ? `${i}-${onScreen}` : k} className={`hs-bar-fill block h-full w-full rounded-full bg-slate-800 ${k === i ? 'run' : ''}`}
                    style={{ transform: k < i ? 'scaleX(1)' : k > i ? 'scaleX(0)' : undefined }} />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ───────── right: the photo stage ───────── */}
        <div ref={stage} tabIndex={0} onKeyDown={onKey}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); }}
          className="relative mx-auto h-[440px] w-full max-w-[560px] outline-offset-4 sm:h-[560px] lg:h-[min(660px,calc(100svh-200px))] lg:max-w-none">

          {/* thin gold arch behind the photo */}
          <div className="hs-par absolute inset-x-[11%] bottom-[1%] top-[3%] translate-x-5 rounded-b-[44px] rounded-t-[999px] border border-gold/70" style={{ '--px': -8, '--py': -6 }} aria-hidden="true" />

          {/* main arch photo (crossfades) */}
          <div className="hs-par absolute inset-x-[7%] bottom-[5%] top-0 overflow-hidden rounded-b-[44px] rounded-t-[999px] bg-slate-200 shadow-[0_34px_60px_-34px_rgba(61,26,34,0.55)]" style={{ '--px': 9, '--py': 6 }}>
            {slides.map((s, k) => (
              <div key={s.title} className={`hs-img ${k === i ? 'active' : ''}`} aria-hidden="true">
                <img src={s.image} alt="" draggable={false} fetchPriority={k === 0 ? 'high' : 'auto'} className="h-full w-full select-none object-cover" style={{ objectPosition: s.position || 'center' }} />
              </div>
            ))}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/5" />
          </div>

          {/* spinning badge */}
          <div className="hs-par absolute right-[0%] top-[7%] z-10" style={{ '--px': -15, '--py': -10 }} aria-hidden="true">
            <div className="relative h-[104px] w-[104px] rounded-full bg-white shadow-lg ring-1 ring-black/5 sm:h-[126px] sm:w-[126px]">
              <svg viewBox="0 0 120 120" className="hs-spin absolute inset-0 h-full w-full">
                <defs><path id="hs-circ" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" /></defs>
                <text fontSize="10.5" fontWeight="500" fill="#262523" textLength="262" lengthAdjust="spacing"><textPath href="#hs-circ">MERRY CHRISTMAS • {STORE_NAME.toUpperCase()} • </textPath></text>
              </svg>
              <span className="absolute inset-0 flex items-center justify-center"><StarShape color="#b8935a" className="twinkle h-7 w-7" /></span>
            </div>
          </div>

          {/* floating ornaments */}
          <div className="hs-par absolute left-[1%] top-[17%] z-10 max-sm:hidden" style={{ '--px': -20, '--py': -14 }} aria-hidden="true">
            <div className="float" style={{ '--t': '6.5s', '--r': '-8deg' }}><Bauble color="#a4161a" className="w-11 drop-shadow-md" /></div>
          </div>
          <div className="hs-par absolute right-[8%] top-[44%] z-10 max-sm:hidden" style={{ '--px': -12, '--py': 12 }} aria-hidden="true">
            <div className="float" style={{ '--t': '5s', '--r': '10deg' }}><Bauble color="#1f3d2f" className="w-8 drop-shadow-md" /></div>
          </div>
          <StarShape color="#e3cfa6" className="twinkle absolute left-[17%] top-[9%] z-10 w-5 max-sm:hidden" />
          <StarShape color="#b8935a" className="twinkle absolute bottom-[19%] right-[4%] z-10 w-4 max-sm:hidden" />

          {/* floating product card (a real product, with quick add) */}
          <div className="hs-par absolute bottom-[9%] left-[-1%] z-20 sm:left-[-4%]" style={{ '--px': -18, '--py': -12 }}>
            <div className="hs-bob" style={{ '--t': '6.5s' }}>
              {product ? (
                <div className="relative flex w-[248px] items-center gap-3 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-black/5 sm:w-[268px]">
                  <span className="absolute -top-2.5 left-4 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-medium text-white">Just in</span>
                  <Link to={`/products/${product.id}`} className="block h-[72px] w-[58px] shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <img src={thumb(product.image_url, 240) || FALLBACK_IMG} alt="" referrerPolicy="no-referrer" decoding="async" loading="lazy"
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }} className="h-full w-full object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] uppercase tracking-wider text-slate-400">{product.dealer_name || STORE_NAME}</p>
                    <Link to={`/products/${product.id}`} className="block truncate text-sm text-slate-900 transition hover:text-indigo-600">{product.name}</Link>
                    <p className="text-sm text-slate-700">{money(product.price)}</p>
                  </div>
                  <button onClick={quickAdd} aria-label={`Add ${product.name} to bag`}
                    className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition active:scale-90 ${added ? 'bg-pine' : 'bg-slate-800 hover:bg-indigo-600'}`}>
                    {added ? <Check size={17} /> : <Plus size={17} />}
                  </button>
                </div>
              ) : (
                <Link to="/shop?sort=newest" className="flex w-[248px] items-center gap-3 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5 sm:w-[268px]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50"><Gem size={20} className="text-indigo-600" /></span>
                  <span className="text-sm text-slate-900">New arrivals<span className="block text-xs text-slate-500">Fresh for the season →</span></span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
