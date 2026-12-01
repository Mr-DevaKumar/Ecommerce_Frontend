import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, LayoutDashboard, Package, LogOut, Menu, X, User, ChevronDown, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../lib/api';
import { STORE_NAME } from '../lib/env';
import { FREE_SHIPPING_ABOVE } from '../lib/pricing';
import { money } from '../lib/format';
import { img } from '../lib/images';
import { useScrolled } from '../lib/hooks';

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const scrolled = useScrolled(60);
  const [term, setTerm] = useState('');
  const [cats, setCats] = useState([]);
  const [bump, setBump] = useState(false);
  const prevCount = useRef(count);

  // Overlays remember the path they were opened on, so they close automatically on navigation.
  const [openAt, setOpenAt] = useState({ menu: null, drawer: null, mega: null });
  const is = (k) => openAt[k] === pathname;
  const toggle = (k) => setOpenAt((s) => ({ ...s, [k]: s[k] === pathname ? null : pathname }));
  const open = (k) => setOpenAt((s) => ({ ...s, [k]: pathname }));
  const close = (k) => setOpenAt((s) => ({ ...s, [k]: null }));

  // Shop menu: open instantly on hover, close after a short grace period so a quick diagonal move doesn't dismiss it
  const megaTimer = useRef(0);
  const openMega = () => { clearTimeout(megaTimer.current); open('mega'); };
  const closeMega = () => { clearTimeout(megaTimer.current); megaTimer.current = window.setTimeout(() => close('mega'), 220); };
  useEffect(() => () => clearTimeout(megaTimer.current), []);

  useEffect(() => { api.get('/products/categories').then(setCats).catch(() => {}); }, []);

  // little "pop" on the bag icon whenever something is added
  useEffect(() => {
    if (count > prevCount.current) {
      const a = setTimeout(() => setBump(true), 0);
      const b = setTimeout(() => setBump(false), 500);
      prevCount.current = count;
      return () => { clearTimeout(a); clearTimeout(b); };
    }
    prevCount.current = count;
    return undefined;
  }, [count]);

  const submit = (e) => {
    e.preventDefault();
    const t = term.trim();
    if (t) navigate(`/shop?search=${encodeURIComponent(t.slice(0, 80))}`);
  };
  const logout = async () => { close('menu'); close('drawer'); await signOut(); navigate('/'); };

  const nav = 'group/n relative flex cursor-pointer items-center gap-1 py-2 text-[13px] text-slate-800 transition hover:text-indigo-600';
  const underline = 'absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-hover/n:scale-x-100';
  const icon = 'cursor-pointer p-2 text-slate-800 transition hover:text-indigo-600';

  return (
    <>
      {/* announcement bar: normal flow, simply scrolls away (no layout animation) */}
      <div className="bg-indigo-600 text-white">
        <div className="container-luxe grid h-8 grid-cols-3 items-center text-[11px]">
          <span className="hidden sm:block">Season&apos;s greetings from {STORE_NAME}</span>
          <span className="col-span-3 text-center font-medium sm:col-span-1">Free shipping over {money(FREE_SHIPPING_ABOVE)}</span>
          <Link to="/orders" className="hidden items-center justify-end gap-1 hover:underline sm:flex">Track your order <ArrowRight size={11} /></Link>
        </div>
      </div>

    <header className={`sticky top-0 z-50 bg-slate-50 ${scrolled ? 'shadow-[0_6px_20px_-14px_rgba(0,0,0,.4)]' : ''}`}>
      <div className="container-luxe">
        <div className="flex h-[68px] items-center justify-between gap-4">
          <div className="flex items-center gap-2 lg:w-1/4">
            <button onClick={() => toggle('drawer')} className={`${icon} lg:hidden`} aria-label="Open menu"><Menu size={22} strokeWidth={1.5} /></button>
            <Link to="/" className="group/l flex items-center gap-2 text-[28px] font-semibold tracking-tight text-slate-900">
              {STORE_NAME}
              <span className="inline-block h-2.5 w-2.5 rotate-45 bg-indigo-600 transition-transform duration-500 group-hover/l:rotate-[225deg]" />
            </Link>
          </div>

          <form onSubmit={submit} className="relative hidden max-w-md flex-1 md:block">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={term} onChange={(e) => setTerm(e.target.value)} maxLength={80} placeholder="What can we help you find?"
              className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm outline-none transition focus:border-slate-800 focus:shadow-[0_0_0_4px_rgba(0,0,0,.04)]" />
          </form>

          <div className="flex items-center justify-end gap-0.5 sm:gap-1 lg:w-1/4">
            {!user ? (
              <Link to="/login" className={icon} aria-label="Sign in"><User size={20} strokeWidth={1.5} /></Link>
            ) : (
              <div className="relative">
                <button onClick={() => toggle('menu')} className={`${icon} flex items-center gap-2`} aria-label="Account">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-xs text-white">{(profile?.full_name || 'U').charAt(0).toUpperCase()}</span>
                </button>
                {is('menu') && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => close('menu')} />
                    <div className="rise absolute right-0 z-20 mt-2 w-60 rounded-xl bg-white p-1.5 shadow-2xl ring-1 ring-black/5">
                      <div className="border-b border-slate-200 px-3 py-3">
                        <p className="truncate text-base text-slate-900">{profile?.full_name}</p>
                        <p className="truncate text-xs text-slate-500">{profile?.email}</p>
                      </div>
                      {isAdmin && <Link to="/admin" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-100"><LayoutDashboard size={15} /> Admin panel</Link>}
                      <Link to="/orders" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-100"><Package size={15} /> My orders</Link>
                      <button onClick={logout} className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50"><LogOut size={15} /> Sign out</button>
                    </div>
                  </>
                )}
              </div>
            )}
            <Link to="/cart" className={`${icon} relative`} aria-label={`Bag, ${count} items`}>
              <ShoppingBag size={20} strokeWidth={1.5} />
              {count > 0 && <span className={`absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-medium text-white ${bump ? 'bump' : ''}`}>{count}</span>}
            </Link>
          </div>
        </div>

        {/* menu row */}
        <nav className="relative hidden items-center justify-center gap-9 pb-2.5 lg:flex" aria-label="Main">
          <div onMouseEnter={openMega} onMouseLeave={closeMega} onKeyDown={(e) => { if (e.key === 'Escape') { clearTimeout(megaTimer.current); close('mega'); } }} className="static">
            <button onClick={() => (is('mega') ? close('mega') : openMega())} className={nav} aria-expanded={is('mega')} aria-haspopup="true">Shop <ChevronDown size={13} className={`transition-transform duration-300 ${is('mega') ? 'rotate-180' : ''}`} /><span className={underline} /></button>
            {/* the panel starts 0.625rem above the nav's bottom edge and pads itself back down, so there is NO gap
                between the "Shop" button and the panel for the pointer to fall through */}
            <div className={`absolute inset-x-0 top-[calc(100%-0.625rem)] z-30 pt-2.5 transition-[opacity,transform] duration-200 ${is('mega') ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'}`}>
              <div className="grid grid-cols-12 gap-8 rounded-b-2xl bg-white p-8 shadow-2xl ring-1 ring-black/5">
                <div className="col-span-3">
                  <p className="eyebrow mb-4 text-slate-400">Categories</p>
                  {cats.length === 0 && <p className="text-sm text-slate-500">Categories appear as products are added.</p>}
                  {cats.map((c) => <Link key={c} to={`/shop?category=${encodeURIComponent(c)}`} className="group/c flex items-center justify-between py-1.5 text-[15px] text-slate-700 transition hover:text-indigo-600 hover:translate-x-1">{c}<ArrowRight size={13} className="opacity-0 transition group-hover/c:opacity-100" /></Link>)}
                </div>
                <div className="col-span-3">
                  <p className="eyebrow mb-4 text-slate-400">Quick picks</p>
                  {[['New arrivals', '/shop?sort=newest'], ['Under ₹999', '/shop?max_price=999'], ['Sale', '/shop?sale=1'], ['All products', '/shop']].map(([l, t]) => (
                    <Link key={l} to={t} className="block py-1.5 text-[15px] text-slate-700 transition hover:text-indigo-600 hover:translate-x-1">{l}</Link>
                  ))}
                </div>
                <Link to="/shop?sort=newest" className="group/m relative col-span-6 block h-44 overflow-hidden">
                  <img src={img('mosaic-big')} alt="" className="h-full w-full object-cover transition duration-700 group-hover/m:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/55 to-transparent" />
                  <p className="absolute bottom-5 left-6 text-2xl text-white">The Christmas Edit<span className="mt-1 block text-sm text-white/80 underline underline-offset-4">Shop now</span></p>
                </Link>
              </div>
            </div>
          </div>
          <NavLink to="/shop?sort=newest" className={nav}>New in<span className={underline} /></NavLink>
          <NavLink to="/shop?search=gift" className={nav}>Gifts<span className={underline} /></NavLink>
          <NavLink to="/shop?max_price=999" className={nav}>Under ₹999<span className={underline} /></NavLink>
          <a href="/#inspiration" className={nav}>Inspiration<span className={underline} /></a>
          <NavLink to="/shop?sale=1" className={`${nav} !text-rose-600`}>Sale<span className={underline} /></NavLink>
        </nav>
      </div>

      {/* mobile drawer */}
      {is('drawer') && (
        <div className="fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-black/50" onClick={() => close('drawer')} />
          <aside className="absolute left-0 top-0 flex h-full w-[22rem] max-w-[88%] animate-[rise_.4s_ease_both] flex-col overflow-y-auto bg-slate-50 p-7">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-2xl font-semibold">{STORE_NAME}</span>
              <button onClick={() => close('drawer')} className="cursor-pointer" aria-label="Close menu"><X size={22} strokeWidth={1.5} /></button>
            </div>
            <form onSubmit={(e) => { submit(e); close('drawer'); }} className="relative mb-6">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={term} onChange={(e) => setTerm(e.target.value)} maxLength={80} placeholder="Search" className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm outline-none" />
            </form>
            <nav className="flex flex-col text-2xl text-slate-900">
              {[['Shop all', '/shop'], ['New in', '/shop?sort=newest'], ['Gifts', '/shop?search=gift'], ['Under ₹999', '/shop?max_price=999'], ['Sale', '/shop?sale=1']].map(([l, t]) => <Link key={l} to={t} className="border-b border-slate-200 py-3">{l}</Link>)}
              {cats.map((c) => <Link key={c} to={`/shop?category=${encodeURIComponent(c)}`} className="py-2 text-base text-slate-500">{c}</Link>)}
            </nav>
            <div className="mt-auto flex flex-col gap-3 border-t border-slate-200 pt-6 text-sm">
              {user ? (<>
                <Link to="/orders">My orders</Link>
                {isAdmin && <Link to="/admin">Admin panel</Link>}
                <button onClick={logout} className="cursor-pointer text-left">Sign out</button>
              </>) : (<>
                <Link to="/login">Sign in</Link>
                <Link to="/signup">Create account</Link>
              </>)}
            </div>
          </aside>
        </div>
      )}
    </header>
    </>
  );
}
