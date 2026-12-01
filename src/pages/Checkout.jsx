import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { api } from '../lib/api';
import { MOCKS, STORE_NAME } from '../lib/env';
import { loadRazorpay } from '../lib/razorpay';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { money } from '../lib/format';
import { Alert, Empty, Field, Spinner } from '../components/ui';
import Steps from '../components/Steps';

const EMPTY = { full_name: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' };

export default function Checkout() {
  const { items, subtotal, shipping, total, clear, sync } = useCart();
  const { profile, user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [a, setA] = useState({ ...EMPTY, full_name: profile?.full_name || '', phone: profile?.phone || '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setA({ ...a, [k]: e.target.value });

  // tolerate "+91 98765 43210", "098765-43210" etc.
  const phoneDigits = a.phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  const pinDigits = a.pincode.replace(/\D/g, '');

  const validate = () => {
    if (!a.full_name.trim() || !a.line1.trim() || !a.city.trim() || !a.state.trim()) return 'Please fill all address fields';
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) return 'Enter a valid 10-digit mobile number';
    if (!/^\d{6}$/.test(pinDigits)) return 'Enter a valid 6-digit pincode';
    return '';
  };

  const pay = async () => {
    if (busy) return; // double-click guard
    const v = validate();
    if (v) return setError(v);
    if (!items.length) return setError('Your bag is empty');
    setError(''); setBusy(true);

    try {
      // 0. Re-check prices and stock first so the customer never pays for a stale bag
      const notes = await sync();
      if (notes.length) {
        setError(`Your bag changed: ${notes.join(' ')} Please review it and try again.`);
        setBusy(false);
        return;
      }

      const address = { ...a, phone: phoneDigits, pincode: pinDigits };

      // 1. Server recomputes prices from DB and creates the Razorpay order
      const { orderId, razorpayOrderId, amount, currency, keyId } = await api.post('/payments/create-order', {
        items: items.map((i) => ({ product_id: i.id, qty: i.qty })),
        address,
      });

      const onSuccess = async (payload) => {
        let verified = true;
        try {
          // 2. Server verifies the HMAC signature before marking paid
          await api.post('/payments/verify', { orderId, ...payload });
        } catch { verified = false; }
        // Money has already been taken, so ALWAYS empty the bag and show the order page:
        // that page keeps checking until the webhook/verification confirms, so the customer never pays twice.
        clear();
        toast[verified ? 'success' : 'error'](verified ? 'Payment successful! Order placed.' : 'Payment received — confirming your order…');
        setBusy(false);
        navigate(`/orders/${orderId}`, { replace: true });
      };

      if (MOCKS) {
        await onSuccess({ razorpay_order_id: razorpayOrderId, razorpay_payment_id: `pay_mock_${Date.now()}`, razorpay_signature: 'mock' });
        return;
      }

      if (!(await loadRazorpay())) throw new Error('Could not load Razorpay. Check your connection and try again.');

      const rzp = new window.Razorpay({
        key: keyId,
        amount, currency,
        order_id: razorpayOrderId,
        name: STORE_NAME,
        description: `Order ${orderId.slice(-8).toUpperCase()}`,
        prefill: { name: a.full_name, email: profile?.email || user?.email, contact: phoneDigits },
        notes: { orderId },
        theme: { color: '#a4161a' },
        handler: onSuccess,
        modal: { ondismiss: () => { setBusy(false); setError('Payment cancelled. Your bag is still saved.'); } },
      });
      rzp.on('payment.failed', (r) => { setBusy(false); setError(r.error?.description || 'Payment failed. Please try again.'); });
      rzp.open();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  if (!items.length && !busy) {
    return (
      <div className="container-luxe max-w-3xl py-20">
        <Empty title="Your bag is empty" subtitle="Add something to your bag before checking out."
          action={<Link to="/shop" className="btn-primary mt-4">Continue shopping</Link>} />
      </div>
    );
  }
  return (
    <div className="container-luxe py-12">
      <Steps current={1} />
      <h1 className="mb-10 text-center">Delivery &amp; payment</h1>
      <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="mb-6 text-2xl">Shipping address</h2>
          <Alert>{error}</Alert>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Field label="Full name"><input className="input" autoComplete="name" maxLength={120} value={a.full_name} onChange={set('full_name')} /></Field>
            <Field label="Mobile"><input className="input" autoComplete="tel-national" inputMode="numeric" maxLength={10} value={a.phone} onChange={set('phone')} /></Field>
            <div className="sm:col-span-2"><Field label="Address line 1"><input className="input" autoComplete="address-line1" maxLength={120} value={a.line1} onChange={set('line1')} placeholder="House no, street, area" /></Field></div>
            <div className="sm:col-span-2"><Field label="Address line 2 (optional)"><input className="input" autoComplete="address-line2" maxLength={120} value={a.line2} onChange={set('line2')} placeholder="Landmark" /></Field></div>
            <Field label="City"><input className="input" autoComplete="address-level2" maxLength={120} value={a.city} onChange={set('city')} /></Field>
            <Field label="State"><input className="input" autoComplete="address-level1" maxLength={120} value={a.state} onChange={set('state')} /></Field>
            <Field label="Pincode"><input className="input" autoComplete="postal-code" inputMode="numeric" maxLength={6} value={a.pincode} onChange={set('pincode')} /></Field>
          </div>
        </div>

        <aside className="h-fit bg-white p-7 lg:sticky lg:top-32">
          <h2 className="mb-5 text-2xl">Your order</h2>
          <ul className="mb-5 space-y-3 text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3">
                <span className="text-slate-600">{i.name} <span className="text-slate-400">× {i.qty}</span></span>
                <span className="font-medium">{money(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-3 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd>{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-600">Shipping</dt><dd>{shipping === 0 ? 'Complimentary' : money(shipping)}</dd></div>
            <div className="flex justify-between border-t border-slate-200 pt-4 font-serif text-2xl"><dt>Total</dt><dd>{money(total)}</dd></div>
          </dl>
          <button onClick={pay} disabled={busy || !items.length} className="btn-primary mt-6 w-full">
            {busy ? <Spinner /> : <><Lock size={14} /> Pay {money(total)}</>}
          </button>
          <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">
            By paying you agree to our <Link to="/terms" className="underline">Terms</Link>, <Link to="/privacy-policy" className="underline">Privacy</Link> and <Link to="/refund-policy" className="underline">Refund &amp; cancellation</Link> policies.
          </p>
          <p className="mt-2 text-center text-xs text-slate-500">
            {MOCKS ? 'Mock mode — payment is simulated' : 'UPI, cards, netbanking & wallets · secured by Razorpay'}
          </p>
        </aside>
      </div>
    </div>
  );
}