import { gameIcons } from '../icons.js'


export default function Ico({ name, letter, color, tag: Tag = 'i', className }) {
  const src = gameIcons[name]
  return (
    <Tag className={className} style={{ background: src ? 'none' : color }}>
      {src ? <img src={src} alt="" loading="lazy" /> : letter}
    </Tag>
  )
}
