import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../../lib/api';
import { money, dateTime, ORDER_STATUSES, EDITABLE_STATUSES } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { Alert, Empty, PageLoader, StatusBadge } from '../../components/ui';
import Select from '../../components/Select';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function AdminOrders() {
  const [status, setStatus] = useState('');
  const [reload, setReload] = useState(0);
  const [open, setOpen] = useState(null);
  // result is tagged with the query it belongs to: "loading" == "result is stale"
  const key = `${status}|${reload}`;
  const [res, setRes] = useState({ key: null, data: null, error: '' });
  const orders = res.key === key ? res.data : null;
  const error = res.error;
  const toast = useToast();

  const load = () => setReload((n) => n + 1);
  useEffect(() => {
    let live = true;
    api.get(`/admin/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`)
      .then((d) => live && setRes({ key, data: d, error: '' }))
      .catch((e) => live && setRes({ key, data: null, error: e.message }));
    return () => { live = false; };
  }, [status, key]);

  const change = async (id, next) => {
    if (next === 'cancelled' && !confirm('Cancel this order?\n\nA paid order is refunded in full through Razorpay and its stock is restored. This cannot be undone.')) return;
    try { await api.patch(`/admin/orders/${id}/status`, { status: next }); toast.success(next === 'cancelled' ? 'Order cancelled' : 'Status updated'); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (error) return <Alert>{error}</Alert>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Orders</h1>
        <Select label="Filter orders by status" shape="box" align="right" value={status} onChange={setStatus}
          options={[{ value: '', label: 'All statuses' }, ...ORDER_STATUSES.map((s) => ({ value: s, label: cap(s) }))]} />
      </div>

      {!orders ? <PageLoader /> : orders.length === 0 ? <Empty title="No orders found" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50"><tr><th className="th"></th><th className="th">Order</th><th className="th">Customer</th><th className="th">Date</th><th className="th">Payment</th><th className="th">Total</th><th className="th">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <>
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="td"><button onClick={() => setOpen(open === o.id ? null : o.id)} className="cursor-pointer text-slate-400">{open === o.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button></td>
                    <td className="td font-mono text-xs">#{o.id.slice(-8).toUpperCase()}{o.needs_review && <span className="badge ml-2 bg-amber-100 text-amber-700" title="Stock ran out, or a payment arrived after cancellation">Review</span>}</td>
                    <td className="td">{o.customer?.full_name}<br /><span className="text-xs text-slate-400">{o.customer?.phone}</span></td>
                    <td className="td text-xs">{dateTime(o.created_at)}</td>
                    <td className="td"><StatusBadge status={o.payment_status} /></td>
                    <td className="td font-semibold">{money(o.total)}</td>
                    <td className="td">
                      {o.status === 'cancelled' && o.payment_status === 'paid' ? (
                        <button onClick={() => change(o.id, 'cancelled')} className="btn-danger !px-3 !py-1.5 !text-xs">Refund now</button>
                      ) : (
                      <Select label={`Order ${o.id.slice(-8).toUpperCase()} status`} size="sm" shape="box" align="right"
                        value={o.status} disabled={o.status === 'cancelled' || o.payment_status === 'refunded'} onChange={(v) => change(o.id, v)}
                        options={[...new Set([o.status, ...EDITABLE_STATUSES])].map((s) => ({ value: s, label: cap(s), disabled: !EDITABLE_STATUSES.includes(s) }))} />
                      )}
                    </td>
                  </tr>
                  {open === o.id && (
                    <tr key={`${o.id}-detail`} className="bg-slate-50">
                      <td className="td" colSpan={7}>
                        <div className="grid gap-6 sm:grid-cols-2">
                          <div>
                            <p className="label">Items</p>
                            <ul className="space-y-1 text-sm">
                              {o.items.map((i) => <li key={i.product_id}>{i.name} × {i.qty} — <b>{money(i.price * i.qty)}</b>{i.dealer_name && <span className="text-xs text-slate-400"> · Dealer: {i.dealer_name}</span>}</li>)}
                            </ul>
                            <p className="mt-2 text-xs text-slate-500">Subtotal {money(o.subtotal)} · Shipping {money(o.shipping_fee)}</p>
                            {o.razorpay_payment_id && <p className="text-xs text-slate-400">Razorpay: {o.razorpay_payment_id}</p>}
                          </div>
                          <div>
                            <p className="label">Ship to</p>
                            <p className="text-sm leading-relaxed">
                              <b>{o.address?.full_name}</b> · {o.address?.phone}<br />
                              {o.address?.line1}{o.address?.line2 ? `, ${o.address.line2}` : ''}<br />
                              {o.address?.city}, {o.address?.state} — {o.address?.pincode}<br />
                              <span className="text-slate-500">{o.customer?.email}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}