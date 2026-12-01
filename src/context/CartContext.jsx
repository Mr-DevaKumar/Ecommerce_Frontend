/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useToast } from './ToastContext';
import { computeTotals } from '../lib/pricing';
import { api } from '../lib/api';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
const KEY = 'cart_v1';
const MAX_LINE_QTY = 20;

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!Array.isArray(raw)) return [];
    // defend against a corrupted / hand-edited cart
    return raw
      .filter((i) => i && typeof i.id === 'string' && Number.isFinite(Number(i.price)) && Number.isInteger(i.qty) && i.qty > 0)
      .slice(0, 50);
  } catch { return []; }
}

export function CartProvider({ children }) {
  const toast = useToast();
  const [items, setItems] = useState(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage full / blocked */ }
  }, [items]);

  // keep several open tabs in sync
  useEffect(() => {
    const on = (e) => { if (e.key === KEY) setItems(load()); };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);

  const add = (product, qty = 1) => {
    if (!product || product.stock <= 0) { toast.error('This item is sold out'); return; }
    setItems((prev) => {
      const found = prev.find((i) => i.id === product.id);
      const cap = Math.min(product.stock, MAX_LINE_QTY);
      const nextQty = Math.min((found?.qty || 0) + qty, cap);
      if (found) return prev.map((i) => (i.id === product.id ? { ...i, qty: nextQty, stock: product.stock } : i));
      return [...prev, {
        id: product.id, name: product.name, dealer_name: product.dealer_name, price: product.price, mrp: product.mrp,
        image_url: product.image_url, stock: product.stock, qty: Math.min(qty, cap),
      }];
    });
    toast.success(`${product.name} added to bag`);
  };
  const setQty = (id, qty) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock, MAX_LINE_QTY)) } : i)));
  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  const clear = () => setItems([]);

  /**
   * Refresh prices/stock from the server. Removes items that are no longer sold,
   * clamps quantities to stock. Returns a list of human-readable changes.
   */
  const sync = async () => {
    if (!items.length) return [];
    let fresh;
    try { fresh = await api.get(`/products/by-ids?ids=${items.map((i) => i.id).join(',')}`); }
    catch { return []; } // offline / server hiccup: keep the cart as it is
    const byId = new Map(fresh.map((p) => [p.id, p]));
    const notes = [];
    const next = [];
    for (const i of items) {
      const p = byId.get(i.id);
      if (!p) { notes.push(`“${i.name}” is no longer available and was removed.`); continue; }
      const price = Number(p.price);
      if (price !== Number(i.price)) notes.push(`The price of “${p.name}” changed to ₹${price}.`);
      let qty = i.qty;
      if (p.stock <= 0) notes.push(`“${p.name}” is sold out. Remove it to continue.`);
      else if (qty > p.stock) { qty = p.stock; notes.push(`Only ${p.stock} of “${p.name}” left; quantity updated.`); }
      next.push({ ...i, name: p.name, dealer_name: p.dealer_name, price, mrp: p.mrp, image_url: p.image_url, stock: p.stock, qty: Math.max(1, qty) });
    }
    setItems(next);
    return notes;
  };

  const { subtotal, shipping, total } = computeTotals(items);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const hasUnavailable = items.some((i) => i.stock <= 0);

  return (
    // eslint-disable-next-line react-hooks/exhaustive-deps
    <Ctx.Provider value={useMemo(() => ({ items, add, setQty, remove, clear, sync, count, subtotal, shipping, total, hasUnavailable }), [items])}>
      {children}
    </Ctx.Provider>
  );
}
