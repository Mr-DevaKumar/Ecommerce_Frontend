import { useEffect, useRef, useState } from 'react';

/** Run `fn` every `ms` (pass null to pause). */
export function useInterval(fn, ms) {
  const saved = useRef(fn);
  useEffect(() => { saved.current = fn; });
  useEffect(() => {
    if (ms == null) return undefined;
    const id = setInterval(() => saved.current(), ms);
    return () => clearInterval(id);
  }, [ms]);
}

/** Next Christmas Day (Dec 25, 00:00 local) strictly after `from`. */
export function nextChristmas(from = new Date()) {
  const y = from.getFullYear();
  const thisYear = new Date(y, 11, 25, 0, 0, 0);
  return from < thisYear ? thisYear : new Date(y + 1, 11, 25, 0, 0, 0);
}

/** Live countdown to `target` (a Date). */
export function useCountdown(target) {
  const calc = () => {
    const diff = Math.max(0, target.getTime() - Date.now());
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor(diff / 3600000) % 24,
      mins: Math.floor(diff / 60000) % 60,
      secs: Math.floor(diff / 1000) % 60,
    };
  };
  const [t, setT] = useState(calc);
  useInterval(() => setT(calc()), 1000);
  return t;
}

/** True once the page has scrolled past `px`. */
export function useScrolled(px = 40) {
  const [s, setS] = useState(false);
  useEffect(() => {
    const on = () => setS(window.scrollY > px);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [px]);
  return s;
}
