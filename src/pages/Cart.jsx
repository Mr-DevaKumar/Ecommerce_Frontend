import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { money, FALLBACK_IMG } from '../lib/format';
import { FREE_SHIPPING_ABOVE } from '../lib/pricing';
import { Empty } from '../components/ui';
import Steps from '../components/Steps';

export default function Cart() {
  const { items, setQty, remove, subtotal, shipping, total, count, sync, hasUnavailable } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);

  // refresh live prices / stock whenever the bag is opened
  useEffect(() => { sync().then(setNotes); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!items.length) {
    return (
      <div className="container-luxe max-w-3xl py-20">
        <Empty title="Your bag is empty" subtitle="Discover something beautiful for the season."
          action={<Link to="/shop" className="btn-primary mt-4">Continue shopping</Link>} />
      </div>
    );
  }

  const progress = Math.min(100, (subtotal / FREE_SHIPPING_ABOVE) * 100);

  return (
    <div className="container-luxe py-12">
      <Steps current={0} />
      <h1 className="mb-10 text-center">Your bag <span className="text-slate-400">({count})</span></h1>
      {notes.length > 0 && (
        <div role="status" className="mx-auto mb-8 max-w-3xl rounded-lg bg-amber-100 p-4 text-sm text-amber-700">
          <p className="mb-1 font-medium">We updated your bag:</p>
          <ul className="list-disc space-y-0.5 pl-5">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      )}

      <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          {/* free shipping progress */}
          <div className="mb-8 border border-slate-200 bg-white p-4 text-center text-xs uppercase tracking-[0.15em] text-slate-600">
            {shipping === 0 ? 'You have unlocked complimentary shipping' : `Add ${money(FREE_SHIPPING_ABOVE - subtotal)} for complimentary shipping`}
            <div className="mt-3 h-px w-full bg-slate-200"><div className="h-px bg-gold transition-all" style={{ width: `${progress}%` }} /></div>
          </div>

          <ul className="divide-y divide-slate-200 border-y border-slate-200">
            {items.map((i) => (
              <li key={i.id} className="flex gap-5 py-6">
                <Link to={`/products/${i.id}`} className="w-24 shrink-0 bg-slate-100 sm:w-28">
                  <img src={i.image_url || FALLBACK_IMG} alt={i.name} referrerPolicy="no-referrer" className="aspect-[4/5] w-full object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between gap-4">
                    <div>
                      {i.dealer_name && <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{i.dealer_name}</p>}
                      <Link to={`/products/${i.id}`} className="font-serif text-xl hover:text-indigo-600">{i.name}</Link>
                      <p className="mt-1 text-sm text-slate-500">{money(i.price)}</p>
                      {i.stock <= 0 && <p className="mt-1 text-xs font-medium text-rose-600">Sold out — please remove</p>}
                      {i.stock > 0 && i.stock <= 5 && <p className="mt-1 text-xs text-amber-700">Only {i.stock} left</p>}
                    </div>
                    <p className="font-semibold">{money(i.price * i.qty)}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex items-center border border-slate-300 bg-white">
                      <button onClick={() => setQty(i.id, i.qty - 1)} className="cursor-pointer px-3 py-2" aria-label="Decrease"><Minus size={13} /></button>
                      <span className="w-8 text-center text-sm font-semibold">{i.qty}</span>
                      <button onClick={() => setQty(i.id, i.qty + 1)} className="cursor-pointer px-3 py-2" aria-label="Increase"><Plus size={13} /></button>
                    </div>
                    <button onClick={() => remove(i.id)} className="flex cursor-pointer items-center gap-1 text-[11px] uppercase tracking-[0.15em] text-slate-500 hover:text-rose-600"><X size={13} /> Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/shop" className="link-luxe mt-8 inline-block">Continue shopping</Link>
        </div>

        <aside className="h-fit bg-white p-7 lg:sticky lg:top-32">
          <h2 className="mb-5 text-2xl">Summary</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd>{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-600">Shipping</dt><dd>{shipping === 0 ? 'Complimentary' : money(shipping)}</dd></div>
            <div className="flex justify-between border-t border-slate-200 pt-4 font-serif text-2xl"><dt>Total</dt><dd>{money(total)}</dd></div>
          </dl>
          {hasUnavailable && <p className="mt-4 text-xs text-rose-600">Remove sold-out items to continue.</p>}
          <button disabled={hasUnavailable} onClick={() => navigate(user ? '/checkout' : '/login', { state: { from: '/checkout' } })} className="btn-primary mt-6 w-full">
            {user ? 'Checkout' : 'Sign in to checkout'}
          </button>
          <p className="mt-4 text-center text-xs text-slate-500">Prices are confirmed securely at checkout.</p>
        </aside>
      </div>
    </div>
  );
}
