import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

// «Начать продажу»: без входа сначала отправляем на регистрацию/вход, потом — на форму продажи
export default function StartSale({ children = 'Начать продажу', className = 'btn' }) {
  const { user } = useAuth()
  const nav = useNavigate()
  return <button className={className} onClick={() => nav(user ? '/sell' : '/profile?next=/sell')}>{children}</button>
}
