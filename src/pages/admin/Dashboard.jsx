import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, Receipt, Users, Package } from 'lucide-react';
import { api } from '../../lib/api';
import { money, dateTime } from '../../lib/format';
import { Alert, PageLoader, StatusBadge } from '../../components/ui';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/stats').then(setS).catch((e) => setError(e.message)); }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!s) return <PageLoader />;

  const cards = [
    ['Revenue', money(s.revenue), IndianRupee, 'bg-indigo-50 text-indigo-700'],
    ['Orders', s.orders, Receipt, 'bg-rose-50 text-rose-600'],
    ['Customers', s.customers, Users, 'bg-amber-100 text-amber-700'],
    ['Products', s.products, Package, 'bg-slate-100 text-slate-700'],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      {s.needsReview > 0 && (
        <Link to="/admin/orders" className="block rounded-lg bg-amber-100 p-4 text-sm text-amber-700 hover:opacity-80">
          <b>{s.needsReview} order(s) need your attention</b> — stock ran out before payment, or a payment arrived after the order was cancelled. Review →
        </Link>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon, color]) => (
          <div key={label} className="card flex items-center gap-4 p-4">
            <span className={`flex h-11 w-11 items-center justify-center ${color}`}><Icon size={20} /></span>
            <div><p className="text-xs uppercase tracking-wide text-slate-400">{label}</p><p className="text-xl font-bold">{value}</p></div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-4"><h2 className="font-bold">Recent orders</h2><Link to="/admin/orders" className="text-sm text-indigo-600">View all</Link></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50"><tr><th className="th">Order</th><th className="th">Customer</th><th className="th">Date</th><th className="th">Status</th><th className="th">Total</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {s.recentOrders.length === 0 && <tr><td className="td text-slate-400" colSpan={5}>No orders yet.</td></tr>}
              {s.recentOrders.map((o) => (
                <tr key={o.id}>
                  <td className="td font-mono text-xs">#{o.id.slice(-8).toUpperCase()}</td>
                  <td className="td">{o.customer?.full_name}<br /><span className="text-xs text-slate-400">{o.customer?.email}</span></td>
                  <td className="td text-xs">{dateTime(o.created_at)}</td>
                  <td className="td"><StatusBadge status={o.status} /></td>
                  <td className="td font-semibold">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-4">
        <h2 className="mb-3 font-bold">Low stock (≤ 5)</h2>
        {s.lowStock.length === 0 ? <p className="text-sm text-slate-400">All good.</p> : (
          <ul className="space-y-2 text-sm">
            {s.lowStock.map((p) => (
              <li key={p.id} className="flex justify-between">
                <Link to={`/admin/products/${p.id}/edit`} className="text-indigo-600 hover:underline">{p.name}</Link>
                <span className={`badge ${p.stock === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>{p.stock} left</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}