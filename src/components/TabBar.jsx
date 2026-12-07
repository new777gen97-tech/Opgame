import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import Avatar from './Avatar.jsx'

export default function TabBar() {
  const { user } = useAuth()
  const cls = ({ isActive }) => (isActive ? 'on' : '')
  return (
    <nav className="tabbar">
      <NavLink className={cls} to="/" end><span>🏠</span>Главная</NavLink>
      <NavLink className={cls} to="/seller"><span>💰</span>Продать</NavLink>
      <NavLink className={cls} to="/chats"><span>💬</span>Чаты</NavLink>
      <NavLink className={cls} to="/profile"><span><Avatar user={user} size={26} /></span>Профиль</NavLink>
    </nav>
  )
}
