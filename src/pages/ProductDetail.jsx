import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { api } from '../lib/api';
import { money, FALLBACK_IMG } from '../lib/format';
import { FREE_SHIPPING_ABOVE } from '../lib/pricing';
import { useCart } from '../context/CartContext';
import { Alert, PageLoader } from '../components/ui';

// keyed by product id so quantity and loading state reset naturally on navigation
export default function ProductDetail() {
  const { id } = useParams();
  return <ProductView key={id} id={id} />;
}

function ProductView({ id }) {
  const [state, setState] = useState({ product: null, error: '' });
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const navigate = useNavigate();
  const { product, error } = state;

  useEffect(() => {
    let live = true;
    api.get(`/products/${encodeURIComponent(id)}`)
      .then((p) => live && setState({ product: p, error: '' }))
      .catch((e) => live && setState({ product: null, error: e.message }));
    return () => { live = false; };
  }, [id]);

  if (error) return <div className="container-luxe py-16"><Alert>{error}</Alert><Link to="/shop" className="link-luxe mt-6 inline-block">Back to shop</Link></div>;
  if (!product) return <PageLoader />;

  const out = product.stock <= 0;
  const off = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
  const buyNow = () => { add(product, qty); navigate('/cart'); };

  return (
    <div className="container-luxe py-10">
      <nav className="mb-8 text-[11px] uppercase tracking-[0.18em] text-slate-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-slate-900">Home</Link> <span className="mx-2">/</span>
        <Link to="/shop" className="hover:text-slate-900">Shop</Link> <span className="mx-2">/</span>
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-slate-900">{product.category}</Link>
      </nav>

      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="bg-slate-100">
          <img src={product.image_url || FALLBACK_IMG} alt={product.name} referrerPolicy="no-referrer"
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }}
            className="aspect-[4/5] w-full object-cover" />
        </div>

        <div className="flex flex-col lg:py-6">
          <p className="eyebrow">{product.category}</p>
          <h1 className="mt-3 text-4xl sm:text-5xl">{product.name}</h1>
          {product.dealer_name && (
            <p className="mt-3 text-sm text-slate-500">Sold by <span className="font-semibold uppercase tracking-[0.12em] text-indigo-700">{product.dealer_name}</span></p>
          )}

          <div className="mt-6 flex items-baseline gap-4">
            <span className="font-serif text-3xl text-slate-900">{money(product.price)}</span>
            {off > 0 && (<>
              <span className="text-lg text-slate-400 line-through">{money(product.mrp)}</span>
              <span className="badge bg-rose-600 text-white">Save {off}%</span>
            </>)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Inclusive of all taxes</p>

          <p className="mt-8 whitespace-pre-line text-[15px] leading-relaxed text-slate-600">{product.description}</p>

          <div className="mt-8 border-t border-slate-200 pt-8">
            <p className={`mb-5 text-xs font-semibold uppercase tracking-[0.18em] ${out ? 'text-rose-600' : product.stock <= 5 ? 'text-amber-700' : 'text-indigo-600'}`}>
              {out ? 'Currently sold out' : product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
            </p>
            {!out && (
              <div className="flex flex-wrap items-stretch gap-3">
                <div className="flex items-center border border-slate-300 bg-white">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="cursor-pointer px-3.5 py-3" aria-label="Decrease quantity"><Minus size={14} /></button>
                  <span className="w-9 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="cursor-pointer px-3.5 py-3" aria-label="Increase quantity"><Plus size={14} /></button>
                </div>
                <button onClick={() => add(product, qty)} className="btn-ghost flex-1">Add to bag</button>
                <button onClick={buyNow} className="btn-primary flex-1">Buy now</button>
              </div>
            )}
          </div>

          <ul className="mt-10 space-y-3 text-sm text-slate-600">
            <li className="flex items-center gap-3"><Truck size={17} strokeWidth={1.4} className="text-gold" /> Complimentary shipping over {money(FREE_SHIPPING_ABOVE)}</li>
            <li className="flex items-center gap-3"><ShieldCheck size={17} strokeWidth={1.4} className="text-gold" /> Secure, encrypted payment via Razorpay</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
