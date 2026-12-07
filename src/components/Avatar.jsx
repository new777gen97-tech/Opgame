import { img } from '../api.js'

// Пустая аватарка 
export function EmptyAvatar({ size = 40 }) {
  return (
    <svg className="av noimg" width={size} height={size} viewBox="0 0 212 212" aria-label="Нет фото" role="img" style={{ background: 'none' }}>
      <circle cx="106" cy="106" r="106" fill="#dfe5e7" />
      <path fill="#fff" d="M106 106c-17.5 0-31.7-14.2-31.7-31.7S88.5 42.6 106 42.6s31.7 14.2 31.7 31.7S123.5 106 106 106zm0 15.8c28.2 0 84.7 14.2 84.7 42.3v21.1H21.3v-21.1c0-28.1 56.5-42.3 84.7-42.3z" />
    </svg>
  )
}

export default function Avatar({ user, size = 40 }) {
  const s = { width: size, height: size }
  return user?.avatar
    ? <img className="av" style={s} src={img(user.avatar)} alt="Аватар" referrerPolicy="no-referrer" />
    : <EmptyAvatar size={size} />
}
