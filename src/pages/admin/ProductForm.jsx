import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { slugify, driveImageUrl, SUGGESTED_CATEGORIES } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { Alert, Field, PageLoader, Spinner } from '../../components/ui';

const EMPTY = { name: '', slug: '', description: '', category: '', dealer_name: '', price: '', mrp: '', stock: '', image_url: '', is_active: true };

export default function ProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const [f, setF] = useState(EMPTY);
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!editing) return;
    api.get(`/admin/products/${id}`).then((p) => { setF({ ...EMPTY, ...p }); setLoading(false); }).catch((e) => { setError(e.message); setLoading(false); });
  }, [id, editing]);

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setF((prev) => ({ ...prev, [k]: v, ...(k === 'name' && !editing ? { slug: slugify(e.target.value) } : {}) }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (Number(f.price) <= 0) return setError('Price must be greater than 0');
    if (f.mrp && Number(f.mrp) < Number(f.price)) return setError('MRP cannot be less than selling price');
    if (!f.dealer_name.trim()) return setError('Dealer name is required');
    if (f.image_url.trim() && !preview) return setError('Image must be a Google Drive file link');
    setBusy(true);
    const payload = {
      dealer_name: f.dealer_name.trim(),
      name: f.name.trim(), slug: f.slug || slugify(f.name), description: f.description,
      category: f.category.trim() || 'General', price: Number(f.price), mrp: Number(f.mrp || f.price),
      stock: Number(f.stock || 0), image_url: f.image_url.trim(), is_active: f.is_active,
    };
    try {
      if (editing) await api.patch(`/admin/products/${id}`, payload);
      else await api.post('/admin/products', payload);
      toast.success(editing ? 'Product updated' : 'Product created');
      navigate('/admin/products');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const preview = driveImageUrl(f.image_url);

  if (loading) return <PageLoader />;

  return (
    <form onSubmit={submit} className="space-y-4">
      <h1 className="text-2xl font-bold">{editing ? 'Edit product' : 'Add product'}</h1>
      <div className="card grid gap-4 p-5 sm:grid-cols-2">
        <Alert>{error}</Alert>
        <div className="sm:col-span-2"><Field label="Name"><input required className="input" value={f.name} onChange={set('name')} /></Field></div>
        <Field label="Slug"><input className="input" value={f.slug} onChange={set('slug')} /></Field>
        <Field label="Category" hint="Pick a suggestion or type your own. Categories appear in the shop menu automatically.">
          <input className="input" maxLength={60} value={f.category} onChange={set('category')} placeholder="Christmas Tree" />
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Suggested categories">
            {SUGGESTED_CATEGORIES.map((c) => (
              <button key={c} type="button" onClick={() => setF((prev) => ({ ...prev, category: c }))}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs transition duration-200 ${f.category === c ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-800 hover:text-white'}`}>
                {c}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Selling price (₹)"><input type="number" required min="1" className="input" value={f.price} onChange={set('price')} /></Field>
        <Field label="MRP (₹)"><input type="number" min="0" className="input" value={f.mrp} onChange={set('mrp')} /></Field>
        <Field label="Stock"><input type="number" min="0" required className="input" value={f.stock} onChange={set('stock')} /></Field>
        <Field label="Dealer / seller" hint="Shown to customers as “Sold by …”">
          <input required maxLength={100} className="input" value={f.dealer_name} onChange={set('dealer_name')} placeholder="e.g. Ravi Traders" />
        </Field>
        <Field label="Image (Google Drive link)" hint="Upload the image to Drive → Share → “Anyone with the link” → paste the link here">
          <input className="input" value={f.image_url} onChange={set('image_url')} placeholder="https://drive.google.com/file/d/…/view" />
        </Field>
        <div className="sm:col-span-2"><Field label="Description"><textarea rows={4} className="input" value={f.description} onChange={set('description')} /></Field></div>
        <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
          <input type="checkbox" checked={f.is_active} onChange={set('is_active')} className="h-4 w-4" /> Visible in store
        </label>
        {f.image_url.trim() && (
          preview
            ? <img src={preview} alt="preview" referrerPolicy="no-referrer" className="h-32 w-32 rounded-lg object-cover sm:col-span-2" />
            : <p className="text-sm text-rose-600 sm:col-span-2">That doesn’t look like a Google Drive file link.</p>
        )}
      </div>
      <div className="flex gap-2">
        <button disabled={busy} className="btn-primary">{busy ? <Spinner /> : editing ? 'Save changes' : 'Create product'}</button>
        <button type="button" onClick={() => navigate('/admin/products')} className="btn-ghost">Cancel</button>
      </div>
    </form>
  );
}