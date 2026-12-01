import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { money, dateTime, FALLBACK_IMG } from '../lib/format';
import { BUSINESS } from '../lib/business';
import { useInterval } from '../lib/hooks';
import { useToast } from '../context/ToastContext';
import { Alert, PageLoader, Spinner, StatusBadge } from '../components/ui';
import Steps from '../components/Steps';

const TRACK = ['paid', 'processing', 'shipped', 'delivered'];
const CANCELLABLE = ['pending', 'paid', 'processing'];
const THIRTY_MIN = 30 * 60 * 1000;

export default function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [o, setO] = useState(null);
  const [error, setError] = useState('');
  const [polling, setPolling] = useState(false);
  const ticks = useRef(0);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => (
    api.get(`/orders/${encodeURIComponent(id)}`)
      .then((order) => {
        setO(order);
        // right after paying, keep checking for up to ~2 minutes until the payment is confirmed
        const fresh = Date.now() - new Date(order.created_at).getTime() < THIRTY_MIN;
        setPolling(order.payment_status === 'pending' && order.status === 'pending' && fresh && ticks.current < 30);
      })
      .catch((e) => setError(e.message))
  ), [id]);

  useEffect(() => { load(); }, [load]);
  useInterval(() => { ticks.current += 1; load(); }, polling ? 4000 : null);

  const cancel = async () => {
    setBusy(true);
    try {
      const updated = await api.post(`/orders/${encodeURIComponent(id)}/cancel`);
      setO(updated);
      setConfirming(false);
      toast.success(updated.payment_status === 'refunded' ? 'Order cancelled — refund started' : 'Order cancelled');
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  if (error) return <div className="container-luxe max-w-3xl py-16"><Alert>{error}</Alert></div>;
  if (!o) return <PageLoader />;

  const a = o.address || {};
  const paid = o.payment_status === 'paid';
  const refunded = o.payment_status === 'refunded';
  const cancelled = o.status === 'cancelled';
  const stage = cancelled ? -1 : TRACK.indexOf(o.status);
  const canCancel = CANCELLABLE.includes(o.status) && !cancelled;

  return (
    <div className="container-luxe max-w-4xl py-12">
      {paid && !cancelled && <Steps current={2} />}

      {paid && !cancelled && (
        <div className="rise mb-10 text-center">
          <p className="text-5xl text-gold">✦</p>
          <h1 className="mt-3">Thank you for your order</h1>
          <p className="mt-2 text-sm text-slate-500">Your payment is confirmed. We will keep this page up to date as your order ships.</p>
        </div>
      )}
      {cancelled && (
        <div className="mb-8"><Alert type={refunded ? 'success' : 'error'}>
          {refunded
            ? `This order was cancelled and your payment has been refunded. It usually reaches your account within ${BUSINESS.refundTime}.`
            : paid
              ? 'This order was cancelled. Your payment is being reviewed for a refund — please contact us if you do not hear from us shortly.'
              : 'This order was cancelled.'}
        </Alert></div>
      )}
      {!paid && !refunded && !cancelled && o.payment_status === 'pending' && (
        <div className="mb-8">
          <Alert>
            {polling
              ? <span className="flex items-center gap-2"><Spinner size={14} /> Confirming your payment… this page updates automatically.</span>
              : 'Payment for this order has not been confirmed. If you were charged, it will update automatically or the amount will be reversed by your bank within 5–7 business days.'}
          </Alert>
        </div>
      )}
      {o.payment_status === 'failed' && <div className="mb-8"><Alert>The payment for this order failed. You have not been charged for it.</Alert></div>}

      <div className="bg-white p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-6">
          <div>
            <p className="eyebrow mb-1">Order</p>
            <h2 className="text-3xl">#{o.id.slice(-8).toUpperCase()}</h2>
            <p className="mt-1 text-xs text-slate-500">{dateTime(o.created_at)}</p>
          </div>
          <div className="flex gap-2"><StatusBadge status={o.status} /><StatusBadge status={o.payment_status} /></div>
        </div>

        {paid && stage >= 0 && (
          <ol className="grid grid-cols-4 gap-2 border-b border-slate-200 py-6 text-center text-[10px] font-semibold uppercase tracking-[0.15em]">
            {TRACK.map((s, i) => (
              <li key={s} className={i <= stage ? 'text-indigo-700' : 'text-slate-400'}>
                <div className={`mb-2 h-0.5 ${i <= stage ? 'bg-gold' : 'bg-slate-200'}`} />{s === 'paid' ? 'Confirmed' : s}
              </li>
            ))}
          </ol>
        )}

        <ul className="divide-y divide-slate-200">
          {o.items.map((i) => (
            <li key={i.product_id} className="flex items-center gap-4 py-5">
              <img src={i.image_url || FALLBACK_IMG} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }} className="aspect-[4/5] w-16 bg-slate-100 object-cover" />
              <div className="flex-1">
                <p className="text-lg">{i.name}</p>
                <p className="text-sm text-slate-500">{money(i.price)} × {i.qty}{i.dealer_name && <> · Sold by {i.dealer_name}</>}</p>
              </div>
              <p className="font-semibold">{money(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>

        <div className="grid gap-8 border-t border-slate-200 pt-6 sm:grid-cols-2">
          <div>
            <p className="label">Shipping to</p>
            <p className="text-sm leading-relaxed text-slate-700">
              <b>{a.full_name}</b><br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />
              {a.city}, {a.state} — {a.pincode}<br />{a.phone}
            </p>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd>{money(o.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-600">Shipping</dt><dd>{o.shipping_fee === 0 ? 'Complimentary' : money(o.shipping_fee)}</dd></div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-2xl"><dt>{refunded ? 'Refunded' : paid ? 'Total paid' : 'Total'}</dt><dd>{money(o.total)}</dd></div>
            {o.razorpay_payment_id && <p className="pt-1 text-xs text-slate-400">Payment ref: {o.razorpay_payment_id}</p>}
          </dl>
        </div>

        {canCancel && (
          <div className="mt-8 border-t border-slate-200 pt-6">
            {!confirming ? (
              <button onClick={() => setConfirming(true)} className="link-luxe cursor-pointer text-rose-600 decoration-rose-600/40">Cancel this order</button>
            ) : (
              <div className="rounded-lg bg-slate-100 p-5">
                <p className="text-sm text-slate-800">Cancel order #{o.id.slice(-8).toUpperCase()}?</p>
                <p className="mt-1 text-xs text-slate-500">
                  {paid ? `You will be refunded ${money(o.total)} to your original payment method within ${BUSINESS.refundTime}.` : 'This order has not been paid, so nothing will be refunded.'}
                  {' '}This cannot be undone. <Link to="/refund-policy" className="underline">Refund policy</Link>
                </p>
                <div className="mt-4 flex gap-3">
                  <button onClick={cancel} disabled={busy} className="btn-danger !py-2">{busy ? <Spinner size={14} /> : 'Yes, cancel order'}</button>
                  <button onClick={() => setConfirming(false)} disabled={busy} className="btn-ghost !py-2">Keep order</button>
                </div>
              </div>
            )}
          </div>
        )}
        {!canCancel && !cancelled && o.status !== 'delivered' && (
          <p className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500">This order has shipped and can no longer be cancelled. Problem with an item? See our <Link to="/refund-policy" className="underline">Refund &amp; cancellation policy</Link>.</p>
        )}
      </div>

      <div className="mt-8 flex gap-8">
        <Link to="/orders" className="link-luxe">All orders</Link>
        <Link to="/shop" className="link-luxe">Continue shopping</Link>
      </div>
    </div>
  );
}
