import { useEffect, useState } from 'react';
import { X, Search } from 'lucide-react';
import { api } from '../../lib/api';
import { money, dateTime } from '../../lib/format';
import { Alert, Empty, PageLoader, StatusBadge } from '../../components/ui';

export default function AdminCustomers() {
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      api.get(`/admin/customers?search=${encodeURIComponent(search)}`)
        .then(setRows)
        .catch((e) => setError(e.message));
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const openDetail = async (id) => {
    try {
      setDetail(await api.get(`/admin/customers/${id}`));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Customers</h1>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, email or phone"
            className="input w-64 pl-9"
          />
        </div>
      </div>

      <Alert>{error}</Alert>

      {!rows ? (
        <PageLoader />
      ) : rows.length === 0 ? (
        <Empty title="No customers found" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="th">Name</th>
                <th className="th">Email</th>
                <th className="th">Phone</th>
                <th className="th">Joined</th>
                <th className="th">Orders</th>
                <th className="th">Spent</th>
                <th className="th"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="td font-medium">{c.full_name}</td>
                  <td className="td">{c.email}</td>
                  <td className="td">{c.phone || '—'}</td>
                  <td className="td text-xs">{dateTime(c.created_at)}</td>
                  <td className="td">{c.orders_count}</td>
                  <td className="td font-semibold">{money(c.total_spent)}</td>
                  <td className="td">
                    <button
                      onClick={() => openDetail(c.id)}
                      className="btn-ghost !px-2 !py-1 !text-xs"
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="card max-h-[85vh] w-full max-w-lg overflow-y-auto p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">{detail.full_name}</h2>
                <p className="text-sm text-slate-500">
                  {detail.email} · {detail.phone || 'no phone'}
                </p>
                <p className="text-xs text-slate-400">
                  Customer since {dateTime(detail.created_at)}
                </p>
              </div>
              <button
                onClick={() => setDetail(null)}
                className="cursor-pointer text-slate-400"
              >
                <X size={18} />
              </button>
            </div>

            <h3 className="label mt-5">Order history ({detail.orders.length})</h3>
            {detail.orders.length === 0 ? (
              <p className="text-sm text-slate-400">No orders yet.</p>
            ) : (
              <ul className="space-y-3">
                {detail.orders.map((o) => (
                  <li key={o.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs">
                        #{o.id.slice(-8).toUpperCase()}
                      </span>
                      <StatusBadge status={o.status} />
                      <b>{money(o.total)}</b>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {dateTime(o.created_at)} —{' '}
                      {o.items.map((i) => `${i.name}×${i.qty}`).join(', ')}
                    </p>
                    {o.address && (
                      <p className="mt-1 text-xs text-slate-400">
                        📍 {o.address.line1}, {o.address.city}, {o.address.state} —{' '}
                        {o.address.pincode}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}