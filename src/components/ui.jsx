import { Loader2 } from 'lucide-react';
import { STATUS_STYLES } from '../lib/format';

export const Spinner = ({ size = 18 }) => <Loader2 size={size} className="animate-spin" />;

export const PageLoader = () => (
  <div className="flex h-72 items-center justify-center text-gold" role="status" aria-label="Loading"><Spinner size={26} /></div>
);

export const Alert = ({ children, type = 'error' }) =>
  !children ? null : (
    <div role={type === 'error' ? 'alert' : 'status'}
      className={`border-l-2 px-4 py-3 text-sm ${type === 'error' ? 'border-rose-600 bg-rose-50 text-rose-700' : 'border-indigo-600 bg-indigo-50 text-indigo-700'}`}>
      {children}
    </div>
  );

export const Empty = ({ title = 'Nothing here yet', subtitle, action }) => (
  <div className="flex flex-col items-center gap-3 border border-dashed border-slate-300 px-6 py-20 text-center">
    <span className="font-serif text-4xl text-gold">✦</span>
    <p className="font-serif text-2xl text-slate-900">{title}</p>
    {subtitle && <p className="max-w-sm text-sm text-slate-500">{subtitle}</p>}
    {action}
  </div>
);

export const StatusBadge = ({ status }) => (
  <span className={`badge ${STATUS_STYLES[status] || 'bg-slate-100 text-slate-600'}`}>{status}</span>
);

export const Field = ({ label, children, hint }) => (
  <div>
    <label className="label">{label}</label>
    {children}
    {hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>}
  </div>
);

export const SectionTitle = ({ eyebrow, title, action }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
    <div>
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h2 className="text-3xl sm:text-4xl">{title}</h2>
    </div>
    {action}
  </div>
);
