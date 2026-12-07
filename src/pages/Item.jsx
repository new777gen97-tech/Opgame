import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Ico from '../components/Ico.jsx'
import { api, img, money } from '../api.js'

export default function Item() {
  const { id } = useParams()
  const nav = useNavigate()
  const [bought, setBought] = useState(false)
  const [x, setX] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    setX(null); setErr(''); setBought(false)
    api(`/api/products/${id}`).then(setX).catch((e) => setErr(e.message))
  }, [id])

  if (err) return <main className="wrap"><p className="empty">{err}</p></main>
  if (!x) return <main className="wrap"><p className="empty">Загрузка…</p></main>

  return (
    <main className="wrap">
      <div className="bk">
        <button onClick={() => nav(-1)} aria-label="Назад">←</button>
        <Ico name={x.game} letter={x.game[0]} color={x.color} />
        <div><b>{x.game}</b><span>{x.section}</span></div>
      </div>

      <div className="pg">
        <div>
          {x.image ? (
            <div className="big pic"><img src={img(x.image.replace('/thumbs/', '/thumbs-hq/'))} alt={x.title} /></div>
          ) : (
            <div className="big" style={{ background: `linear-gradient(140deg,${x.color},#16151f)` }}>
              <div className="bc"><span>{x.seller}</span><span>Безопасно</span>{x.tag && <span>{x.tag}</span>}</div>
              <h2>{x.label}</h2>
              <p>{x.title}</p>
              <small>Opgame</small>
            </div>
          )}
          <h2 className="dh">Описание</h2>
          <div className="mut">Тип</div><b>{x.section}</b>
          {x.region && x.region !== 'Любой' && <><div className="mut" style={{ marginTop: 10 }}>Регион</div><b>{x.region}</b></>}
          {x.description ? (
            <p className="dt" style={{ whiteSpace: 'pre-line' }}>{x.description}</p>
          ) : (
            <p className="dt">
              ⚜ Здравствуйте, уважаемый покупатель!<br />
              ⚜ Добро пожаловать в наш магазин!<br />
              ⚜ Мы предлагаем только качественные товары по выгодным ценам.<br />
              ✅ После приобретения вы получаете: {x.title}
            </p>
          )}
          <h2 className="dh">Продавец</h2>
          <div className="sl"><i>{x.seller[0]}</i><div><b>{x.seller}</b></div></div>
          <p>🔒 Безопасная оплата: MBank · O!Деньги · Элкарт · VISA · Mastercard</p>
          <p>✔ Возврат средств, если вы не получили товар</p>
          <p>✔ Возврат средств, если товар не соответствует описанию</p>
          <p className="mut">После покупки будет доступен чат с продавцом</p>
        </div>

        <div>
          <div className="pr g2" style={{ fontSize: 28 }}>
            {money(x.price)} {x.discount ? <em>-{x.discount}%</em> : null} {x.oldPrice ? <s>{money(x.oldPrice)}</s> : null}
          </div>
          <h3 className="it">{x.title}</h3>
          <div className="box">
            <b>📦 Способ получения</b>
            <p>{x.tag || 'Передача вручную'}</p>
            <span>Данные приходят в чат после оплаты товара</span>
          </div>
          <button className="buy" onClick={() => setBought(true)}>
            {bought ? 'Заказ оформлен ✔' : <><em>+{Math.round(x.price / 20)}</em>Купить</>}
          </button>
          <p className="gar">🛡 Гарантия Opgame ›</p>
        </div>
      </div>
      <div style={{ height: 50 }} />
    </main>
  )
}
