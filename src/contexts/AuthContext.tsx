import { createContext, useCallback, useContext, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LogIn, X } from 'lucide-react'
import type { PublicUser } from '../types'
import { authService } from '../services/authService'
import { useData } from '../hooks/useData'

interface AuthContextValue {
  user: PublicUser | null
  login: (email: string, password: string) => PublicUser
  register: (input: { name: string; email: string; password: string }) => PublicUser
  /** Keluar dari akun; ProtectedRoute lalu mengarahkan ke `to` (default beranda). */
  logout: (to?: string) => void
  /** Tujuan redirect setelah logout yang disengaja (dipakai ProtectedRoute). */
  exitPath: MutableRefObject<string | null>
  /** Jalankan aksi jika sudah login; jika belum, tampilkan ajakan masuk/daftar. */
  requireAuth: (action: () => void, reason?: string) => void
}
const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const v = useData()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const user = useMemo(() => authService.getCurrentUser(), [v])
  const [prompt, setPrompt] = useState<string | null>(null)
  const location = useLocation()
  const exitPath = useRef<string | null>(null)

  const requireAuth = useCallback((action: () => void, reason = 'Masuk atau daftar untuk ikut berpartisipasi di komunitas.') => {
    if (authService.getCurrentUser()) action()
    else setPrompt(reason)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user, requireAuth, exitPath,
    login: (e, p) => { exitPath.current = null; return authService.login(e, p) },
    register: (i) => { exitPath.current = null; return authService.register(i) },
    logout: (to = '/') => { exitPath.current = to; authService.logout() },
  }), [user, requireAuth])

  return (
    <AuthContext.Provider value={value}>
      {children}
      {prompt && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/40 p-4" role="dialog" aria-modal="true" aria-labelledby="auth-prompt-title" onKeyDown={(e) => e.key === 'Escape' && setPrompt(null)}>
          <div className="animate-fade-up relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-pop">
            <button aria-label="Tutup" className="absolute right-3 top-3 rounded-full p-1 text-muted hover:bg-blush" onClick={() => setPrompt(null)}><X className="h-5 w-5" /></button>
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-pink"><LogIn className="h-6 w-6 text-coral-700" /></div>
            <h2 id="auth-prompt-title" className="text-lg font-bold">Bergabung dulu, yuk</h2>
            <p className="mt-1.5 text-sm text-muted">{prompt}</p>
            <div className="mt-5 flex flex-col gap-2">
              <Link to="/daftar" state={{ from: location.pathname }} className="btn btn-primary" onClick={() => setPrompt(null)}>Daftar Sekarang</Link>
              <Link to="/login" state={{ from: location.pathname }} className="btn btn-secondary" onClick={() => setPrompt(null)}>Saya sudah punya akun</Link>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const c = useContext(AuthContext)
  if (!c) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return c
}
