require('dotenv').config()
const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const { db, save } = require('./db')
const { CATS, categoryOf } = require('./categories')
const { mountAdmin } = require('./admin')

const PORT = process.env.PORT || 4000
const ORIGINS = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim())
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || ''
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').toLowerCase()
const MAX_PRODUCTS = 2 // с одного аккаунта можно выставить не больше двух товаров

const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed', 'catalog.json'), 'utf8'))
catalog.cats = CATS
const gameNames = new Set(catalog.games.map((g) => g.name))

// Стартовые товары (единственный продавец — Opgame). При смене версии каталога обновляем их, товары пользователей не трогаем.
const SEED_VERSION = 3
db.chats = db.chats || {}
db.requests = db.requests || []
if (db.seedVersion !== SEED_VERSION) {
  const seeds = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed', 'products.json'), 'utf8'))
  db.products = [...seeds, ...db.products.filter((p) => p.sellerEmail)]
  db.seedVersion = SEED_VERSION
}
for (const p of db.products) if (!p.category) p.category = categoryOf(p.section, p.title)
for (const u of Object.values(db.users)) if (typeof u.balance !== 'number') u.balance = 0
save()

const UPLOADS = path.join(__dirname, 'uploads')
fs.mkdirSync(UPLOADS, { recursive: true })

const app = express()
app.use(cors({ origin: ORIGINS }))
app.use(express.json({ limit: '8mb' }))
app.use('/thumbs-hq', express.static(path.join(__dirname, 'public', 'thumbs-hq'), { maxAge: '7d' }))
app.use('/thumbs', express.static(path.join(__dirname, 'public', 'thumbs'), { maxAge: '7d' }))
app.use('/uploads', express.static(UPLOADS, { maxAge: '7d' }))

// ---------- вспомогательное ----------
const sellerName = (u) => (u.email.toLowerCase() === ADMIN_EMAIL ? 'Opgame' : u.name)
const publicUser = (u) => ({ email: u.email, name: u.name, avatar: u.avatar || '', bio: u.bio || '', balance: u.balance || 0 })
const ownCount = (email) => db.products.filter((p) => p.sellerEmail === email).length
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg })

// принимаем картинку как data:URL, сохраняем файлом, возвращаем адрес вида /uploads/xxx.jpg
function saveImage(dataUrl, prefix) {
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '')
  if (!m) throw new Error('Неверный формат картинки')
  const buf = Buffer.from(m[2], 'base64')
  if (buf.length > 4 * 1024 * 1024) throw new Error('Картинка больше 4 МБ')
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1]
  const name = `${prefix}-${crypto.randomBytes(8).toString('hex')}.${ext}`
  fs.writeFileSync(path.join(UPLOADS, name), buf)
  return `/uploads/${name}`
}
function removeUpload(url) {
  if (typeof url === 'string' && url.startsWith('/uploads/')) fs.unlink(path.join(UPLOADS, path.basename(url)), () => {})
}

function auth(req, res, next) {
  const t = (req.headers.authorization || '').replace(/^Bearer /, '')
  const s = t && db.sessions[t]
  const u = s && db.users[s.email]
  if (!u) return bad(res, 'Нужно войти в аккаунт', 401)
  if (u.banned) return bad(res, 'Аккаунт заблокирован' + (u.banReason ? ': ' + u.banReason : ''), 403)
  req.user = u
  req.token = t
  next()
}

// ---------- каталог ----------
app.get('/api/health', (_, res) => res.json({ ok: true }))
app.get('/api/catalog', (_, res) => res.json(catalog))

// ---------- авторизация (Google) ----------
// Токен Google проверяет сам Google (tokeninfo), мы сверяем, что он выписан для нашего приложения
app.post('/api/auth/google', async (req, res) => {
  try {
    const cred = String(req.body.credential || '')
    if (!cred) return bad(res, 'Нет токена')
    const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred))
    const g = await r.json()
    if (!r.ok || g.error) return bad(res, 'Google не подтвердил вход', 401)
    if (GOOGLE_CLIENT_ID && g.aud !== GOOGLE_CLIENT_ID) return bad(res, 'Токен выдан для другого приложения', 401)
    if (String(g.email_verified) !== 'true') return bad(res, 'Почта не подтверждена', 401)

    const email = String(g.email).toLowerCase()
    let u = db.users[email]
    if (!u) {
      u = db.users[email] = { email, name: g.name || email.split('@')[0], avatar: '', bio: '', balance: 0, createdAt: Date.now() }
    }
    if (u.banned) return bad(res, 'Аккаунт заблокирован' + (u.banReason ? ': ' + u.banReason : ''), 403)
    const token = crypto.randomBytes(32).toString('hex')
    db.sessions[token] = { email, createdAt: Date.now() }
    save()
    res.json({ token, user: publicUser(u) })
  } catch (e) {
    console.error(e)
    bad(res, 'Не удалось проверить вход', 500)
  }
})

