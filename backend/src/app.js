require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_DIR = path.join(__dirname, '..', '..', 'frontend');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'pgshop-dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

app.use('/css', express.static(path.join(FRONTEND_DIR, 'css')));
app.use('/js', express.static(path.join(FRONTEND_DIR, 'js')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

const users = [
  {
    id: 1,
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
    role: 'admin',
    full_name: 'Administrator'
  }
];
const stores = [];
const products = [];
const categories = [];
const orders = [];
const commissions = [];
const transactions = [];
const banners = [];
const auditLogs = [];

function requireAuth(role) {
  return (req, res, next) => {
    if (!req.session.user) return res.status(401).json({ error: 'Unauthorized' });
    if (role && req.session.user.role !== role) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  const u = users.find(x => x.username === username && x.password === password);
  if (!u) return res.status(401).json({ error: 'Invalid username or password' });
  req.session.user = { id: u.id, username: u.username, role: u.role, full_name: u.full_name };
  res.json({ user: req.session.user });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/auth/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not logged in' });
  res.json({ user: req.session.user });
});

app.get('/api/admin/dashboard', requireAuth('admin'), (req, res) => {
  res.json({
    stats: {
      members: users.filter(u => u.role === 'member').length,
      stores: stores.length,
      products: products.length,
      orders: orders.length,
      new_orders: orders.filter(o => o.order_status === 'new').length,
      paid_orders: orders.filter(o => o.payment_status === 'paid_testing').length,
      total_sales_cents: orders.reduce((s, o) => s + (o.total_cents || 0), 0),
      total_commission_cents: commissions.reduce((s, c) => s + (c.amount_cents || 0), 0),
      total_credit_cents: transactions.reduce((s, t) => s + (t.amount_cents || 0), 0)
    }
  });
});

app.get('/api/admin/members', requireAuth('admin'), (req, res) => {
  res.json({ members: users.filter(u => u.role === 'member').map(m => {
    const st = stores.find(s => s.user_id === m.id);
    return { id: m.id, username: m.username, email: m.email || '', store_name: st?.store_name, slug: st?.slug };
  }) });
});

app.post('/api/admin/members', requireAuth('admin'), (req, res) => {
  const { username, password, full_name, store_name, slug } = req.body || {};
  if (!username || !password || !store_name || !slug) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const id = users.length + 1;
  users.push({ id, username, password, role: 'member', full_name: full_name || username });
  stores.push({ id: stores.length + 1, user_id: id, store_name, slug, description: '', contact_phone: '', contact_email: '' });
  res.json({ id, username, store_name, slug });
});

app.get('/api/admin/products', requireAuth('admin'), (req, res) => res.json({ products }));
app.post('/api/admin/products', requireAuth('admin'), (req, res) => {
  const b = req.body || {};
  const p = {
    id: products.length + 1,
    name: b.name,
    code: b.code,
    cost_price_cents: Math.round((Number(b.cost_price_usd) || 0) * 100),
    selling_price_cents: Math.round((Number(b.selling_price_usd) || 0) * 100),
    stock_quantity: Number(b.stock_quantity || 0),
    status: b.status || 'active',
    category_id: b.category_id || null,
    description: b.description || '',
    main_image_path: null
  };
  products.push(p);
  res.json(p);
});

app.get('/api/admin/categories', requireAuth('admin'), (req, res) => res.json({ categories }));
app.get('/api/admin/orders', requireAuth('admin'), (req, res) => res.json({ orders }));
app.get('/api/admin/commissions', requireAuth('admin'), (req, res) => res.json({ commissions }));
app.get('/api/admin/transactions', requireAuth('admin'), (req, res) => res.json({ transactions }));
app.get('/api/admin/banners', requireAuth('admin'), (req, res) => res.json({ banners }));
app.get('/api/admin/settings', requireAuth('admin'), (req, res) => res.json({ settings: { mode: 'testing', currency: 'USD' } }));
app.get('/api/admin/audit-logs', requireAuth('admin'), (req, res) => res.json({ logs: auditLogs }));

app.get('/api/member/dashboard', requireAuth('member'), (req, res) => {
  const st = stores.find(s => s.user_id === req.session.user.id) || { store_name: 'My Store', slug: 'my-store' };
  res.json({
    store: st,
    stats: {
      products: 0, orders: 0, total_sales_cents: 0,
      commission_pending_cents: 0, commission_confirmed_cents: 0,
      balance: { manual_cents: 0, commission_cents: 0, total_cents: 0 }
    }
  });
});
app.get('/api/member/catalog', requireAuth('member'), (req, res) => res.json({ products }));
app.get('/api/member/store-products', requireAuth('member'), (req, res) => res.json({ products: [] }));
app.get('/api/member/orders', requireAuth('member'), (req, res) => res.json({ orders: [] }));
app.get('/api/member/commissions', requireAuth('member'), (req, res) => res.json({ commissions: [] }));
app.get('/api/member/test-credits', requireAuth('member'), (req, res) => res.json({
  balance: { manual_cents: 0, commission_cents: 0, total_cents: 0 }, transactions: []
}));
app.get('/api/member/store', requireAuth('member'), (req, res) => {
  const st = stores.find(s => s.user_id === req.session.user.id) || {};
  res.json({ store: st });
});

app.get('/', (req, res) => res.sendFile(path.join(FRONTEND_DIR, 'index.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(FRONTEND_DIR, 'admin.html')));
app.get('/member', (req, res) => res.sendFile(path.join(FRONTEND_DIR, 'member.html')));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`PG Shop running on http://0.0.0.0:${PORT}`);
});
