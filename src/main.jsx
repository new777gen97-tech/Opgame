import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './auth.jsx'
import { CatalogProvider } from './catalog.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <CatalogProvider><AuthProvider><HashRouter><App /></HashRouter></AuthProvider></CatalogProvider>
)
