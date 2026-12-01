import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { money, FALLBACK_IMG } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { Alert, PageLoader } from '../../components/ui';

export default function AdminProducts() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const toast = useToast();

  const load = () => api.get('/admin/products').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const toggle = async (p) => {
    try { await api.patch(`/admin/products/${p.id}`, { is_active: !p.is_active }); load(); }
    catch (e) { toast.error(e.message); }
  };
  const del = async (p) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try { await api.del(`/admin/products/${p.id}`); toast.success('Product deleted'); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (error) return <Alert>{error}</Alert>;
  if (!items) return <PageLoader />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products ({items.length})</h1>
        <Link to="/admin/products/new" className="btn-primary"><Plus size={14} /> Add product</Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50"><tr><th className="th">Product</th><th className="th">Dealer</th><th className="th">Category</th><th className="th">Price</th><th className="th">Stock</th><th className="th">Active</th><th className="th">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((p) => (
              <tr key={p.id}>
                <td className="td"><div className="flex items-center gap-3"><img src={p.image_url || FALLBACK_IMG} alt="" referrerPolicy="no-referrer" className="h-12 w-10 bg-slate-100 object-cover" /><span className="font-medium">{p.name}</span></div></td>
                <td className="td">{p.dealer_name}</td>
                <td className="td">{p.category}</td>
                <td className="td">{money(p.price)}</td>
                <td className="td"><span className={`badge ${p.stock === 0 ? 'bg-rose-100 text-rose-700' : p.stock <= 5 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{p.stock}</span></td>
                <td className="td"><button onClick={() => toggle(p)} className={`badge cursor-pointer ${p.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>{p.is_active ? 'Live' : 'Hidden'}</button></td>
                <td className="td">
                  <div className="flex gap-2">
                    <Link to={`/admin/products/${p.id}/edit`} className="btn-ghost !px-2 !py-1"><Pencil size={14} /></Link>
                    <button onClick={() => del(p)} className="btn-danger !px-2 !py-1"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}