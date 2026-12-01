import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, Receipt, Users, Store } from 'lucide-react';

const links = [
  ['/admin', 'Dashboard', LayoutDashboard, true],
  ['/admin/products', 'Products', Package],
  ['/admin/orders', 'Orders', Receipt],
  ['/admin/customers', 'Customers', Users],
];

export default function AdminLayout() {
  const cls = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.15em] whitespace-nowrap transition ${isActive ? 'bg-indigo-700 text-slate-50' : 'text-slate-600 hover:bg-slate-100'}`;
  return (
    <div className="container-luxe flex flex-col gap-8 py-10 lg:flex-row">
      <aside className="lg:w-60 lg:shrink-0">
        <div className="card p-3 lg:sticky lg:top-32">
          <p className="eyebrow px-4 pb-3 pt-2">Atelier admin</p>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Admin">
            {links.map(([to, label, Icon, end]) => (
              <NavLink key={to} to={to} end={end} className={cls}><Icon size={15} strokeWidth={1.6} /> {label}</NavLink>
            ))}
          </nav>
          <NavLink to="/" className="mt-3 flex items-center gap-3 border-t border-slate-200 px-4 pt-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-gold">
            <Store size={15} /> View store
          </NavLink>
        </div>
      </aside>
      <section className="min-w-0 flex-1"><Outlet /></section>
    </div>
  );
}
