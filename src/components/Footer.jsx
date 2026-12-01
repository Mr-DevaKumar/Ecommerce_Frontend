import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { STORE_NAME } from '../lib/env';
import { Spinner } from './ui';

const CHIPS = ['UPI', 'VISA', 'Mastercard', 'RuPay', 'NetBanking'];

export default function Footer() {
  const [cats, setCats] = useState([]);
  const [email, setEmail] = useState('');
  const [agree, setAgree] = useState(false);
  const [state, setState] = useState({ busy: false, msg: '', ok: false });

  useEffect(() => { api.get('/products/categories').then((c) => setCats(c.slice(0, 7))).catch(() => {}); }, []);

  const subscribe = async (e) => {
    e.preventDefault();
    if (!agree) return setState({ busy: false, ok: false, msg: 'Please tick the box to subscribe.' });
    setState({ busy: true, msg: '', ok: false });
    try {
      await api.post('/newsletter', { email });
      setEmail(''); setAgree(false);
      setState({ busy: false, ok: true, msg: 'Thank you — you are on the list! 🎄' });
    } catch (err) { setState({ busy: false, ok: false, msg: err.message }); }
  };

  const h = 'mb-4 text-[15px] font-medium text-slate-900';
  const a = 'group/a block w-fit py-1 text-[13px] text-slate-600 transition hover:text-indigo-600';

  return (
    <footer className="mt-24 overflow-hidden bg-sand">
      <div className="container-luxe grid gap-10 pt-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className={h}>Popular category</p>
          {cats.length === 0 && <p className="text-[13px] text-slate-500">Coming soon</p>}
          {cats.map((c) => <Link key={c} to={`/shop?category=${encodeURIComponent(c)}`} className={a}>{c}</Link>)}
        </div>
        <div>
          <p className={h}>Service</p>
          <Link to="/orders" className={a}>Track my order</Link>
          <Link to="/login" className={a}>Sign in</Link>
          <Link to="/signup" className={a}>Create account</Link>
          <Link to="/cart" className={a}>My bag</Link>
        </div>
        <div>
          <p className={h}>Information</p>
          <Link to="/shop?sale=1" className={a}>Sale</Link>
          <Link to="/shop?max_price=999" className={a}>Under ₹999</Link>
          <Link to="/shipping-policy" className={a}>Shipping policy</Link>
          <Link to="/refund-policy" className={a}>Refund &amp; cancellation</Link>
          <Link to="/privacy-policy" className={a}>Privacy policy</Link>
          <Link to="/terms" className={a}>Terms &amp; conditions</Link>
          <Link to="/contact" className={a}>Contact us</Link>
        </div>
        <form onSubmit={subscribe} noValidate>
          <p className={h}>Sign up to our Newsletter</p>
          <p className="mb-4 text-[13px] leading-relaxed text-slate-600">Be the first to know about new arrivals, festive collections and exclusive offers.</p>
          <div className="flex overflow-hidden rounded-full bg-white ring-1 ring-slate-200 transition focus-within:ring-slate-800">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" maxLength={254} aria-label="Email address"
              className="min-w-0 flex-1 bg-transparent px-5 py-3 text-sm outline-none" />
            <button disabled={state.busy} className="m-1 flex min-w-[100px] cursor-pointer items-center justify-center rounded-full bg-slate-800 px-5 text-sm text-white transition hover:bg-indigo-600 active:scale-95">
              {state.busy ? <Spinner size={15} /> : 'Subscribe'}
            </button>
          </div>
          <label className="mt-3 flex cursor-pointer items-start gap-2 text-[11px] text-slate-500">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-slate-800" />
            I want to sign up for the Newsletter.
          </label>
          {state.msg && <p role="status" className={`rise mt-3 text-[13px] ${state.ok ? 'text-pine' : 'text-rose-600'}`}>{state.msg}</p>}
        </form>
      </div>

      <div className="container-luxe mt-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} {STORE_NAME}. We never see or store your card details.</p>
        <div className="flex flex-wrap gap-2" aria-label="Accepted payment methods">
          {CHIPS.map((c) => <span key={c} className="rounded-md bg-white px-3 py-1.5 text-[11px] font-semibold tracking-wide text-slate-600 ring-1 ring-slate-200">{c}</span>)}
        </div>
      </div>

      <Wordmark />
    </footer>
  );
}

/**
 * Giant footer wordmark. Letters rise in one by one the first time it scrolls into view, then keep a slow
 * "wave" going; hovering a letter makes it hop and turn red. Transform-only, paused while off-screen.
 */
function Wordmark() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => {
      el.dataset.live = e.isIntersecting ? 'true' : 'false';
      if (e.isIntersecting) setSeen(true);
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-live="false" className="container-luxe select-none pt-6" aria-hidden="true">
      <div className={`fw flex justify-between text-[clamp(3.2rem,17.5vw,15.5rem)] font-semibold leading-[.78] tracking-tighter text-pine ${seen ? 'in' : ''}`}>
        {STORE_NAME.split('').map((ch, i) => (
          <span key={i} className="fw-l" style={{ '--i': i }}><span className="fw-h">{ch}</span></span>
        ))}
      </div>
    </div>
  );
}