import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Горизонтальная лента: стрелки, прокрутка мышью (перетаскивание) и свайп на телефоне
export default function Scroller({ className = '', keep, children }) {
  const ref = useRef(null)
  const drag = useRef(null)
  const [edge, setEdge] = useState({ l: false, r: true })

  const upd = () => {
    const e = ref.current
    if (e && keep) { try { sessionStorage.setItem('opgame_scroll_' + keep, String(e.scrollLeft)) } catch { /* ignore */ } }
    if (e) setEdge({ l: e.scrollLeft > 4, r: e.scrollLeft + e.clientWidth < e.scrollWidth - 4 })
  }
  // возвращаем ленту туда, где её оставили (например, после перехода на главную по логотипу)
  useLayoutEffect(() => {
    if (!keep || !ref.current) return
    try { ref.current.scrollLeft = +sessionStorage.getItem('opgame_scroll_' + keep) || 0 } catch { /* ignore */ }
  }, [])
  useEffect(() => {
    upd()
    addEventListener('resize', upd)
    return () => removeEventListener('resize', upd)
  }, [])

  const by = (d) => ref.current.scrollBy({ left: d * ref.current.clientWidth * 0.7, behavior: 'smooth' })
  const down = (e) => { if (e.pointerType === 'mouse') drag.current = { x: e.clientX, s: ref.current.scrollLeft, moved: false } }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 5) d.moved = true
    ref.current.scrollLeft = d.s - dx
  }
  const up = () => setTimeout(() => { drag.current = null }, 0)
  const click = (e) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault() } }

  return (
    <div className="scw">
      {edge.l && <button className="arr l" onClick={() => by(-1)} aria-label="Назад">‹</button>}
      <div ref={ref} className={className + ' drg'} onScroll={upd} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onClickCapture={click}>
        {children}
      </div>
      {edge.r && <button className="arr r" onClick={() => by(1)} aria-label="Вперёд">›</button>}
    </div>
  )
}