app.post('/api/auth/logout', auth, (req, res) => {
  delete db.sessions[req.token]
  save()
  res.json({ ok: true })
})

app.get('/api/me', auth, (req, res) => res.json({ ...publicUser(req.user), productCount: ownCount(req.user.email), maxProducts: MAX_PRODUCTS }))

app.patch('/api/me', auth, (req, res) => {
  try {
    const u = req.user
    const b = req.body || {}
    if (typeof b.name === 'string') u.name = b.name.trim().slice(0, 40) || u.name
    if (typeof b.bio === 'string') u.bio = b.bio.slice(0, 300)
    if (b.avatar === '') { removeUpload(u.avatar); u.avatar = '' }
    else if (typeof b.avatar === 'string' && b.avatar.startsWith('data:')) {
      removeUpload(u.avatar)
      u.avatar = saveImage(b.avatar, 'av')
    }
    save()
    res.json(publicUser(u))
  } catch (e) { bad(res, e.message) }
})

// ---------- товары ----------
// GET /api/products?game=&section=&region=&minPrice=&maxPrice=&minDiscount=&auto=1&q=&seller=&sort=&limit=&offset=
app.get('/api/products', (req, res) => {
  const q = req.query
  const num = (v) => (v === undefined || v === '' || isNaN(+v) ? null : +v)
  const minP = num(q.minPrice), maxP = num(q.maxPrice), minD = num(q.minDiscount)
  const text = String(q.q || '').trim().toLowerCase()

  let list = db.products.filter((p) => {
    if (p.hidden) return false
    if (q.game && p.game !== q.game) return false
    if (q.section && p.section !== q.section) return false
    if (q.cat === 'Opgame' ? p.seller !== 'Opgame' : q.cat && q.cat !== 'Все' && p.category !== q.cat) return false
    if (q.region && p.region !== q.region && p.region !== 'Любой') return false
    if (minP !== null && p.price < minP) return false
    if (maxP !== null && p.price > maxP) return false
    if (minD !== null && p.discount < minD) return false
    if (q.auto === '1' && p.delivery !== 'auto') return false
    if (q.seller && p.sellerEmail !== String(q.seller).toLowerCase()) return false
    if (text && !(p.title + ' ' + p.game + ' ' + p.section).toLowerCase().includes(text)) return false
    return true
  })

  const sort = q.sort || 'new'
  // новые товары продавцов идут первыми, затем стартовые в исходном порядке
  const byNew = (a, b) => (b.createdAt - a.createdAt) || ((a.order ?? 0) - (b.order ?? 0))
  if (sort === 'price_asc') list.sort((a, b) => a.price - b.price)
  else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price)
  else if (sort === 'discount') list.sort((a, b) => b.discount - a.discount)
  else list.sort(byNew)

  const limit = Math.min(Math.max(+q.limit || 20, 1), 100)
  const offset = Math.max(+q.offset || 0, 0)
  res.json({ total: list.length, items: list.slice(offset, offset + limit) })
})

app.get('/api/products/:id', (req, res) => {
  const p = db.products.find((x) => x.id === req.params.id)
  if (!p || p.hidden) return bad(res, 'Товар не найден', 404)
  res.json(p)
})

