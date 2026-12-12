import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Logo } from '../common/Logo'
import { Avatar } from '../common/Avatar'
import { useAuth } from '../../contexts/AuthContext'
import { FEEDBACK_FORM_URL } from '../../config'

const NAV = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/artikel', label: 'Artikel' },
  { to: '/komunitas', label: 'Komunitas' },
  { to: '/tentang', label: 'Tentang Kami' },
]
const linkCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-[15px] font-semibold transition ${isActive ? 'bg-pink/70 text-coral-700' : 'text-ink hover:bg-blush'}`

function Header() {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Logo className="h-11" />
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>{n.label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <Link to="/app" className="btn btn-soft btn-sm"><Avatar name={user.name} tone={user.avatarTone} size={24} />Masuk ke Aplikasi</Link>
          ) : (<>
            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
            <Link to="/daftar" className="btn btn-primary btn-sm">Daftar Sekarang</Link>
          </>)}
        </div>
        <button className="rounded-full p-2 hover:bg-blush lg:hidden" aria-label={open ? 'Tutup menu' : 'Buka menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-white px-4 pb-4 lg:hidden">
          <nav className="flex flex-col gap-1 py-3" aria-label="Navigasi seluler">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={linkCls} onClick={() => setOpen(false)}>{n.label}</NavLink>)}
          </nav>
          <div className="flex gap-2">
            {user ? <Link to="/app" className="btn btn-primary flex-1" onClick={() => setOpen(false)}>Masuk ke Aplikasi</Link> : (<>
              <Link to="/login" className="btn btn-secondary flex-1" onClick={() => setOpen(false)}>Login</Link>
              <Link to="/daftar" className="btn btn-primary flex-1" onClick={() => setOpen(false)}>Daftar Sekarang</Link>
            </>)}
          </div>
        </div>
      )}
    </header>
  )
}

function Footer() {
  const h = 'mb-3 text-sm font-bold text-ink'
  const l = 'block py-1 text-sm text-muted hover:text-coral-700'
  return (
    <footer className="mt-20 border-t border-line bg-blush">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo className="h-12" />
          <p className="mt-4 text-sm text-muted">Ruang aman digital bagi perempuan untuk berbagi cerita, belajar, dan bertumbuh bersama.</p>
        </div>
        <div><h4 className={h}>Jelajahi</h4>
          <Link className={l} to="/artikel">Artikel</Link><Link className={l} to="/komunitas">Komunitas</Link>
          <Link className={l} to="/tentang">Tentang Kami</Link></div>
        <div><h4 className={h}>Komunitas</h4>
          <Link className={l} to="/pedoman">Pedoman Komunitas</Link><Link className={l} to="/daftar">Bergabung</Link>
          <Link className={l} to="/komunitas">Hot Threads</Link></div>
        <div><h4 className={h}>Kontak &amp; Legal</h4>
          <p className="break-words py-1 text-sm text-muted">halo@menjaditangguh.example <span className="text-xs">(placeholder)</span></p>
          <Link className={l} to="/privasi">Kebijakan Privasi</Link><Link className={l} to="/disclaimer">Disclaimer</Link>
          {FEEDBACK_FORM_URL && (
            <div className="mt-3 border-t border-pink/60 pt-3">
              <a className="inline-block py-1 text-sm font-semibold text-coral-700 hover:underline" href={FEEDBACK_FORM_URL} target="_blank" rel="noopener noreferrer">Berikan Masukan<span className="sr-only"> (membuka tab baru)</span> ↗</a>
              <p className="text-xs text-muted">Bantu kami menjadi lebih baik lewat survei singkat, tanpa nama dan tanpa email.</p>
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-pink/60 py-5 text-center text-xs text-muted">
        <div className="container-page">© {new Date().getFullYear()} Menjadi Tangguh. Prototipe demonstrasi — konten bersifat edukatif dan bukan pengganti nasihat profesional.</div>
      </div>
    </footer>
  )
}

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">Lewati ke konten utama</a>
      <Header />
      <main id="main" className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  )
}
