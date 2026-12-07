import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Seller from './pages/Seller.jsx'
import Chats from './pages/Chats.jsx'
import Game from './pages/Game.jsx'
import Item from './pages/Item.jsx'
import Profile from './pages/Profile.jsx'
import Sell from './pages/Sell.jsx'
import Legal from './pages/Legal.jsx'
import TabBar from './components/TabBar.jsx'

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/seller" element={<Seller />} />
        <Route path="/sell" element={<Sell />} />
        <Route path="/chats" element={<Chats />} />
        <Route path="/game/:id" element={<Game />} />
        <Route path="/item/:id" element={<Item />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/info/:slug" element={<Legal />} />
      </Routes>
      <Footer />
      <TabBar />
    </>
  )
}
