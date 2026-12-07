import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { banners } from '../icons.js'
import { useCatalog } from '../catalog.jsx'

// Бесконечная карусель: после последнего баннера первый заезжает справа налево.
// Листается сама каждые 4 секунды, есть стрелки, точки и свайп/перетаскивание.
export default function Banner() {
  const { games } = useCatalog()
  const n = banners.length
  const slides = [banners[n - 1], ...banners, banners[0]]   // копии по краям для плавного круга
  const [pos, setPos] = useState(1)
  const [anim, setAnim] = useState(true)
  const [pause, setPause] = useState(false)
  const start = useRef(null)
  const moved = useRef(false)
  const nav = useNavigate()
  const cur = (pos - 1 + n) % n

  const go = (d) => { setAnim(true); setPos((p) => Math.max(0, Math.min(n + 1, p + d))) }
  const jump = (k) => { setAnim(true); setPos(k + 1) }

  useEffect(() => {
    if (pause || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => go(1), 4000)
    return () => clearInterval(t)
  }, [pause, pos])

  // когда доехали до копии — мгновенно возвращаемся к настоящему баннеру
  const end = () => {
    if (pos === n + 1) { setAnim(false); setPos(1) }
    if (pos === 0) { setAnim(false); setPos(n) }
  }

  const up = (e) => {
    if (start.current == null) return
    const dx = e.clientX - start.current
    start.current = null
    if (Math.abs(dx) > 40) { moved.current = true; go(dx < 0 ? 1 : -1) }
  }
  const open = () => {
    if (moved.current) { moved.current = false; return }
    const g = games.findIndex((x) => x.name === banners[cur].game)
    if (g > -1) nav(`/game/${g}`)
  }
  const stop = (e) => e.stopPropagation()

  return (
    <section
      className="ban"
      onMouseEnter={() => setPause(true)}
      onMouseLeave={() => { setPause(false); start.current = null }}
      onPointerDown={(e) => { start.current = e.clientX; moved.current = false }}
      onPointerUp={up}
      onPointerCancel={() => { start.current = null }}
      onClick={open}
    >
      <div className="track" onTransitionEnd={end} style={{ transform: `translateX(-${pos * 100}%)`, transition: anim ? undefined : 'none' }}>
        {slides.map((b, k) => <img key={k} src={b.src} alt={b.alt} draggable={false} />)}
      </div>
      <button className="nv l" onPointerDown={stop} onPointerUp={stop} onClick={(e) => { stop(e); go(-1) }} aria-label="Предыдущий баннер">‹</button>
      <button className="nv r" onPointerDown={stop} onPointerUp={stop} onClick={(e) => { stop(e); go(1) }} aria-label="Следующий баннер">›</button>
      <div className="dots" onPointerDown={stop} onPointerUp={stop} onClick={stop}>
        {banners.map((b, k) => <button key={k} className={k === cur ? 'on' : ''} onClick={() => jump(k)} aria-label={`Баннер ${k + 1}`} />)}
      </div>
    </section>
  )
}
