import { useNavigate } from 'react-router-dom'
import Ico from './Ico.jsx'
import { img, money } from '../api.js'

export default function ProductCard({ x, n = 0, preview = false }) {
  const nav = useNavigate()
  const cl = ['', 'g1', 'g2'][n % 3]
  const open = () => { if (!preview) nav(`/item/${x.id}`) }
  return (
    <div className="c" tabIndex={0} onClick={open} onKeyDown={(e) => e.key === 'Enter' && open()}>
      <div className="h">
        <Ico name={x.game} letter={x.game[0]} color={x.color} />
        <div><b>{x.game}</b><span>{x.section}</span></div>
      </div>
      {x.image ? (
        <div className="p pic"><img src={img(x.image)} alt={x.title} loading="lazy" draggable={false} /></div>
      ) : (
        <div className="p" style={{ background: `linear-gradient(140deg,${x.color},#16151f)` }}>
          {x.label}{x.tag && <u>⚡ {x.tag}</u>}
        </div>
      )}
      <div className={`pr ${cl}`}>
        {money(x.price)}{x.discount ? <> <em>-{x.discount}%</em> <s>{money(x.oldPrice)}</s></> : null}
      </div>
      <div className="t">{x.title}</div>
    </div>
  )
}
