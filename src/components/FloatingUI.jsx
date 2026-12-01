import { useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';

const FLAKES = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 53 + 9) % 100}%`,
  size: 3 + ((i * 5) % 4),
  opacity: 0.45 + ((i * 11) % 4) / 10,
  dur: `${14 + ((i * 7) % 12)}s`,
  delay: `-${(i * 5) % 20}s`,
}));

/**
 * Gentle global snowfall — always on. 14 flakes, transform-only animation, no shadows.
 * Paused automatically while the tab is hidden, and disabled for reduced-motion users via CSS.
 */
export function Snowfall() {
  return (
    <div className="snow-global pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <i key={i} style={{ left: f.left, width: f.size, height: f.size, opacity: f.opacity, animationDuration: f.dur, animationDelay: f.delay }} />
      ))}
    </div>
  );
}
const CIRC = 2 * Math.PI * 20;

/**
 * Back-to-top button with a scroll-progress ring.
 * Scroll handling is rAF-throttled and writes straight to the DOM, so scrolling never triggers a React render.
 */
export function BackToTop() {
  const btn = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (ring.current) ring.current.style.strokeDashoffset = String(CIRC * (1 - p));
      if (btn.current) {
        const show = p > 0.04;
        btn.current.style.opacity = show ? '1' : '0';
        btn.current.style.transform = show ? 'translateY(0)' : 'translateY(16px)';
        btn.current.style.pointerEvents = show ? 'auto' : 'none';
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <button ref={btn} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
      style={{ opacity: 0, transform: 'translateY(16px)', pointerEvents: 'none' }}
      className="fixed bottom-5 right-5 z-50 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white shadow-lg transition-[opacity,transform] duration-300 hover:scale-110">
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="22" cy="22" r="20" fill="none" stroke="#e9e6df" strokeWidth="2" />
        <circle ref={ring} cx="22" cy="22" r="20" fill="none" stroke="#a4161a" strokeWidth="2" strokeDasharray={CIRC} strokeDashoffset={CIRC} strokeLinecap="round" />
      </svg>
      <ArrowUp size={16} />
    </button>
  );
}
