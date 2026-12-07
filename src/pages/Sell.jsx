import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useCatalog } from '../catalog.jsx'
import { useAuth } from '../auth.jsx'
import { api, money, resizeImage } from '../api.js'
import Ico from '../components/Ico.jsx'
import ProductCard from '../components/ProductCard.jsx'

// Создание товара: игра → раздел → регион, цена, скидка, фото и описание
export default function Sell() {
  const { games, pages, defaultTabs, regions } = useCatalog()
  const { user, ready } = useAuth()
  const nav = useNavigate()

  const [game, setGame] = useState('')
  const [section, setSection] = useState('')
  const [title, setTitle] = useState('')
  const [region, setRegion] = useState('Любой')
  const [price, setPrice] = useState('')
  const [discount, setDiscount] = useState('0')
  const [delivery, setDelivery] = useState('auto')
  const [desc, setDesc] = useState('')
  const [photo, setPhoto] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [mine, setMine] = useState([])

  const loadMine = () => api(`/api/products?seller=${encodeURIComponent(user.email)}&limit=100`).then((r) => setMine(r.items)).catch(() => {})
  useEffect(() => { if (user) loadMine() }, [user?.email])

  if (!ready) return <main className="wrap"><p className="empty">Загрузка…</p></main>
  // без регистрации продавать нельзя: отправляем на вход, потом вернём сюда
  if (!user) return <Navigate to="/profile?next=/sell" replace />

  const left = Math.max(0, (user.maxProducts || 2) - mine.length)
  const g = games.find((x) => x.name === game)
  const sections = game ? (pages[game]?.tabs || defaultTabs) : []
  const p = Math.round(+price) || 0
  const d = Math.min(90, Math.max(0, Math.round(+discount) || 0))
  const oldPrice = d && p ? Math.round((p * 100) / (100 - d)) : 0

  const pickGame = (name) => { setGame(name); setSection('') }
  const onFile = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    setErr('')
    try { setPhoto(await resizeImage(f, 1600, 0.92)) } catch { setErr('Не удалось загрузить картинку') }
  }
  const submit = async () => {
    setErr('')
    if (!game) return setErr('Выберите игру')
    if (!section) return setErr('Выберите раздел')
    if (title.trim().length < 5) return setErr('Название — минимум 5 символов')
    if (!(p >= 10)) return setErr('Укажите цену от 10 сом')
    if (!photo) return setErr('Добавьте фото товара')
    if (desc.trim().length < 10) return setErr('Добавьте описание (минимум 10 символов)')
    setBusy(true)
    try {
      const r = await api('/api/products', { method: 'POST', body: { game, section, title, region, price: p, discount: d, delivery, description: desc, image: photo } })
      nav(`/item/${r.id}`)
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }
  const remove = async (id) => {
    if (!confirm('Удалить товар?')) return
    await api(`/api/products/${id}`, { method: 'DELETE' }).catch(() => {})
    loadMine()
  }

  const preview = {
    id: 'preview', game: game || 'Игра', section: section || 'Раздел', title: title || 'Название товара',
    price: p, discount: d, oldPrice, image: photo, color: g?.color || '#2f7bff', label: '', tag: delivery === 'auto' ? 'Автовыдача' : '',
  }

  return (
    <main className="wrap">
      <h1 className="sh" style={{ textAlign: 'left' }}>Новый товар</h1>
      <p className="mut">С одного аккаунта можно выставить не больше {user.maxProducts || 2} товаров. Осталось: <b>{left}</b></p>
      {left === 0 && <p className="bad">Лимит достигнут. Удалите один из товаров ниже, чтобы выставить новый.</p>}
      <div className="sellf" style={left === 0 ? { opacity: 0.45, pointerEvents: 'none' } : undefined}>
        <div className="sellc">
          <h3>1. Выберите игру</h3>
          <div className="sgames pickg">
            {games.map((x) => (
              <div className={'g' + (x.name === game ? ' on' : '')} key={x.id} onClick={() => pickGame(x.name)}>
                <Ico tag="b" name={x.name} letter={x.letter} color={x.color} /><span>{x.name}</span>
              </div>
            ))}
          </div>

          {game && (
            <>
              <h3>2. Выберите раздел</h3>
              <div className="secs">
                {sections.map((s) => <button key={s} className={s === section ? 'on' : ''} onClick={() => setSection(s)}>{s}</button>)}
              </div>
            </>
          )}

          {section && (
            <>
              <h3>3. Данные товара</h3>
              <div className="fld"><label>Название</label><input value={title} maxLength={100} placeholder="Например: 800 робуксов на аккаунт" onChange={(e) => setTitle(e.target.value)} /></div>
              <div className="sels" style={{ margin: '12px 0' }}>
                <label className="sel"><small>Регион</small>
                  <select value={region} onChange={(e) => setRegion(e.target.value)}>
                    {regions.map((r) => <option key={r}>{r}</option>)}
                  </select></label>
                <label className="sel"><small>Способ получения</small>
                  <select value={delivery} onChange={(e) => setDelivery(e.target.value)}>
                    <option value="auto">Автовыдача</option>
                    <option value="manual">Передача вручную</option>
                  </select></label>
              </div>
              <div className="sels">
                <div className="fld"><label>Цена, сом</label><input inputMode="numeric" value={price} placeholder="0" onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} /></div>
                <div className="fld"><label>Скидка, % (0–90)</label><input inputMode="numeric" value={discount} onChange={(e) => setDiscount(e.target.value.replace(/\D/g, '').slice(0, 2))} /></div>
              </div>
              {p > 0 && <p className="mut">Покупатель увидит: <b>{money(p)}</b>{d ? <> вместо <s>{money(oldPrice)}</s> (−{d}%)</> : null}</p>}

              <h3>4. Фото и описание</h3>
              <label className="upl">
                <input type="file" accept="image/*" hidden onChange={onFile} />
                {photo ? <img src={photo} alt="" /> : <span>＋ Добавить фото товара</span>}
              </label>
              {photo && <button className="lnk" onClick={() => setPhoto('')}>Убрать фото</button>}
              <div className="fld" style={{ marginTop: 12 }}>
                <label>Описание <small>{desc.length}/1500</small></label>
                <textarea rows={6} maxLength={1500} value={desc} placeholder="Что получит покупатель, как проходит выдача, условия" onChange={(e) => setDesc(e.target.value)} />
              </div>
              {err && <p className="bad" style={{ marginTop: 12 }}>{err}</p>}
              <button className="btn" style={{ marginTop: 16 }} disabled={busy} onClick={submit}>{busy ? 'Публикуем…' : 'Выставить на продажу'}</button>
            </>
          )}
          {!section && err && <p className="bad">{err}</p>}
        </div>

        <aside className="sellp">
          <h3>Так увидят покупатели</h3>
          <ProductCard x={preview} preview />
          <p className="mut">Продавец: {user.name}</p>
        </aside>
      </div>

      <h2 className="sh" style={{ textAlign: 'left', marginTop: 40 }}>Мои товары</h2>
      {mine.length ? (
        <div className="grid">
          {mine.map((x, k) => (
            <div key={x.id}>
              <ProductCard x={x} n={k} />
              <button className="lnk" onClick={() => remove(x.id)}>Удалить</button>
            </div>
          ))}
        </div>
      ) : <p className="mut">Пока нет товаров. <Link className="lnk" to="/seller">Как продавать на Opgame ›</Link></p>}
      <div style={{ height: 60 }} />
    </main>
  )
}
