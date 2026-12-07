import { Link, useParams } from 'react-router-dom'
import { legal } from '../legal.js'

export default function Legal() {
  const { slug } = useParams()
  const d = legal[slug]
  if (!d) return <main className="wrap"><div className="legal"><h1>Страница не найдена</h1><Link to="/">На главную</Link></div></main>

  return (
    <main className="wrap">
      <article className="legal">
        <h1>{d.title}</h1>
        <p className="upd">Редакция от 29 ноября 2026</p>
        <p>{d.intro}</p>
        {d.contacts && d.contacts.map(([ic, t, v]) => (
          <div className="ct" key={t}><b>{ic}</b><div><span>{t}</span>{v}</div></div>
        ))}
        {d.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.p && s.p.map((t, i) => <p key={i}>{t}</p>)}
            {s.ul && <ul>{s.ul.map((t) => <li key={t}>{t}</li>)}</ul>}
          </section>
        ))}
        <p><Link to="/">← Вернуться на главную</Link></p>
      </article>
    </main>
  )
}
