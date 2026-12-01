import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { api } from '../lib/api';
import { money } from '../lib/format';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import Select from '../components/Select';
import { Alert, Empty } from '../components/ui';

const SORTS = [
  ['newest', 'Newest'],
  ['price_asc', 'Price: low to high'],
  ['price_desc', 'Price: high to low'],
  ['name', 'Name A–Z'],
];

const EMPTY = { items: [], total: 0, pages: 1 };

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'newest';
  const maxPrice = params.get('max_price') || '';
  const sale = params.get('sale') === '1' ? '1' : '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [categories, setCategories] = useState([]);
  // result is tagged with the query it belongs to, so "loading" is simply "result is stale"
  const queryKey = `${search}|${category}|${sort}|${maxPrice}|${sale}|${page}`;
  const [result, setResult] = useState({ key: null, data: EMPTY, error: '' });
  const loading = result.key !== queryKey;
  const { data, error } = result;

  useEffect(() => { api.get('/products/categories').then(setCategories).catch(() => {}); }, []);

  useEffect(() => {
    let live = true;
    const qs = new URLSearchParams({ search, category, sort, page: String(page), limit: '12' });
    if (maxPrice) qs.set('max_price', maxPrice);
    if (sale) qs.set('sale', sale);
    api.get(`/products?${qs}`)
      .then((d) => live && setResult({ key: queryKey, data: d, error: '' }))
      .catch((e) => live && setResult({ key: queryKey, data: EMPTY, error: e.message }));
    return () => { live = false; };
  }, [search, category, sort, maxPrice, sale, page, queryKey]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in patch)) next.delete('page');
    setParams(next);
  };

  const title = search ? `“${search}”` : sale ? 'The Sale' : maxPrice ? `Under ${money(maxPrice)}` : category || 'Shop all';
  const eyebrow = search ? 'Search results' : sale ? 'Joyful prices' : 'The collection';

  const pill = (active) =>
    `cursor-pointer whitespace-nowrap rounded-full px-5 py-2 text-sm transition duration-300 ${
      active ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-800'}`;

  return (
    <div className="container-luxe py-14">
      <div className="mb-10 text-center">
        <p className="eyebrow mb-3">{eyebrow}</p>
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-slate-500">{loading ? ' ' : `${data.total} piece${data.total === 1 ? '' : 's'}`}</p>
      </div>

      <div className="mb-10 flex flex-col gap-4 border-y border-slate-200 py-5 md:flex-row md:items-center md:justify-between">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button onClick={() => update({ category: '' })} className={pill(!category)}>All</button>
          {categories.map((c) => <button key={c} onClick={() => update({ category: c })} className={pill(category === c)}>{c}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {(search || sale || maxPrice) && (
            <button onClick={() => update({ search: '', sale: '', max_price: '' })} className="flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600 transition hover:bg-slate-800 hover:text-white">
              Clear filter <X size={12} />
            </button>
          )}
          <Select label="Sort products" value={sort} onChange={(v) => update({ sort: v })} align="right"
            options={SORTS.map(([v, l]) => ({ value: v, label: l }))} />
        </div>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4" aria-busy="true">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i}><div className="aspect-[4/5] animate-pulse bg-slate-100" /><div className="mt-3 h-3 w-1/3 animate-pulse bg-slate-100" /><div className="mt-2 h-3.5 w-2/3 animate-pulse bg-slate-100" /></div>
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <Empty title="Nothing found" subtitle="Try a different search term, filter or category." />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
          {data.items.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 70}><ProductCard product={p} /></Reveal>)}
        </div>
      )}

      {data.pages > 1 && (
        <nav className="mt-16 flex items-center justify-center gap-6" aria-label="Pagination">
          <button disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} className="btn-ghost !py-2">Previous</button>
          <span className="text-sm text-slate-600">{page} / {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })} className="btn-ghost !py-2">Next</button>
        </nav>
      )}
    </div>
  );
}
