import { gameIcons } from '../icons.js'

// Иконка игры: картинка, если она есть, иначе цветной квадрат с буквой
export default function Ico({ name, letter, color, tag: Tag = 'i', className }) {
  const src = gameIcons[name]
  return (
    <Tag className={className} style={{ background: src ? 'none' : color }}>
      {src ? <img src={src} alt="" loading="lazy" /> : letter}
    </Tag>
  )
}
