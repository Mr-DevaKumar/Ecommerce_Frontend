import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check } from 'lucide-react';
import { money, thumb, FALLBACK_IMG } from '../lib/format';
import { useCart } from '../context/CartContext';

const FOURTEEN_DAYS = 14 * 24 * 60 * 60 * 1000;

export default function ProductCard({ product, className = '' }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const [now] = useState(() => Date.now());
  const off = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
  const out = product.stock <= 0;
  const isNew = product.created_at && now - new Date(product.created_at).getTime() < FOURTEEN_DAYS;

  const quickAdd = (e) => {
    e.preventDefault();
    add(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className={`group ${className}`}>
      <Link to={`/products/${product.id}`} className="relative block aspect-[4/5] overflow-hidden bg-slate-100">
        <img src={thumb(product.image_url, 520) || FALLBACK_IMG} alt={product.name} loading="lazy" decoding="async" referrerPolicy="no-referrer"
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }}
          className={`h-full w-full object-cover transition-transform duration-[700ms] ease-out transform-gpu group-hover:scale-[1.05] ${out ? 'opacity-50' : ''}`} />

        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {off > 0 && !out && <span className="badge bg-rose-600 text-white">Sale</span>}
          {isNew && !out && <span className="badge bg-pine text-white">New</span>}
          {out && <span className="badge bg-slate-800 text-white">Sold out</span>}
        </div>

        {!out && (
          <button onClick={quickAdd} aria-label={`Add ${product.name} to bag`}
            className={`absolute bottom-3 right-3 flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm font-medium shadow-lg transition duration-300 max-md:opacity-100 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 ${added ? 'bg-pine text-white' : 'bg-white text-slate-900 hover:bg-slate-800 hover:text-white'}`}>
            {added ? <><Check size={16} /> Added</> : <><Plus size={16} /> Add</>}
          </button>
        )}
      </Link>

      <div className="mt-3 space-y-0.5">
        {product.dealer_name && <p className="truncate text-[10px] uppercase tracking-[0.14em] text-slate-400">{product.dealer_name}</p>}
        <Link to={`/products/${product.id}`} className="block truncate text-[15px] text-slate-800 transition hover:text-indigo-600">{product.name}</Link>
        <p className="flex items-center gap-2 text-sm">
          {off > 0 ? (<>
            <span className="text-slate-400 line-through">{money(product.mrp)}</span>
            <span className="text-rose-600">{money(product.price)}</span>
            <span className="rounded-full bg-wine px-2 py-0.5 text-[10px] font-medium text-white">−{off}%</span>
          </>) : <span className="text-slate-800">{money(product.price)}</span>}
        </p>
      </div>
    </article>
  );
}
