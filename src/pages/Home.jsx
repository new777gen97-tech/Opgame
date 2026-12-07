import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCatalog } from '../catalog.jsx'
import { api, money } from '../api.js'
import Scroller from '../components/Scroller.jsx'
import Banner from '../components/Banner.jsx'
import Ico from '../components/Ico.jsx'
import { gameIcons } from '../icons.js'
import ProductCard from '../components/ProductCard.jsx'

const topups = ['Steam', 'Roblox']
const PAGE = 20

export default function Home() {
  const { games, cats } = useCatalog()
  const nav = useNavigate()
  const [tab, setTab] = useState(0)
  const [tp, setTp] = useState(0)
  const tpName = topups[tp]
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [busy, setBusy] = useState(false)
  const [sum, setSum] = useState('1000')
  const v = parseInt(sum.replace(/\D/g, '')) || 0

  const load = (offset, cat = cats[tab]) => {
    setBusy(true)
    api(`/api/products?limit=${PAGE}&offset=${offset}&cat=${encodeURIComponent(cat)}`)
      .then((r) => { setTotal(r.total); setItems((old) => (offset ? [...old, ...r.items] : r.items)) })
      .catch(() => {})
      .finally(() => setBusy(false))
  }
  // раздел меню (по умолчанию «Все») — товары подгружаются заново; «Opgame» показывает только товары Opgame
  useEffect(() => { load(0, cats[tab]) }, [tab])

  return (
    <main className="wrap">
      <Banner />

      <Scroller className="games" keep="games">
        {games.map((g) => (
          <div className="g" key={g.id} onClick={() => nav(`/game/${g.id}`)}>
            <Ico tag="b" name={g.name} letter={g.letter} color={g.color} /><span>{g.name}</span>
          </div>
        ))}
      </Scroller>

      <section className="top">
        <div className="side">
          {topups.map((n, k) => (
            <button key={n} className={k === tp ? 'on' : ''} onClick={() => setTp(k)} aria-label={n} title={n}><img src={gameIcons[n]} alt="" /></button>
          ))}
        </div>
        <div className="hero">
          <div className="img"><img src={gameIcons[tpName]} alt={tpName} /></div>
          <div className="f">
            <h2>Пополнение {tpName} <small>Комиссия <b>5%</b></small></h2>
            <div className="row fields">
              <div className="fld"><input placeholder={`Логин ${tpName}`} /></div>
              <div className="fld"><label>Сумма, сом</label><input value={sum} inputMode="numeric" onChange={(e) => setSum(e.target.value)} /></div>
              <button className="pay"><em>+{Math.round(v * 0.21)}</em>Оплатить {money(Math.round(v * 1.05))}</button>
            </div>
            <div className="row tags"><span className="tag">⚡ Автовыдача</span><span className="tag b">✔ Opgame</span><a className="promo" href="#/">Ввести промокод ›</a></div>
          </div>
        </div>
      </section>

      <Scroller className="tabs" keep="cats">
        {cats.map((c, i) => <button key={c} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{c}</button>)}
      </Scroller>

      {!busy && !items.length ? <p className="empty">В этом разделе пока нет товаров</p> : (
        <div className="grid">
          {items.map((x, n) => <ProductCard key={x.id} x={x} n={n} />)}
        </div>
      )}
      {items.length < total && <button className="more" disabled={busy} onClick={() => load(items.length)}>{busy ? 'Загрузка…' : 'Показать еще'}</button>}
    </main>
  )
}
