import { Outlet } from 'react-router-dom'
import Header from '../components/Header'

export default function MainLayout() {
  return (
    <div className="layout">
      <Header />
      <main className="container">
        <Outlet />
      </main>
      <footer className="footer">ShopMini © 2026 — Bài thực hành React + TypeScript</footer>
    </div>
  )
}
