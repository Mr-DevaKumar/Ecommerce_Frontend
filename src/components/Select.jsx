import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Themed dropdown (replaces the plain browser <select>).
 *  - options: [{ value, label, disabled? }]
 *  - opens below the button (flips above when there is no room), rendered in a portal so tables/cards never clip it
 *  - keyboard: ↑ ↓ Home End Enter/Space Escape Tab, type a letter to jump; full listbox ARIA
 */
export default function Select({ value, onChange, options, label, shape = 'pill', size = 'md', align = 'left', disabled = false, className = '' }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const [active, setActive] = useState(0);
  const btn = useRef(null);
  const list = useRef(null);
  const typed = useRef({ s: '', t: 0 });
  const uid = useId();

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const current = options[selectedIndex];

  const openMenu = () => {
    if (disabled || !btn.current) return;
    const r = btn.current.getBoundingClientRect();
    const h = Math.min(options.length * 42 + 14, 320);
    const up = window.innerHeight - r.bottom < h + 12 && r.top > h + 12;
    // menu width, then keep the whole menu inside the screen (matters on phones)
    const w = Math.min(Math.max(r.width, 168), window.innerWidth - 16);
    const wanted = align === 'right' ? r.right - w : r.left;
    const left = Math.min(Math.max(8, wanted), window.innerWidth - w - 8);
    setPos({ up, top: r.bottom + 6, bottom: window.innerHeight - r.top + 6, left, width: w });
    setActive(selectedIndex);
    setOpen(true);
  };
  const close = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus(); };
  const choose = (o) => { if (!o || o.disabled) return; if (o.value !== value) onChange(o.value); close(); };

  // while open: focus the list, and dismiss on scroll (outside the list) / resize
  useEffect(() => {
    if (!open) return undefined;
    list.current?.focus({ preventScroll: true });
    const dismiss = (e) => { if (e.type === 'scroll' && list.current?.contains(e.target)) return; setOpen(false); };
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    return () => { window.removeEventListener('scroll', dismiss, true); window.removeEventListener('resize', dismiss); };
  }, [open]);

  // keep the highlighted option visible
  useEffect(() => {
    if (open) document.getElementById(`${uid}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, uid]);

  const step = (from, dir) => {
    for (let k = 1; k <= options.length; k++) {
      const n = (from + dir * k + options.length * 2) % options.length;
      if (!options[n].disabled) return n;
    }
    return from;
  };

  const onListKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => step(a, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => step(a, -1)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(step(-1, 1)); }
    else if (e.key === 'End') { e.preventDefault(); setActive(step(options.length, -1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(options[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close(false);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      // type-ahead: jump to the next option starting with the typed letters
      const now = e.timeStamp;
      typed.current.s = now - typed.current.t > 700 ? e.key.toLowerCase() : typed.current.s + e.key.toLowerCase();
      typed.current.t = now;
      const i = options.findIndex((o) => !o.disabled && String(o.label).toLowerCase().startsWith(typed.current.s));
      if (i >= 0) setActive(i);
    }
  };

  const onBtnKey = (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openMenu(); }
  };

  const sizes = size === 'sm' ? 'py-1.5 pl-3 pr-2 text-xs gap-1.5' : 'py-2.5 pl-4 pr-3 text-sm gap-2.5';
  const rounded = shape === 'pill' ? 'rounded-full' : 'rounded-md';

  return (
    <>
      <button ref={btn} type="button" disabled={disabled} onClick={() => (open ? close(false) : openMenu())} onKeyDown={onBtnKey}
        aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${uid}-list` : undefined}
        className={`inline-flex cursor-pointer items-center justify-between border bg-white text-slate-800 transition duration-200 ${rounded} ${sizes} ${
          open ? 'border-slate-800 shadow-[0_0_0_4px_rgba(0,0,0,.05)]' : 'border-slate-300 hover:border-slate-800'} disabled:cursor-not-allowed disabled:opacity-60 ${className}`}>
        <span className="truncate">{current?.label}</span>
        <ChevronDown size={size === 'sm' ? 13 : 15} className={`shrink-0 text-slate-500 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && pos && createPortal(
        <>
          <div className="fixed inset-0 z-[80]" onMouseDown={() => close(false)} aria-hidden="true" />
          <ul ref={list} id={`${uid}-list`} role="listbox" aria-label={label} tabIndex={-1} aria-activedescendant={`${uid}-${active}`} onKeyDown={onListKey}
            style={{ left: pos.left, width: pos.width, ...(pos.up ? { bottom: pos.bottom } : { top: pos.top }) }}
            className={`pop fixed z-[81] max-h-80 overflow-auto rounded-2xl bg-white p-1.5 shadow-2xl outline-none ring-1 ring-black/5 ${pos.up ? 'origin-bottom' : 'origin-top'}`}>
            {options.map((o, k) => {
              const selected = o.value === value;
              return (
                <li key={String(o.value)} id={`${uid}-${k}`} role="option" aria-selected={selected} aria-disabled={o.disabled || undefined}
                  onMouseEnter={() => !o.disabled && setActive(k)} onClick={() => choose(o)}
                  className={`flex items-center justify-between gap-6 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                    o.disabled ? 'cursor-not-allowed text-slate-400' : 'cursor-pointer'} ${
                    k === active && !o.disabled ? 'bg-slate-100 text-slate-900' : selected ? 'text-slate-900' : 'text-slate-600'}`}>
                  <span className={selected ? 'font-medium' : ''}>{o.label}</span>
                  {selected && <Check size={15} className="shrink-0 text-indigo-600" />}
                </li>
              );
            })}
          </ul>
        </>,
        document.body,
      )}
    </>
  );
}
