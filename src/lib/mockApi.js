/* Fake backend so the UI is fully clickable before Node exists. */
const DB_KEY = 'mock_db_v1';
const SESSION_KEY = 'mock_session_v1';
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const uid = (p) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

const SEED_PRODUCTS = [
  ['Wireless Headphones', 'Electronics', 2499, 3999, 24, 'Over-ear Bluetooth headphones with 40h battery life and deep bass.'],
  ['Smart Watch Pro', 'Electronics', 3999, 5999, 15, 'AMOLED display, heart-rate + SpO2 tracking, 7-day battery.'],
  ['Cotton T-Shirt', 'Fashion', 599, 999, 60, '100% combed cotton, regular fit, bio-washed for softness.'],
  ['Running Shoes', 'Fashion', 1899, 2999, 32, 'Lightweight mesh upper with cushioned EVA sole.'],
  ['Stainless Steel Bottle', 'Home', 749, 1199, 45, '1L double-wall insulated bottle. Hot 12h / cold 24h.'],
  ['Ceramic Coffee Mug', 'Home', 349, 599, 80, '350ml matte-finish mug, microwave and dishwasher safe.'],
  ['Backpack 25L', 'Accessories', 1299, 1999, 0, 'Water-resistant laptop backpack with USB charging port.'],
  ['Mechanical Keyboard', 'Electronics', 4499, 6499, 9, 'Hot-swappable blue switches, RGB backlight, TKL layout.'],
  ['Desk Lamp', 'Home', 899, 1499, 27, 'Dimmable LED lamp with 3 colour temperatures and touch control.'],
  ['Sunglasses', 'Accessories', 999, 1799, 38, 'UV400 polarised lenses with lightweight metal frame.'],
].map(([name, category, price, mrp, stock, description], i) => ({
  id: `p${i + 1}`,
  name, category, price, mrp, stock, description,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  image_url: `https://picsum.photos/seed/shop${i + 1}/600/600`,
  is_active: true,
  created_at: new Date(Date.now() - i * 864e5).toISOString(),
}));

const SEED_USERS = [
  { id: 'u_admin', email: 'admin@shop.com', password: 'admin123', full_name: 'Store Admin', phone: '9000000001', role: 'admin', created_at: new Date().toISOString() },
  { id: 'u_cust', email: 'user@shop.com', password: 'user123', full_name: 'Rahul Kumar', phone: '9000000002', role: 'customer', created_at: new Date().toISOString() },
];

function load() {
  const raw = localStorage.getItem(DB_KEY);
  if (raw) return JSON.parse(raw);
  const fresh = { products: SEED_PRODUCTS, users: SEED_USERS, orders: [] };
  localStorage.setItem(DB_KEY, JSON.stringify(fresh));
  return fresh;
}
const save = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));
const publicUser = (u) => (u ? { id: u.id, email: u.email, full_name: u.full_name, phone: u.phone, role: u.role, created_at: u.created_at } : null);
const currentUser = (db) => db.users.find((u) => u.id === localStorage.getItem(SESSION_KEY)) || null;
const needUser = (db) => { const u = currentUser(db); if (!u) throw new Error('Not authenticated'); return u; };
const needAdmin = (db) => { const u = needUser(db); if (u.role !== 'admin') throw new Error('Admin access required'); return u; };
const withCustomer = (db, o) => ({ ...o, customer: publicUser(db.users.find((u) => u.id === o.user_id)) });

