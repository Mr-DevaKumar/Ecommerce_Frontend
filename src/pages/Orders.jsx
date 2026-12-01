import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { money, dateTime } from '../lib/format';
import { Alert, Empty, PageLoader, StatusBadge } from '../components/ui';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.get('/orders').then(setOrders).catch((e) => setError(e.message)); }, []);

  if (error) return <div className="container-luxe max-w-3xl py-16"><Alert>{error}</Alert></div>;
  if (!orders) return <PageLoader />;

  return (
    <div className="container-luxe max-w-4xl py-14">
      <div className="mb-10 text-center"><p className="eyebrow mb-3">Account</p><h1>Your orders</h1></div>
      {!orders.length ? (
        <Empty title="No orders yet" subtitle="When you place an order it will appear here."
          action={<Link to="/shop" className="btn-primary mt-4">Start shopping</Link>} />
      ) : (
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {orders.map((o) => (
            <li key={o.id}>
              <Link to={`/orders/${o.id}`} className="block py-6 transition hover:bg-white sm:px-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-serif text-xl">#{o.id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-slate-500">{dateTime(o.created_at)} · {o.items.length} item{o.items.length === 1 ? '' : 's'}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={o.status === 'cancelled' ? (o.payment_status === 'refunded' ? 'refunded' : 'cancelled') : o.payment_status === 'paid' ? o.status : o.payment_status} />
                    <span className="font-semibold">{money(o.total)}</span>
                  </div>
                </div>
                <p className="mt-2 truncate text-sm text-slate-500">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
