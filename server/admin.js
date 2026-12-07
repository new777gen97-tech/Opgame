// Админка владельца: http://localhost:4000/admin  (пароль — ADMIN_KEY из server/.env)
// Страница лежит в server/admin/index.html, API — /admin-api/*
const path = require('path')
const crypto = require('crypto')

function mountAdmin(app, { db, save, removeUpload, express }) {
  const KEY = process.env.ADMIN_KEY || ''
  if (!KEY) console.warn('ADMIN_KEY не задан в server/.env — админка отключена')

  app.use('/admin', express.static(path.join(__dirname, 'admin')))

  const api = express.Router()
  api.use((req, res, next) => {
    const k = String(req.headers['x-admin-key'] || '')
    const ok = KEY && k.length === KEY.length && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(KEY))
    if (!ok) return res.status(401).json({ error: 'Неверный ключ администратора' })
    next()
  })

  const products = (email) => db.products.filter((p) => p.sellerEmail === email)
  const lastMsg = (email) => (db.chats[email] || []).slice(-1)[0]
  const unread = (email) => {
    const l = lastMsg(email)
    return !!l && l.from === 'user'
  }
  const userRow = (u) => ({
    email: u.email, name: u.name, avatar: u.avatar, balance: u.balance || 0, banned: !!u.banned, banReason: u.banReason || '',
    createdAt: u.createdAt, products: products(u.email).length, unread: unread(u.email),
  })

  api.get('/overview', (_, res) => res.json({
    users: Object.keys(db.users).length,
    banned: Object.values(db.users).filter((u) => u.banned).length,
    products: db.products.filter((p) => p.sellerEmail).length,
    unread: Object.keys(db.chats).filter(unread).length,
    pending: db.requests.filter((r) => r.status === 'pending').length,
  }))

  api.get('/users', (_, res) => res.json(Object.values(db.users).map(userRow).sort((a, b) => b.createdAt - a.createdAt)))

  api.get('/users/:email', (req, res) => {
    const u = db.users[req.params.email]
    if (!u) return res.status(404).json({ error: 'Нет такого пользователя' })
    res.json({
      user: { ...userRow(u), bio: u.bio || '' },
      products: products(u.email),
      chat: db.chats[u.email] || [],
      requests: db.requests.filter((r) => r.email === u.email).sort((a, b) => b.ts - a.ts),
    })
  })

  // бан / разбан: сессии пользователя закрываются, его товары скрываются из каталога
  api.post('/users/:email/ban', (req, res) => {
    const u = db.users[req.params.email]
    if (!u) return res.status(404).json({ error: 'Нет такого пользователя' })
    u.banned = !!req.body.banned
    u.banReason = u.banned ? String(req.body.reason || '').slice(0, 200) : ''
    if (u.banned) for (const [t, s] of Object.entries(db.sessions)) if (s.email === u.email) delete db.sessions[t]
    for (const p of products(u.email)) p.hidden = u.banned
    save()
    res.json(userRow(u))
  })

  // полное удаление аккаунта: профиль, сессии, товары (с фото), переписка
  api.delete('/users/:email', (req, res) => {
    const u = db.users[req.params.email]
    if (!u) return res.status(404).json({ error: 'Нет такого пользователя' })
    for (const p of products(u.email)) removeUpload(p.image)
    db.products = db.products.filter((p) => p.sellerEmail !== u.email)
    for (const [t, s] of Object.entries(db.sessions)) if (s.email === u.email) delete db.sessions[t]
    removeUpload(u.avatar)
    delete db.chats[u.email]
    db.requests = db.requests.filter((r) => r.email !== u.email)
    delete db.users[u.email]
    save()
    res.json({ ok: true })
  })

  api.post('/users/:email/balance', (req, res) => {
    const u = db.users[req.params.email]
    const d = Math.round(+req.body.delta)
    if (!u || !d) return res.status(400).json({ error: 'Укажите сумму' })
    u.balance = Math.max(0, (u.balance || 0) + d)
    save()
    res.json(userRow(u))
  })

  api.delete('/products/:id', (req, res) => {
    const i = db.products.findIndex((p) => p.id === req.params.id)
    if (i < 0) return res.status(404).json({ error: 'Товар не найден' })
    removeUpload(db.products[i].image)
    db.products.splice(i, 1)
    save()
    res.json({ ok: true })
  })

  // все товары пользователей (не стартовые)
  api.get('/products', (_, res) => res.json(db.products.filter((p) => p.sellerEmail).sort((a, b) => b.createdAt - a.createdAt)))

  // переписка: список диалогов и ответ от поддержки
  api.get('/chats', (_, res) => res.json(
    Object.keys(db.chats).filter((e) => db.users[e] && db.chats[e].length).map((e) => ({
      email: e, name: db.users[e].name, last: lastMsg(e), unread: unread(e),
    })).sort((a, b) => b.last.ts - a.last.ts)
  ))
  api.post('/chats/:email', (req, res) => {
    const text = String(req.body.text || '').trim().slice(0, 1000)
    if (!db.users[req.params.email]) return res.status(404).json({ error: 'Нет такого пользователя' })
    if (!text) return res.status(400).json({ error: 'Пустое сообщение' })
    const list = (db.chats[req.params.email] = db.chats[req.params.email] || [])
    const m = { id: crypto.randomBytes(6).toString('hex'), from: 'support', text, ts: Date.now() }
    list.push(m)
    save()
    res.status(201).json(m)
  })

  // заявки на пополнение и выплату
  api.get('/requests', (_, res) => res.json(
    db.requests.map((r) => ({ ...r, name: db.users[r.email]?.name || r.email })).sort((a, b) => b.ts - a.ts)
  ))
  api.post('/requests/:id', (req, res) => {
    const r = db.requests.find((x) => x.id === req.params.id)
    if (!r || r.status !== 'pending') return res.status(400).json({ error: 'Заявка не найдена или уже обработана' })
    const u = db.users[r.email]
    const ok = req.body.action === 'approve'
    r.status = ok ? 'done' : 'rejected'
    if (u) {
      if (r.type === 'topup' && ok) u.balance = (u.balance || 0) + r.amount // пополнение зачисляем
      if (r.type === 'payout' && !ok) u.balance = (u.balance || 0) + r.amount // отказ в выплате — возвращаем деньги
    }
    save()
    res.json(r)
  })

  app.use('/admin-api', api)
}

module.exports = { mountAdmin }
