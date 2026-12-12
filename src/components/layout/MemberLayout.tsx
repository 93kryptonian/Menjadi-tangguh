import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Home, LogOut, Menu, MessageCircle, Newspaper, UserRound, Users, Video, X } from 'lucide-react'
import { Logo } from '../common/Logo'
import { Avatar } from '../common/Avatar'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'

const NAV = [
  { to: '/app', label: 'Dashboard', icon: Home, end: true },
  { to: '/app/artikel', label: 'Artikel', icon: Newspaper },
  { to: '/app/komunitas', label: 'Komunitas', icon: Users },
  { to: '/app/konsultasi/chat', label: 'Konsultasi Chat', icon: MessageCircle },
  { to: '/app/konsultasi/video', label: 'Konsultasi Video', icon: Video },
  { to: '/app/profil', label: 'Profil', icon: UserRound },
]

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Navigasi member" className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={onNavigate}
          className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition ${isActive ? 'bg-pink/70 text-coral-700' : 'text-ink hover:bg-blush'}`}>
          <Icon className="h-5 w-5" />{label}
        </NavLink>
      ))}
    </nav>
  )
}

export function MemberLayout() {
  const { user, logout } = useAuth()
  const { toast, confirm } = useUI()
    const [open, setOpen] = useState(false)

  const doLogout = async () => {
    if (await confirm({ title: 'Keluar dari akun?', message: 'Kamu bisa masuk kembali kapan saja.', confirmLabel: 'Keluar' })) {
      logout(); toast('Kamu sudah keluar. Sampai jumpa!', 'info')
    }
  }
  if (!user) return null

  const sidebar = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-1 pt-1"><Logo to="/app" className="h-11" /></div>
      <NavList onNavigate={onNavigate} />
      <div className="mt-auto space-y-3">
        <Link to="/app/profil" onClick={onNavigate} className="flex items-center gap-3 rounded-2xl border border-line p-3 hover:bg-blush">
          <Avatar name={user.name} tone={user.avatarTone} size={40} />
          <span className="min-w-0"><span className="block truncate text-sm font-bold">{user.name}</span><span className="block text-xs text-muted">Lihat profil</span></span>
        </Link>
        <button onClick={doLogout} className="btn btn-ghost w-full justify-start"><LogOut className="h-5 w-5" />Keluar</button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-mist/60">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">Lewati ke konten utama</a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-white lg:block">{sidebar()}</aside>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
        <Logo to="/app" className="h-9" />
        <button className="rounded-full p-2 hover:bg-blush" aria-label="Buka menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="animate-fade-up absolute inset-y-0 left-0 w-72 max-w-[85%] bg-white shadow-pop">
            <button className="absolute right-3 top-3 rounded-full p-2 hover:bg-blush" aria-label="Tutup menu" onClick={() => setOpen(false)}><X /></button>
            {sidebar(() => setOpen(false))}
          </div>
        </div>
      )}
      <main id="main" className="lg:pl-64"><div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8"><Outlet /></div></main>
    </div>
  )
}
