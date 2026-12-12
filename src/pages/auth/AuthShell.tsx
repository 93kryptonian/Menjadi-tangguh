import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Info } from 'lucide-react'
import { Logo } from '../../components/common/Logo'

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-4 py-8 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <Logo className="h-12" />
          <h1 className="mt-10 text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-muted">{footer}</p>
          <p className="mt-6 text-center text-xs text-muted"><Link to="/" className="hover:text-coral-700">← Kembali ke beranda</Link></p>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-pink via-blush to-sky lg:flex lg:items-center lg:justify-center" aria-hidden>
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-white/50" />
        <div className="absolute -right-16 bottom-10 h-80 w-80 rounded-full bg-coral/10" />
        <figure className="relative max-w-sm px-8 text-center">
          <p className="text-3xl font-extrabold leading-snug text-ink">“Setiap perempuan punya cerita. Setiap cerita punya kekuatan.”</p>
          <figcaption className="mt-4 text-sm font-semibold text-coral-700">Ruang Aman untuk Bertumbuh, Berbagi, dan Saling Menguatkan.</figcaption>
        </figure>
      </div>
    </div>
  )
}

export function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input {...props} type={show ? 'text' : 'password'} className="input pr-11" />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  )
}

export function SsoButtons() {
  const [notice, setNotice] = useState<string | null>(null)
  const btn = 'btn btn-secondary w-full'
  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className={btn} onClick={() => setNotice('Google')}><span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky text-xs font-extrabold text-sky-900">G</span>Continue with Google</button>
        <button type="button" className={btn} onClick={() => setNotice('Apple')}><span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-xs font-extrabold text-white">A</span>Continue with Apple</button>
      </div>
      {notice && (
        <div role="alert" className="mt-3 flex gap-2 rounded-xl border border-sky bg-mist p-3 text-sm text-sky-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span><strong>Mode demo:</strong> tombol {notice} hanya tampilan. Login SSO sungguhan butuh kredensial penyedia dan backend, dan belum tersedia di prototipe ini. Silakan gunakan email &amp; password.</span>
        </div>
      )}
      <div className="my-6 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-line" />atau dengan email<span className="h-px flex-1 bg-line" /></div>
    </div>
  )
}
