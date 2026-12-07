// Общие функции для работы с серверным API
export const API = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '')

// Единственное, что нужно помнить браузеру кроме темы, — токен входа
const TOKEN_KEY = 'opgame_token'
export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) } catch { return null } }
export const setToken = (t) => {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY) } catch { /* ignore */ }
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {}
  const t = getToken()
  if (t) headers.Authorization = `Bearer ${t}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  let r
  try {
    r = await fetch(API + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  } catch {
    throw new Error('Нет связи с сервером. Запустите его: cd server && npm start')
  }
  const data = await r.json().catch(() => ({}))
  if (!r.ok) {
    const e = new Error(data.error || 'Ошибка запроса')
    e.status = r.status
    throw e
  }
  return data
}

// адрес картинки: с сервера (/uploads/..., /thumbs/...) или внешний (аватар Google, data:)
export const img = (u) => (!u ? '' : u.startsWith('/') ? API + u : u)

export const fmt = (n) => Number(n).toLocaleString('ru-RU')
export const money = (n) => `${fmt(n)} сом`

// Уменьшаем фото перед отправкой на сервер (по длинной стороне)
export function resizeImage(file, max = 1600, quality = 0.92, square = false) {
  return new Promise((resolve, reject) => {
    const im = new Image()
    im.onload = () => {
      const k = square ? Math.min(1, max / Math.min(im.width, im.height)) : Math.min(1, max / Math.max(im.width, im.height))
      const w = Math.round(im.width * k), h = Math.round(im.height * k)
      const c = document.createElement('canvas')
      c.width = w; c.height = h
      const ctx = c.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(im, 0, 0, w, h)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    im.onerror = reject
    im.src = URL.createObjectURL(file)
  })
}
