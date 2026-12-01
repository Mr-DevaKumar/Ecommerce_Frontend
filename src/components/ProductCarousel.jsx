import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';
import Reveal from './Reveal';

/**
 * Editorial product carousel: eyebrow + title, text tabs, scroll-snap track,
 * prev/next arrows, drag-to-scroll and a thin progress bar (as in the reference).
 */
export default function ProductCarousel({ eyebrow, title, tabs, products }) {
  const [tab, setTab] = useState(0);
  const track = useRef(null);
  const bar = useRef(null); // progress bar is updated directly (no React re-render per scroll event)
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });

  const list = tabs[tab]?.filter ? products.filter(tabs[tab].filter) : products;

  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max <= 0 ? 1 : Math.max(0.12, (el.scrollLeft + el.clientWidth) / el.scrollWidth);
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
  }, []);

  useEffect(() => {
    const el = track.current;
    if (el) { el.scrollTo({ left: 0, behavior: 'smooth' }); requestAnimationFrame(onScroll); }
  }, [tab, onScroll]);

  const nudge = (dir) => {
    const el = track.current;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  // mouse drag
  const down = (e) => { drag.current = { down: true, x: e.clientX, left: track.current.scrollLeft, moved: false }; };
  const move = (e) => {
    if (!drag.current.down) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 4) drag.current.moved = true;
    track.current.scrollLeft = drag.current.left - dx;
  };
  const up = () => { drag.current.down = false; };
  const stopClick = (e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } };

  if (!products.length) return null;

  return (
    <section className="container-luxe pt-24">
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h2 className="section-title">{title}</h2>
          <div className="hidden gap-2 md:flex">
            <button onClick={() => nudge(-1)} aria-label="Previous" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-300 transition hover:border-slate-800 hover:bg-slate-800 hover:text-white"><ChevronLeft size={18} /></button>
            <button onClick={() => nudge(1)} aria-label="Next" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-300 transition hover:border-slate-800 hover:bg-slate-800 hover:text-white"><ChevronRight size={18} /></button>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2" role="tablist">
          {tabs.map((t, i) => (
            <button key={t.label} role="tab" aria-selected={i === tab} onClick={() => setTab(i)}
              className={`cursor-pointer pb-0.5 text-sm transition ${i === tab ? 'border-b border-slate-800 text-slate-900' : 'border-b border-transparent text-slate-500 hover:text-slate-900'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </Reveal>

      <Reveal delay={120} className="mt-8">
        <div ref={track} onScroll={onScroll} onMouseDown={down} onMouseMove={move} onMouseUp={up} onMouseLeave={up} onClickCapture={stopClick}
          className="-mx-5 flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] active:cursor-grabbing sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden">
          {list.length === 0 && <p className="py-16 text-sm text-slate-500">Nothing here yet — check back soon.</p>}
          {list.map((p) => (
            <div key={p.id} className="w-[58%] shrink-0 snap-start select-none sm:w-[34%] md:w-[26%] lg:w-[22.5%]" draggable={false}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
        <div className="mt-6 h-px w-full bg-slate-200"><div ref={bar} className="h-px origin-left bg-slate-800 transition-transform duration-300" style={{ transform: 'scaleX(0.25)' }} /></div>
      </Reveal>
    </section>
  );
}
