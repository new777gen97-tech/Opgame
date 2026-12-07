import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { api } from '../api.js'

const time = (t) => new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })

export default function Chats() {
  const { user, ready } = useAuth()
  const nav = useNavigate()
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const end = useRef(null)

  // сообщения живут на сервере; ответ поддержки появляется сам (обновление раз в 5 секунд)
  const load = () => api('/api/chat').then(setMsgs).catch((e) => setErr(e.message))
  useEffect(() => {
    if (!user) return
    load()
    const t = setInterval(load, 5000)
    return () => clearInterval(t)
  }, [user?.email])
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [msgs.length])

  if (!ready) return <main className="wrap"><p className="empty">Загрузка…</p></main>
  // без регистрации чат недоступен
  if (!user) {
    return (
      <main className="wrap">
        <div className="gate">
          <h1>Чаты недоступны</h1>
          <p className="mut">Чтобы писать в поддержку, сначала зарегистрируйтесь или войдите в аккаунт.</p>
          <button className="btn" onClick={() => nav('/profile?next=/chats')}>Зарегистрироваться / войти</button>
        </div>
      </main>
    )
  }

  const send = async () => {
    const t = text.trim()
    if (!t) return
    setText(''); setErr('')
    try {
      const m = await api('/api/chat', { method: 'POST', body: { text: t } })
      setMsgs((l) => [...l, m])
    } catch (e) { setErr(e.message); setText(t) }
  }

  return (
    <main className="wrap">
      <h1 className="sh" style={{ textAlign: 'left' }}>Чаты</h1>
      <div className="chat">
        <aside>
          <div className="ci on"><i>O</i><div><b>Поддержка Opgame</b><span>Отвечаем в течение дня</span></div></div>
        </aside>
        <section>
          <div className="chh">Поддержка Opgame</div>
          <div id="msgs">
            <div className="m">Здравствуйте! Это поддержка Opgame. Напишите, чем помочь, и мы ответим здесь.</div>
            {msgs.map((m) => <div key={m.id} className={'m' + (m.from === 'user' ? ' me' : '')}>{m.text}<br /><small style={{ opacity: 0.6 }}>{time(m.ts)}</small></div>)}
            <div ref={end} />
          </div>
          {err && <p className="bad" style={{ margin: '0 16px' }}>{err}</p>}
          <div className="send">
            <input value={text} maxLength={1000} placeholder="Написать сообщение" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
            <button onClick={send} aria-label="Отправить">➤</button>
          </div>
        </section>
      </div>
    </main>
  )
}
