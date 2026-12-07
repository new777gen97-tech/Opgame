import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCatalog } from '../catalog.jsx'
import { useAuth } from '../auth.jsx'
import Ico from './Ico.jsx'
import Avatar from './Avatar.jsx'

export default function Header() {
  const { games } = useCatalog()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const { user } = useAuth()
  const t = q.trim().toLowerCase()
  const found = games.filter((g) => !t || g.name.toLowerCase().includes(t)).slice(0, 8)

  const go = (i) => { setQ(''); setOpen(false); nav(`/game/${i}`) }
  const toggleTheme = () => {
    const r = document.documentElement
    const dark = r.dataset.theme === 'dark' || (!r.dataset.theme && matchMedia('(prefers-color-scheme:dark)').matches)
    r.dataset.theme = dark ? 'light' : 'dark'
    try { localStorage.setItem('opgame_theme', r.dataset.theme) } catch { /* ignore */ }
  }
  const cls = ({ isActive }) => (isActive ? 'on' : '')

  return (
    <header>
      <div className="wrap">
        <div className="bar">
          <Link className="logo" to="/">Opgame</Link>
          <button className="tog" onClick={toggleTheme} aria-label="Сменить тему" />
          <div className="search">
            <span>🔍</span>
            <input
              value={q}
              autoComplete="off"
              placeholder="Поиск игр и приложений"
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setOpen(true)}
              onBlur={() => setOpen(false)}
              onKeyDown={(e) => e.key === 'Enter' && found[0] && go(found[0].id)}
            />
            {open && (
              <div className="sug" onMouseDown={(e) => e.preventDefault()}>
                {found.length ? found.map((g) => (
                  <div key={g.id} onClick={() => go(g.id)}>
                    <Ico name={g.name} letter={g.letter} color={g.color} />{g.name}
                  </div>
                )) : <div>Ничего не найдено</div>}
              </div>
            )}
          </div>
          <nav className="nav">
            <NavLink className={cls} to="/seller"><span>💰</span>Продать</NavLink>
            <NavLink className={cls} to="/chats"><span>💬</span>Чаты</NavLink>
            <NavLink className={cls} to="/profile"><span><Avatar user={user} size={28} /></span>Профиль</NavLink>
          </nav>
        </div>
      </div>
    </header>
  )
}
