import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Ico from '../components/Ico.jsx'
import { useCatalog } from '../catalog.jsx'
import { money } from '../api.js'
import StartSale from '../components/StartSale.jsx'

const steps = [
  ['1','Создайте товар','Заполните информацию о товаре, добавьте описание, цену и характеристики'],
  ['2','Выставьте товар на продажу','Опубликуйте товар на маркетплейсе, чтобы он стал доступен покупателям'],
  ['3','Передайте товар покупателю','После оформления заказа передайте товар вручную или с помощью автовыдачи'],
  ['4','Получите оплату','После успешного завершения сделки средства поступят на ваш баланс'],
  ['↻','Автоперевыставление','После продажи товар снова появится в продаже, если функция включена'],
  ['5','Выводите средства','Выведите заработанные деньги удобным способом в любое время'],
]
export default function Seller() {
  const { games, cats, subs } = useCatalog()
  const [price, setPrice] = useState(900)
  const [qty, setQty] = useState(80)
  const [fee, setFee] = useState(10)
  const [tab, setTab] = useState(0)

  useEffect(() => {
    document.body.classList.add('sv')
    return () => document.body.classList.remove('sv')
  }, [])

  return (
    <main className="wrap">
      <section className="shero">
        <h1>Зарабатывай на любимых играх и приложениях</h1>
        <p>Монетизируй игровые предметы, аккаунты, донат и цифровые товары в одном месте</p>
        <StartSale />
      </section>

      <div className="sgames" style={{ marginTop: 10 }}>
        {games.map((g) => <div className="g" key={g.id}><Ico tag="b" name={g.name} letter={g.letter} color={g.color} /><span>{g.name}</span></div>)}
      </div>

      <section className="calc">
        <div className="cl">
          <h2>Сколько вы получите?</h2>
          <p>Узнайте, сколько средств поступит на ваш баланс после успешной сделки</p>
          <div className="two">
            <div className="fld"><label>Цена товара</label><b>{money(price)}</b>
              <input type="range" min="10" max="100000" step="10" value={price} onChange={(e) => setPrice(+e.target.value)} />
              <div className="rg"><span>от 10 сом</span><span>до 100 000 сом</span></div></div>
            <div className="fld"><label>Количество продаж</label><b>{qty}</b>
              <input type="range" min="1" max="1000" value={qty} onChange={(e) => setQty(+e.target.value)} />
              <div className="rg"><span>от 1</span><span>до 1 000</span></div></div>
          </div>
          <div className="res">
            <div>
              <div className="seg">
                {[10, 20].map((f) => <button key={f} className={fee === f ? 'on' : ''} onClick={() => setFee(f)}>{f}%</button>)}
              </div>
              <div className="got">Вы получите <b>{money(Math.round(price * qty * (100 - fee) / 100))}</b></div>
            </div>
            <StartSale>Выставить товар</StartSale>
          </div>
        </div>
        <div className="cr">
          <div className="prem">Выставляй с Премиум</div>
          <div className="pf"><b>Тебя видят первым</b><span>Товар в начале списка на главной и в категории</span></div>
          <div className="pf"><b>Реклама на весь интернет</b><span>Товар видят те, кто ищет в Google и Яндексе</span></div>
          <div className="pf"><b>Оставлять в продаже</b><span>Товар поднимается в ТОП после продажи</span></div>
        </div>
      </section>

      <h2 className="sh">Популярные категории</h2>
      <p className="ss">Востребованные категории товаров, которые выбирают пользователи каждый день</p>
      <div className="tabs">
        {cats.slice(0, 8).map((c, i) => <button key={c} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{c}<em>10%</em></button>)}
      </div>
      <div className="scats">
        {games.slice(0, 14).map((g, i) => (
          <div className="sc" key={g.id}><Ico name={g.name} letter={g.letter} color={g.color} /><u>10%</u><div><b>{g.name}</b><span>{subs[i % subs.length]}</span></div></div>
        ))}
      </div>

      <section className="safe">
        <h2>Ваши продажи под защитой</h2>
        <p>Мы обеспечиваем безопасность каждой сделки от оплаты до получения товара</p>
        <a className="btn" href="#/seller">Канал для продавцов</a>
        <div className="three">
          <div><i>🔒</i><b>Данные товара зашифрованы</b><span>Товар становится доступен покупателю только после оплаты</span></div>
          <div><i>💬</i><b>Честный арбитраж</b><span>Споры разбираются в течение 24 часов по фактам переписки</span></div>
          <div><i>💵</i><b>Доход с каждой продажи</b><span>Если вы выполнили заказ, то гарантированно получите оплату, даже если покупатель не отвечает</span></div>
        </div>
      </section>

      <h2 className="sh">Начните продавать сегодня</h2>
      <p className="ss">Мы сделали процесс максимально простым, чтобы вы могли быстро получать доход</p>
      <div className="steps">
        {steps.map((s) => <div key={s[1]}><i>{s[0]}</i><b>{s[1]}</b><span>{s[2]}</span></div>)}
      </div>
      <div className="row" style={{ justifyContent: 'center', margin: '30px 0' }}>
        <StartSale /><Link className="promo" style={{ margin: 0 }} to="/info/sale-terms">Условия продажи</Link>
      </div>

      <section className="cta">
        <h2>Ваш заработок начинается здесь</h2>
        <p>Присоединяйтесь к тысячам продавцов на Opgame</p>
        <StartSale />
      </section>
    </main>
  )
}
