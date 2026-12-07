import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { api, money, resizeImage } from '../api.js'
import ProductCard from '../components/ProductCard.jsx'
import Avatar from '../components/Avatar.jsx'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

function GoogleLogin({ onLogin }) {
  const box = useRef(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    let tries = 0
    const t = setInterval(() => {
      const g = window.google?.accounts?.id
      if (g) {
        clearInterval(t)
        g.initialize({
          client_id: CLIENT_ID,
          callback: (r) => {
            onLogin(r.credential).catch((e) => setErr(e.message || 'Не удалось войти, попробуйте ещё раз'))
          },
        })
        g.renderButton(box.current, { theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ru', width: 300 })
      } else if (++tries > 40) {
        clearInterval(t)
        setErr('Не удалось загрузить вход Google. Проверьте интернет.')
      }
    }, 150)
    return () => clearInterval(t)
  }, [])

  return (
    <>
      <div ref={box} className="gbtn" />
      {err && <p className="bad">{err}</p>}
    </>
  )
}

const METHODS = ['MBank', 'O!Деньги', 'Элкарт', 'Visa / Mastercard']
const STATUS = { pending: 'ожидает', done: 'выполнена', rejected: 'отклонена' }

// Пополнить / Выплаты: заявка уходит администратору (server/admin), он подтверждает её
function Money({ kind, user, update }) {
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState(METHODS[0])
  const [details, setDetails] = useState('')
  const [list, setList] = useState([])
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const load = () => api('/api/requests').then((r) => setList(r.filter((x) => x.type === kind))).catch(() => {})
  useEffect(() => { load() }, [kind])

  const send = async () => {
    setErr(''); setMsg('')
    try {
      await api(kind === 'topup' ? '/api/topup' : '/api/payout', { method: 'POST', body: { amount: +amount, method, details } })
      setAmount(''); setDetails('')
      setMsg(kind === 'topup' ? 'Заявка отправлена. Баланс пополнится после подтверждения оплаты.' : 'Заявка на выплату отправлена.')
      if (kind === 'payout') await update({})
      load()
    } catch (e) { setErr(e.message) }
  }
  return (
    <>
      <div className="bal"><span className="mut">Баланс</span><b>{money(user.balance || 0)}</b></div>
      <label>{kind === 'topup' ? 'Сумма пополнения, сом' : 'Сумма выплаты, сом'}</label>
      <input inputMode="numeric" value={amount} placeholder={kind === 'topup' ? 'от 50' : 'от 100'} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} />
      <label>Способ</label>
      <select className="pf-sel" value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select>
      {kind === 'payout' && <><label>Номер телефона или карты</label><input value={details} maxLength={60} onChange={(e) => setDetails(e.target.value)} /></>}
      {err && <p className="bad">{err}</p>}
      {msg && <p className="mut">{msg}</p>}
      <button className="btn sm" style={{ marginTop: 16 }} onClick={send}>{kind === 'topup' ? 'Пополнить' : 'Вывести'}</button>
      {list.length > 0 && (
        <div className="pf-list">
          {list.map((r) => <div key={r.id}><span>{money(r.amount)} · {r.method}</span><span>{STATUS[r.status]}</span></div>)}
        </div>
      )}
    </>
  )
}

function MyProducts({ user }) {
  const [mine, setMine] = useState([])
  const load = () => api(`/api/products?seller=${encodeURIComponent(user.email)}&limit=100`).then((r) => setMine(r.items)).catch(() => {})
  useEffect(() => { load() }, [user.email])
  const remove = async (id) => {
    if (!confirm('Удалить товар?')) return
    await api(`/api/products/${id}`, { method: 'DELETE' }).catch(() => {})
    load()
  }
  return (
    <>
      <p className="mut">Выставлено {mine.length} из {user.maxProducts || 2}. Всего с одного аккаунта можно выставить {user.maxProducts || 2} товара.</p>
      <Link className="btn sm" to="/sell">Начать продажу</Link>
      <div className="pf-prods">
        {mine.map((x, k) => (
          <div key={x.id}><ProductCard x={x} n={k} /><button className="lnk" onClick={() => remove(x.id)}>Удалить</button></div>
        ))}
      </div>
    </>
  )
}

export default function Profile() {
  const [sec, setSec] = useState('profile')
  const { user, login, logout, update } = useAuth()
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [saved, setSaved] = useState(false)
  const [err, setErr] = useState('')
  const file = useRef(null)
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const next = /^\/[^/]/.test(sp.get('next') || '') ? sp.get('next') : ''

  useEffect(() => { setName(user?.name || ''); setBio(user?.bio || '') }, [user?.email])
  // после входа возвращаем человека туда, откуда его отправили (например, на форму продажи)
  useEffect(() => { if (user && next) nav(next, { replace: true }) }, [user, next])

  if (!user) {
    return (
      <main className="wrap">
        <div className="login">
          <h1>Вход и регистрация</h1>
          <p className="mut">
            {next === '/sell'
              ? 'Чтобы начать продажу, сначала зарегистрируйтесь или войдите. Новый аккаунт создаётся автоматически.'
              : 'Войдите с помощью аккаунта Google. Если аккаунта у вас ещё нет, он создастся автоматически.'}
          </p>
          <GoogleLogin onLogin={login} />
        </div>
      </main>
    )
  }

  const onFile = async (e) => {
    const f = e.target.files[0]
    if (!f) return
    setErr('')
    try { await update({ avatar: await resizeImage(f, 256, 0.85, true) }) } catch { setErr('Не удалось загрузить картинку') }
    e.target.value = ''
  }
  const save = async () => {
    try {
      await update({ name: name.trim() || user.name, bio: bio.slice(0, 300) })
      setSaved(true)
      setTimeout(() => setSaved(false), 1800)
    } catch (e) { setErr(e.message) }
  }

  return (
    <main className="wrap">
      <section className="acc">
        <div className="accl">
          <Avatar user={user} size={120} />
          <input ref={file} type="file" accept="image/*" hidden onChange={onFile} />
          <button className="btn sm" onClick={() => file.current.click()}>Сменить аватарку</button>
          {user.avatar && <button className="lnk" onClick={() => update({ avatar: '' }).catch((e) => setErr(e.message))}>Удалить фото</button>}
          {err && <span className="bad">{err}</span>}
        </div>
        <div className="accr">
          <div className="tabs-p">
            {[['profile', 'Профиль'], ['payout', 'Выплаты'], ['topup', 'Пополнить'], ['items', 'Мои товары и продажа']].map(([k, n]) => (
              <button key={k} className={k === sec ? 'on' : ''} onClick={() => setSec(k)}>{n}</button>
            ))}
          </div>
          {sec === 'payout' && <Money kind="payout" user={user} update={update} />}
          {sec === 'topup' && <Money kind="topup" user={user} update={update} />}
          {sec === 'items' && <MyProducts user={user} />}
          {sec === 'profile' && <>
          <h1>Профиль</h1>
          <label>Имя</label>
          <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
          <label>Почта</label>
          <input value={user.email} disabled />
          <label>О себе <small>{bio.length}/300</small></label>
          <textarea rows={5} value={bio} maxLength={300} placeholder="Расскажите о себе: во что играете, что продаёте" onChange={(e) => setBio(e.target.value)} />
          <button className="btn sm" style={{ marginTop: 20 }} onClick={save}>{saved ? 'Сохранено ✔' : 'Сохранить'}</button>
          <button className="out" onClick={logout}>Выйти из профиля</button>
          </>}
        </div>
      </section>
    </main>
  )
}