/* ---------- auth adapter ---------- */
export const mockAuth = {
  async getToken() { return localStorage.getItem(SESSION_KEY) ? 'mock-token' : null; },
  onSession(cb) {
    const emit = () => cb(localStorage.getItem(SESSION_KEY) ? { user: { id: localStorage.getItem(SESSION_KEY) } } : null);
    setTimeout(emit, 0);
    window.addEventListener('mock-auth', emit);
    return () => window.removeEventListener('mock-auth', emit);
  },
  async signIn(email, password) {
    await wait();
    const db = load();
    const u = db.users.find((x) => x.email === email.trim().toLowerCase());
    if (!u || u.password !== password) throw new Error('Invalid email or password');
    localStorage.setItem(SESSION_KEY, u.id);
    window.dispatchEvent(new Event('mock-auth'));
  },
  async signUp({ email, password, fullName, phone }) {
    await wait();
    const db = load();
    email = email.trim().toLowerCase();
    if (db.users.some((x) => x.email === email)) throw new Error('Email already registered');
    const u = { id: uid('u'), email, password, full_name: fullName, phone, role: email.startsWith('admin') ? 'admin' : 'customer', created_at: new Date().toISOString() };
    db.users.push(u); save(db);
    localStorage.setItem(SESSION_KEY, u.id);
    window.dispatchEvent(new Event('mock-auth'));
  },
  async signOut() {
    localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event('mock-auth'));
  },
};

