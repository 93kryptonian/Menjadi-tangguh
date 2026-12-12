import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Info } from 'lucide-react'
import { AuthShell, PasswordInput, SsoButtons } from './AuthShell'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'
import { DEMO_ACCOUNT } from '../../services/seedService'

const schema = z.object({
  email: z.string().min(1, 'Email wajib diisi').email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
})
type Form = z.infer<typeof schema>

export function redirectTarget(state: unknown): string {
  const from = (state as { from?: string } | null)?.from
  return from && from.startsWith('/app') ? from : '/app'
}

export default function LoginPage() {
  const { user, login } = useAuth()
  const { toast } = useUI()
  const nav = useNavigate()
  const loc = useLocation()
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema) })

  if (user) return <Navigate to="/app" replace />
  const notice = (loc.state as { protectedNotice?: boolean } | null)?.protectedNotice

  const onSubmit = (d: Form) => {
    try { const u = login(d.email, d.password); toast(`Selamat datang kembali, ${u.name.split(' ')[0]}!`); nav(redirectTarget(loc.state), { replace: true }) }
    catch (e) { setError((e as Error).message) }
  }

  return (
    <AuthShell title="Selamat datang kembali" subtitle="Masuk untuk melanjutkan perjalananmu bersama komunitas."
      footer={<>Belum punya akun? <Link to="/daftar" state={loc.state} className="font-bold text-coral-700 hover:underline">Daftar sekarang</Link></>}>
      {notice && <div role="status" className="mb-4 rounded-xl border border-pink bg-blush p-3 text-sm">Halaman itu khusus anggota. Silakan masuk terlebih dulu.</div>}
      <SsoButtons />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {error && <div role="alert" className="rounded-xl border border-coral/40 bg-blush p-3 text-sm text-coral-700">{error}</div>}
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" placeholder="nama@email.com" {...register('email')} aria-invalid={!!errors.email} />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <PasswordInput id="password" autoComplete="current-password" placeholder="Masukkan password" {...register('password')} aria-invalid={!!errors.password} />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
        <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Memproses…' : 'Masuk'}</button>
      </form>
      <div className="mt-6 rounded-xl border border-sky bg-mist p-3 text-sm text-sky-900">
        <p className="flex items-center gap-2 font-semibold"><Info className="h-4 w-4" />Akun demo</p>
        <p className="mt-1">Email: <code className="font-semibold">{DEMO_ACCOUNT.email}</code><br />Password: <code className="font-semibold">{DEMO_ACCOUNT.password}</code></p>
        <button type="button" className="mt-2 text-sm font-bold underline" onClick={() => { setValue('email', DEMO_ACCOUNT.email); setValue('password', DEMO_ACCOUNT.password) }}>Isi otomatis</button>
        <p className="mt-2 text-xs">Login ini disimpan di LocalStorage browser dan tidak aman untuk produksi.</p>
      </div>
    </AuthShell>
  )
}
