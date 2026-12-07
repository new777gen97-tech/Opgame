import { createContext, useContext, useEffect, useState } from 'react'
import { api } from './api.js'

const Ctx = createContext(null)
export const useCatalog = () => useContext(Ctx)

// Каталог игр (список игр, разделы, настройки страниц) приходит с сервера: GET /api/catalog
export function CatalogProvider({ children }) {
  const [cat, setCat] = useState(null)
  const [err, setErr] = useState('')
  const [n, setN] = useState(0)

  useEffect(() => {
    setErr('')
    api('/api/catalog').then(setCat).catch((e) => setErr(e.message))
  }, [n])

  if (!cat) {
    return (
      <main className="wrap">
        <div className="login">
          {err ? (
            <>
              <h1>Сервер недоступен</h1>
              <p className="mut">{err}</p>
              <button className="btn sm" onClick={() => setN(n + 1)}>Повторить</button>
            </>
          ) : <p className="mut">Загрузка…</p>}
        </div>
      </main>
    )
  }
  return <Ctx.Provider value={cat}>{children}</Ctx.Provider>
}
