import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { MOCKS } from '../lib/env';
import { Alert, Field, Spinner } from '../components/ui';
import AuthShell from '../components/AuthShell';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // ONE form for both roles. The backend tells us the role.
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await signIn(form.email.trim(), form.password);
      const me = await api.get('/auth/me');
      const fallback = me.role === 'admin' ? '/admin' : '/';
      navigate(state?.from || fallback, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally { setBusy(false); }
  };

  const fill = (email, password) => setForm({ email, password });

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue">
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Alert>{error}</Alert>
        <Field label="Email">
          <input type="email" required autoComplete="email" className="input" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Password">
          <input type="password" required autoComplete="current-password" className="input" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <button disabled={busy} className="btn-primary w-full">{busy ? <Spinner /> : 'Sign in'}</button>
        <p className="text-center text-sm text-slate-500">
          New here? <Link to="/signup" state={state} className="link-luxe">Create an account</Link>
        </p>
      </form>

      {MOCKS && (
        <div className="mt-8 border border-dashed border-slate-300 p-4 text-xs text-slate-600">
          <p className="mb-2 font-semibold">Demo accounts (mock mode)</p>
          <div className="flex gap-2">
            <button onClick={() => fill('admin@shop.com', 'admin123')} className="btn-ghost flex-1 !px-2 !py-2">Admin</button>
            <button onClick={() => fill('user@shop.com', 'user123')} className="btn-ghost flex-1 !px-2 !py-2">Customer</button>
          </div>
        </div>
      )}
    </AuthShell>
  );
}