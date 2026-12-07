import { createContext, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from './api.js'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

// Профили хранятся на сервере. Вход: Google отдаёт токен, сервер его проверяет и выдаёт нашу сессию.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!getToken())

  useEffect(() => {
    if (!getToken()) return
    api('/api/me').then(setUser).catch(() => setToken(null)).finally(() => setReady(true))
  }, [])

  const login = async (credential) => {
    const r = await api('/api/auth/google', { method: 'POST', body: { credential } })
    setToken(r.token)
    setUser(r.user)
    return r.user
  }
  const logout = () => {
    api('/api/auth/logout', { method: 'POST' }).catch(() => {})
    setToken(null)
    setUser(null)
    window.google?.accounts?.id?.disableAutoSelect()
  }
  const update = async (patch) => {
    const u = await api('/api/me', { method: 'PATCH', body: patch })
    setUser(u)
    return u
  }

  return <Ctx.Provider value={{ user, ready, login, logout, update }}>{children}</Ctx.Provider>
}
