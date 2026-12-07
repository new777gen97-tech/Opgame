import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'


export default function StartSale({ children = 'Начать продажу', className = 'btn' }) {
  const { user } = useAuth()
  const nav = useNavigate()
  return <button className={className} onClick={() => nav(user ? '/sell' : '/profile?next=/sell')}>{children}</button>
}
