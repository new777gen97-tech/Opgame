import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useCatalog } from '../catalog.jsx'
import { api, fmt, money } from '../api.js'
import { pics } from '../assets.js'
import { gameColors, gameIcons } from '../icons.js'
import Ico from '../components/Ico.jsx'
import Scroller from '../components/Scroller.jsx'
import ProductCard from '../components/ProductCard.jsx'

const SORTS = [['new', 'По актуальности'], ['price_asc', 'Сначала дешёвые'], ['price_desc', 'Сначала дорогие'], ['discount', 'Больше скидка']]
const DISCOUNTS = [0, 10, 30, 50, 70]

const Sel = ({ label, value, onChange, options }) => (
  <label className="sel"><small>{label}</small>
    <select value={value} onChange={(e) => onChange(+e.target.value)}>
      {options.map((o, k) => <option key={o} value={k}>{o}</option>)}
    </select></label>
)

// подгоняем размер числа на карточке, чтобы длинные значения («2180 + 218») не вылезали
const fit = (txt, base) => Math.min(base, 78 / (String(txt).length * 0.6))

export default function Game() {
  const { id } = useParams()
  const { games, pages, defaultTabs, regions } = useCatalog()
  const gi = games[+id] ? +id : 0
  const g = games[gi]
  const sp = pages[g.name]
  const col = gameColors[g.name] || g.color
  const [ai, setAi] = useState(sp?.defaultIdx || 0)
  const [tab, setTab] = useState(0)
  const [pf, setPf] = useState(0)
  const [rg, setRg] = useState(0)
  const [ed, setEd] = useState(0)
  const [sum, setSum] = useState('1000')

  // фильтры каталога: раздел (вкладка), регион, цена, скидка, автовыдача, поиск, сортировка
  const [fOpen, setFOpen] = useState(false)
  const [fRegion, setFRegion] = useState('')
  const [minP, setMinP] = useState('')
  const [maxP, setMaxP] = useState('')
  const [minD, setMinD] = useState(0)
  const [auto, setAuto] = useState(false)
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('new')
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const req = useRef(0)

  const resetFilters = () => { setTab(0); setFRegion(''); setMinP(''); setMaxP(''); setMinD(0); setAuto(false); setQ(''); setSort('new') }
  useEffect(() => { setAi(sp?.defaultIdx || 0); setPf(0); setRg(0); setEd(0); resetFilters() }, [gi])

  // фон страницы подбирается под иконку игры
  useEffect(() => {
    document.body.classList.add('gm')
    document.body.style.setProperty('--gc', col)
    return () => { document.body.classList.remove('gm'); document.body.style.removeProperty('--gc') }
  }, [col])

  const tabs = sp ? sp.tabs : defaultTabs
  const regionOpts = regions.filter((r) => r !== 'Любой')
  const active = [fRegion, minP, maxP, minD, auto, tab].filter(Boolean).length

  // загружаем товары с сервера при каждом изменении фильтров
  useEffect(() => {
    const my = ++req.current
    setLoading(true)
    const p = new URLSearchParams({ game: g.name, limit: '100', sort })
    if (tab > 0) p.set('section', tabs[tab - 1])
    if (fRegion) p.set('region', fRegion)
    if (minP) p.set('minPrice', minP)
    if (maxP) p.set('maxPrice', maxP)
    if (minD) p.set('minDiscount', String(minD))
    if (auto) p.set('auto', '1')
    if (q.trim()) p.set('q', q.trim())
    const timer = setTimeout(() => {
      api(`/api/products?${p}`)
        .then((r) => { if (my === req.current) { setItems(r.items); setTotal(r.total) } })
        .catch(() => { if (my === req.current) { setItems([]); setTotal(0) } })
        .finally(() => { if (my === req.current) setLoading(false) })
    }, 250)
    return () => clearTimeout(timer)
  }, [gi, tab, fRegion, minP, maxP, minD, auto, q, sort])
  let price = 879
  if (sp?.type === 'amount') price = sp.prices[sp.noQty ? 0 : ai]
  if (sp?.type === 'gta') price = sp.prices[ed]
  const amount = parseInt(sum.replace(/\D/g, '')) || 0
  if (sp?.type === 'steam') price = Math.round(amount * 1.05)
  const bonus = sp?.type === 'steam' ? Math.round(amount * 0.21) : Math.round(price / 2)

  return (
    <main className="wrap">
      {sp ? (
        <div className="gb img"><img src={pics[sp.banner]} alt={sp.title} /></div>
      ) : (
        <div className="gb" style={{ background: `linear-gradient(120deg,${col},color-mix(in srgb,${col} 30%,#000))` }}>
          <Ico tag="b" className="gi" name={g.name} letter={g.letter} color={g.color} />
          <h1>Акции {g.name}</h1>
        </div>
      )}

      <Scroller className="tabs gtabs">
        {['Все', ...tabs].map((t, k) => <button key={t} className={k === tab ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}
      </Scroller>

      {sp && sp.type !== 'none' ? (
        <section className="top sp">
          {sp.type === 'gta' && (
            <div className="side">
              {sp.side.map((n) => (
                <button key={n} className={(n === 'PlayStation' && pf === 0) || (n === 'Xbox' && pf === 1) ? 'on' : ''}
                  onClick={() => { if (n === 'PlayStation') setPf(0); if (n === 'Xbox') setPf(1) }} aria-label={n} title={n}>
                  <img src={gameIcons[n]} alt="" />
                </button>
              ))}
            </div>
          )}
          <div className="hero">
            <div className="cardart" style={{ aspectRatio: sp.aspect }}>
              <img src={pics[sp.card]} alt="" />
              {sp.type === 'amount' && sp.num && (
                <>
                  <b style={{ left: `${sp.num.left}%`, top: `${sp.num.cy}%`, fontSize: `${fit(sp.cardNums[ai], sp.num.fs)}cqw` }}>{sp.cardNums[ai]}</b>
                  <span style={{ left: `${sp.un.left}%`, top: `${sp.un.cy}%`, fontSize: `${sp.un.fs}cqw`, fontWeight: sp.un.fw }}>{sp.unit}</span>
                </>
              )}
            </div>
            <div className="f">
              <h2>{sp.title}{sp.type === 'steam' && <small>Комиссия <b>5%</b></small>}</h2>
              {sp.type === 'amount' && (
                <div className="sels">
                  {!sp.idLast && (sp.idFields || []).map((f) => <div className="sel idf" key={f}><input placeholder={f} /></div>)}
                  {sp.selects.map((s) => (
                    <label className="sel" key={s.label}><small>{s.label}</small>
                      <select>{s.options.map((o) => <option key={o}>{o}</option>)}</select></label>
                  ))}
                  {!sp.noQty && <Sel label={sp.qtyLabel || 'Количество'} value={ai} onChange={setAi} options={sp.options} />}
                  {sp.idLast && (sp.idFields || []).map((f) => <div className="sel idf" key={f}><input placeholder={f} /></div>)}
                </div>
              )}
              {sp.type === 'gta' && (
                <div className="sels">
                  <Sel label="Платформа" value={pf} onChange={setPf} options={sp.platforms} />
                  <Sel label="Регион" value={rg} onChange={setRg} options={sp.regions} />
                  <Sel label="Издание" value={ed} onChange={setEd} options={sp.editions} />
                </div>
              )}
              {sp.type === 'steam' && (
                <div className="row fields">
                  <div className="fld"><input placeholder="Логин Steam" /></div>
                  <div className="fld"><label>Сумма, сом</label><input value={sum} inputMode="numeric" onChange={(e) => setSum(e.target.value)} /></div>
                </div>
              )}
              <div className="btm">
                <div className="row tags"><span className="tag">⚡ Автовыдача</span><span className="tag b">✔ Opgame</span>{sp.note && <span className="rate">{sp.note}</span>}</div>
                <button className="pay"><em>+{fmt(bonus)}</em>Оплатить {money(price)}</button>
              </div>
            </div>
          </div>
        </section>
      ) : !sp ? (
        <section className="top">
          <div className="hero">
            <div className="img" style={{ background: `linear-gradient(140deg,${col},color-mix(in srgb,${col} 35%,#000))`, color: '#fff', fontSize: 34, fontWeight: 800, textAlign: 'center', padding: 16 }}>
              {g.name}<br />Pass
            </div>
            <div className="f">
              <h2>Пропуски {g.name}</h2>
              <div className="row fields">
                <div className="fld"><input placeholder="Почта или ID аккаунта" /></div>
                <div className="fld"><label>Особая акция</label><b>{g.name} Pass</b></div>
                <button className="pay"><em>+440</em>Оплатить 879 сом</button>
              </div>
              <div className="row tags"><span className="tag b">✔ Opgame</span></div>
            </div>
          </div>
        </section>
      ) : null}

      <div className="chips">
        <button className={'fbtn' + (fOpen ? ' on' : '')} onClick={() => setFOpen(!fOpen)}>⚙ Фильтры{active ? ` · ${active}` : ''}</button>
        <button className={'fbtn' + (auto ? ' on' : '')} onClick={() => setAuto(!auto)}>⚡ Автовыдача</button>
        <input placeholder="Название товара или игры" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {fOpen && (
        <div className="fpanel">
          <label className="sel"><small>Регион</small>
            <select value={fRegion} onChange={(e) => setFRegion(e.target.value)}>
              <option value="">Все регионы</option>
              {regionOpts.map((r) => <option key={r} value={r}>{r}</option>)}
            </select></label>
          <div className="fld"><label>Цена от, сом</label><input inputMode="numeric" placeholder="0" value={minP} onChange={(e) => setMinP(e.target.value.replace(/\D/g, ''))} /></div>
          <div className="fld"><label>Цена до, сом</label><input inputMode="numeric" placeholder="без ограничений" value={maxP} onChange={(e) => setMaxP(e.target.value.replace(/\D/g, ''))} /></div>
          <label className="sel"><small>Скидка</small>
            <select value={minD} onChange={(e) => setMinD(+e.target.value)}>
              {DISCOUNTS.map((d) => <option key={d} value={d}>{d ? `от ${d}%` : 'Любая'}</option>)}
            </select></label>
          <label className="sel"><small>Сортировка</small>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select></label>
          <button className="lnk" onClick={resetFilters}>Сбросить</button>
        </div>
      )}
      <div className="cnt"><span>Всего {fmt(total)} товаров</span><span>{SORTS.find((s) => s[0] === sort)[1]}</span></div>
      {!loading && !items.length ? (
        <p className="empty">Ничего не найдено. Измените фильтры или <button className="lnk" onClick={resetFilters}>сбросьте их</button>.</p>
      ) : (
        <div className="grid">
          {items.map((x, k) => <ProductCard key={x.id} x={x} n={k} />)}
        </div>
      )}
      <div style={{ height: 60 }} />
    </main>
  )
}
