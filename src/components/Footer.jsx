import { Link } from 'react-router-dom'
import obank from '../assets/obank.png'
import mbank from '../assets/mbank.png'
import simba from '../assets/simba.png'
import eth from '../assets/eth.png'
import instagram from '../assets/instagram.png'
import tiktok from '../assets/tiktok.png'
import youtube from '../assets/youtube.png'
import telegram from '../assets/telegram.png'

const socials = [
  ['Instagram', instagram, 'https://instagram.com'],
  ['TikTok', tiktok, 'https://tiktok.com'],
  ['YouTube', youtube, 'https://youtu.be/EYADJX-z89Y?si=Z_pfhxb-XzSCV4Hl'],
  ['Telegram', telegram, 'https://t.me'],
]

// Страницы правил открываются в этой же вкладке
const info = [
  ['Политика конфиденциальности', 'privacy'],
  ['Пользовательское соглашение', 'terms'],
  ['Условия продажи', 'sale-terms'],
  ['Контакты', 'contacts'],
]

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="fg">
          <div>
            <h3>Способы оплаты</h3>
            <div className="payt">
              <span className="pt dk"><img src={obank} alt="О! Банк" /></span>
              <span className="pt"><img src={mbank} alt="MBank" /></span>
              <span className="pt dk"><img src={simba} alt="Simba" /></span>
              <span className="pt"><img src={eth} alt="Криптовалюта" />Крипта</span>
            </div>
          </div>
          <div>
            <h3>Информация</h3>
            {info.map(([t, s]) => <Link key={s} to={`/info/${s}`}>{t}</Link>)}
          </div>
          <div>
            <h3>Социальные сети</h3>
            <div className="soc">
              {socials.map(([n, img, url]) => (
                <a key={n} href={url} target="_blank" rel="noopener noreferrer" aria-label={n}><img src={img} alt={n} /></a>
              ))}
            </div>
            <Link className="sup" to="/chats">Написать в поддержку</Link>
          </div>
        </div>
        <div className="cp">2026 © Opgame — маркетплейс игровых товаров и услуг. Все права защищены.</div>
      </div>
    </footer>
  )
}
