// Хранилище на диске: один JSON-файл (data/db.json). Запись атомарная: во временный файл, затем rename.
const fs = require('fs')
const path = require('path')

const DIR = path.join(__dirname, 'data')
const FILE = path.join(DIR, 'db.json')
fs.mkdirSync(DIR, { recursive: true })

let db = { users: {}, sessions: {}, products: [], seq: 0 }
try { db = { ...db, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) } } catch { /* первый запуск */ }

let timer = null
function flush() {
  const tmp = FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(db))
  fs.renameSync(tmp, FILE)
}
// сохраняем не чаще, чем раз в 150 мс
function save() {
  if (timer) return
  timer = setTimeout(() => { timer = null; flush() }, 150)
}
process.on('SIGINT', () => { if (timer) flush(); process.exit(0) })
process.on('SIGTERM', () => { if (timer) flush(); process.exit(0) })

module.exports = { db, save, flush }
