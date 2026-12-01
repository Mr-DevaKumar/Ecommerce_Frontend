import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MOCKS } from '../lib/env';
import { Alert, Field, Spinner } from '../components/ui';
import AuthShell from '../components/AuthShell';

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setInfo('');
    if (form.password.length < 10 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      return setError('Password must be at least 10 characters and include a letter and a number');
    }
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (!/^[6-9]\d{9}$/.test(form.phone)) return setError('Enter a valid 10-digit Indian mobile number');

    setBusy(true);
    try {
      await signUp({ email: form.email.trim(), password: form.password, fullName: form.fullName.trim(), phone: form.phone });
      if (MOCKS) navigate(state?.from || '/', { replace: true });
      else setInfo('Account created! Check your email to confirm, then login.');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="Join to place and track your orders">
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Alert>{error}</Alert>
        <Alert type="success">{info}</Alert>
        <Field label="Full name"><input required className="input" value={form.fullName} onChange={set('fullName')} /></Field>
        <Field label="Email"><input type="email" required className="input" value={form.email} onChange={set('email')} /></Field>
        <Field label="Mobile number"><input required inputMode="numeric" maxLength={10} className="input" value={form.phone} onChange={set('phone')} /></Field>
        <Field label="Password" hint="At least 10 characters, with a letter and a number"><input type="password" required autoComplete="new-password" minLength={10} className="input" value={form.password} onChange={set('password')} /></Field>
        <Field label="Confirm password"><input type="password" required autoComplete="new-password" className="input" value={form.confirm} onChange={set('confirm')} /></Field>
        <button disabled={busy} className="btn-primary w-full">{busy ? <Spinner /> : 'Create account'}</button>
        <p className="-mt-2 text-center text-xs leading-relaxed text-slate-500">
          By creating an account you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy-policy" className="underline">Privacy policy</Link>.
        </p>
        <p className="text-center text-sm text-slate-500">
          Already registered? <Link to="/login" state={state} className="link-luxe">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}