app.post('/api/products', auth, (req, res) => {
  try {
    const b = req.body || {}
    const page = catalog.pages[b.game]
    if (!gameNames.has(b.game)) return bad(res, 'Выберите игру')
    const sections = page ? page.tabs : catalog.defaultTabs
    if (!sections.includes(b.section)) return bad(res, 'Выберите раздел')
    if (ownCount(req.user.email) >= MAX_PRODUCTS) return bad(res, `С одного аккаунта можно выставить не больше ${MAX_PRODUCTS} товаров`, 403)
    const title = String(b.title || '').trim().slice(0, 100)
    if (title.length < 5) return bad(res, 'Название — минимум 5 символов')
    const price = Math.round(+b.price)
    if (!(price >= 10 && price <= 1000000)) return bad(res, 'Цена от 10 до 1 000 000 сом')
    const discount = Math.round(+b.discount || 0)
    if (discount < 0 || discount > 90) return bad(res, 'Скидка — от 0 до 90%')
    const region = catalog.regions.includes(b.region) ? b.region : 'Любой'
    const description = String(b.description || '').trim().slice(0, 1500)
    if (description.length < 10) return bad(res, 'Добавьте описание (минимум 10 символов)')
    if (!b.image) return bad(res, 'Добавьте фото товара')
    const image = saveImage(b.image, 'item')
    const delivery = b.delivery === 'auto' ? 'auto' : 'manual'

    const p = {
      id: 'u' + (++db.seq),
      game: b.game, section: b.section, region, delivery,
      tag: delivery === 'auto' ? 'Автовыдача' : '',
      title, description, image, category: categoryOf(b.section, title),
      price, discount, oldPrice: discount ? Math.round((price * 100) / (100 - discount)) : 0,
      color: catalog.games.find((g) => g.name === b.game).color,
      label: '',
      seller: sellerName(req.user), sellerEmail: req.user.email,
      createdAt: Date.now(),
    }
    db.products.push(p)
    save()
    res.status(201).json(p)
  } catch (e) { bad(res, e.message) }
})

app.delete('/api/products/:id', auth, (req, res) => {
  const i = db.products.findIndex((x) => x.id === req.params.id)
  if (i < 0) return bad(res, 'Товар не найден', 404)
  const p = db.products[i]
  if (p.sellerEmail !== req.user.email) return bad(res, 'Это не ваш товар', 403)
  removeUpload(p.image)
  db.products.splice(i, 1)
  save()
  res.json({ ok: true })
})


// ---------- чат с поддержкой ----------
// Пользователь пишет в поддержку, ответы владельца приходят из админки (server/admin)
app.get('/api/chat', auth, (req, res) => {
  const list = db.chats[req.user.email] || []
  db.chatRead = db.chatRead || {}
  db.chatRead[req.user.email] = Date.now()
  res.json(list)
})
app.post('/api/chat', auth, (req, res) => {
  const text = String((req.body || {}).text || '').trim().slice(0, 1000)
  if (!text) return bad(res, 'Пустое сообщение')
  const list = (db.chats[req.user.email] = db.chats[req.user.email] || [])
  const m = { id: crypto.randomBytes(6).toString('hex'), from: 'user', text, ts: Date.now() }
  list.push(m)
  if (list.length > 500) list.splice(0, list.length - 500)
  save()
  res.status(201).json(m)
})

// ---------- пополнение и выплаты (заявки; подтверждает администратор) ----------
const METHODS = ['MBank', 'O!Деньги', 'Элкарт', 'Visa / Mastercard']
app.get('/api/requests', auth, (req, res) => res.json(db.requests.filter((r) => r.email === req.user.email).sort((a, b) => b.ts - a.ts)))

app.post('/api/topup', auth, (req, res) => {
  const amount = Math.round(+(req.body || {}).amount)
  const method = (req.body || {}).method
  if (!(amount >= 50 && amount <= 500000)) return bad(res, 'Сумма пополнения от 50 до 500 000 сом')
  if (!METHODS.includes(method)) return bad(res, 'Выберите способ оплаты')
  const r = { id: 'r' + (++db.seq), type: 'topup', email: req.user.email, amount, method, status: 'pending', ts: Date.now() }
  db.requests.push(r)
  save()
  res.status(201).json(r)
})

app.post('/api/payout', auth, (req, res) => {
  const amount = Math.round(+(req.body || {}).amount)
  const method = (req.body || {}).method
  const details = String((req.body || {}).details || '').trim().slice(0, 60)
  if (!(amount >= 100)) return bad(res, 'Минимальная сумма выплаты — 100 сом')
  if (amount > (req.user.balance || 0)) return bad(res, 'Недостаточно средств на балансе')
  if (!METHODS.includes(method)) return bad(res, 'Выберите способ выплаты')
  if (details.length < 5) return bad(res, 'Укажите номер телефона или карты')
  req.user.balance -= amount // деньги резервируются сразу; при отказе вернутся
  const r = { id: 'r' + (++db.seq), type: 'payout', email: req.user.email, amount, method, details, status: 'pending', ts: Date.now() }
  db.requests.push(r)
  save()
  res.status(201).json({ request: r, balance: req.user.balance })
})

mountAdmin(app, { db, save, removeUpload, express })

app.use((err, _req, res, _next) => {
  console.error(err)
  bad(res, err.type === 'entity.too.large' ? 'Файл слишком большой' : 'Ошибка сервера', err.status || 500)
})

app.listen(PORT, () => console.log(`Opgame API: http://localhost:${PORT}`))