/* ---------- request router ---------- */
export async function mockRequest(method, path, body) {
  await wait();
  const db = load();
  const url = new URL(path, 'http://mock');
  const p = url.pathname.replace(/\/$/, '');
  const q = url.searchParams;
  const route = `${method} ${p}`;
  const ok = (data) => { save(db); return structuredClone(data); };

  if (route === 'GET /auth/me') return ok(publicUser(needUser(db)));

  if (route === 'PATCH /me') {
    const u = needUser(db);
    Object.assign(u, { full_name: body.full_name ?? u.full_name, phone: body.phone ?? u.phone });
    return ok(publicUser(u));
  }

  if (route === 'GET /categories' || route === 'GET /products/categories') return ok([...new Set(db.products.map((x) => x.category))].sort());

  if (route === 'GET /products') {
    let items = db.products.filter((x) => x.is_active);
    const s = (q.get('search') || '').toLowerCase();
    if (s) items = items.filter((x) => `${x.name} ${x.category} ${x.description}`.toLowerCase().includes(s));
    if (q.get('category')) items = items.filter((x) => x.category === q.get('category'));
    const sort = q.get('sort') || 'newest';
    const cmp = {
      newest: (a, b) => new Date(b.created_at) - new Date(a.created_at),
      price_asc: (a, b) => a.price - b.price,
      price_desc: (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name),
    }[sort];
    items = [...items].sort(cmp);
    const page = Number(q.get('page') || 1), limit = Number(q.get('limit') || 12);
    return ok({ items: items.slice((page - 1) * limit, page * limit), total: items.length, page, pages: Math.max(1, Math.ceil(items.length / limit)) });
  }

  let m = p.match(/^\/products\/([^/]+)$/);
  if (method === 'GET' && m) {
    const prod = db.products.find((x) => x.id === m[1] || x.slug === m[1]);
    if (!prod) throw new Error('Product not found');
    return ok(prod);
  }

  if (route === 'GET /orders') {
    const u = needUser(db);
    return ok(db.orders.filter((o) => o.user_id === u.id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
  }
  m = p.match(/^\/orders\/([^/]+)$/);
  if (method === 'GET' && m) {
    const u = needUser(db);
    const o = db.orders.find((x) => x.id === m[1] && (x.user_id === u.id || u.role === 'admin'));
    if (!o) throw new Error('Order not found');
    return ok(withCustomer(db, o));
  }

  if (route === 'POST /payments/create-order') {
    const u = needUser(db);
    const lines = (body.items || []).map(({ product_id, qty }) => {
      const prod = db.products.find((x) => x.id === product_id);
      if (!prod) throw new Error('Product unavailable');
      if (prod.stock < qty) throw new Error(`${prod.name}: only ${prod.stock} left`);
      return { product_id: prod.id, name: prod.name, image_url: prod.image_url, price: prod.price, qty: Number(qty) };
    });
    if (!lines.length) throw new Error('Cart is empty');
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const shipping = subtotal >= 999 ? 0 : 49;
    const order = {
      id: uid('ord'), user_id: u.id, items: lines, subtotal, shipping_fee: shipping, total: subtotal + shipping,
      status: 'pending', payment_status: 'pending', address: body.address, created_at: new Date().toISOString(),
    };
    db.orders.push(order);
    return ok({ orderId: order.id, razorpayOrderId: `order_mock_${order.id}`, amount: order.total * 100, currency: 'INR', keyId: 'rzp_test_mock' });
  }

  if (route === 'POST /payments/verify') {
    needUser(db);
    const o = db.orders.find((x) => x.id === body.orderId);
    if (!o) throw new Error('Order not found');
    o.payment_status = 'paid'; o.status = 'paid';
    o.razorpay_payment_id = body.razorpay_payment_id || `pay_mock_${Date.now()}`;
    o.items.forEach((l) => {
      const prod = db.products.find((x) => x.id === l.product_id);
      if (prod) prod.stock = Math.max(0, prod.stock - l.qty);
    });
    return ok(withCustomer(db, o));
  }

  /* ---------- admin ---------- */
  if (route === 'GET /admin/stats') {
    needAdmin(db);
    const paid = db.orders.filter((o) => o.payment_status === 'paid');
    return ok({
      revenue: paid.reduce((s, o) => s + o.total, 0),
      orders: db.orders.length,
      customers: db.users.filter((u) => u.role === 'customer').length,
      products: db.products.length,
      lowStock: db.products.filter((x) => x.stock <= 5).slice(0, 5),
      recentOrders: db.orders.slice(-5).reverse().map((o) => withCustomer(db, o)),
    });
  }
  if (route === 'GET /admin/products') { needAdmin(db); return ok({ items: db.products, total: db.products.length }); }
  if (route === 'POST /admin/products') {
    needAdmin(db);
    const prod = { id: uid('p'), created_at: new Date().toISOString(), is_active: true, ...body, price: Number(body.price), mrp: Number(body.mrp || body.price), stock: Number(body.stock) };
    db.products.unshift(prod);
    return ok(prod);
  }
  m = p.match(/^\/admin\/products\/([^/]+)$/);
  if (m && (method === 'PATCH' || method === 'DELETE')) {
    needAdmin(db);
    const i = db.products.findIndex((x) => x.id === m[1]);
    if (i < 0) throw new Error('Product not found');
    if (method === 'DELETE') { db.products.splice(i, 1); return ok({ id: m[1] }); }
    db.products[i] = { ...db.products[i], ...body, price: Number(body.price ?? db.products[i].price), stock: Number(body.stock ?? db.products[i].stock) };
    return ok(db.products[i]);
  }
  if (route === 'GET /admin/orders') {
    needAdmin(db);
    let items = [...db.orders].reverse();
    if (q.get('status')) items = items.filter((o) => o.status === q.get('status'));
    return ok(items.map((o) => withCustomer(db, o)));
  }
  m = p.match(/^\/admin\/orders\/([^/]+)\/status$/);
  if (method === 'PATCH' && m) {
    needAdmin(db);
    const o = db.orders.find((x) => x.id === m[1]);
    if (!o) throw new Error('Order not found');
    o.status = body.status;
    return ok(withCustomer(db, o));
  }
  if (route === 'GET /admin/customers') {
    needAdmin(db);
    const s = (q.get('search') || '').toLowerCase();
    const rows = db.users.filter((u) => u.role === 'customer').map((u) => {
      const os = db.orders.filter((o) => o.user_id === u.id && o.payment_status === 'paid');
      return { ...publicUser(u), orders_count: os.length, total_spent: os.reduce((a, o) => a + o.total, 0) };
    }).filter((u) => !s || `${u.full_name} ${u.email} ${u.phone}`.toLowerCase().includes(s));
    return ok(rows);
  }
  m = p.match(/^\/admin\/customers\/([^/]+)$/);
  if (method === 'GET' && m) {
    needAdmin(db);
    const u = db.users.find((x) => x.id === m[1]);
    if (!u) throw new Error('Customer not found');
    return ok({ ...publicUser(u), orders: db.orders.filter((o) => o.user_id === u.id).reverse() });
  }

  throw new Error(`Mock route not implemented: ${route}`);
}