import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AuthShell, PasswordInput, SsoButtons } from './AuthShell'
import { redirectTarget } from './LoginPage'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'

const schema = z.object({
  name: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(60, 'Nama maksimal 60 karakter'),
  email: z.string().min(1, 'Email wajib diisi').email('Format email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter').regex(/[A-Za-z]/, 'Password harus mengandung huruf').regex(/\d/, 'Password harus mengandung angka'),
  confirm: z.string().min(1, 'Konfirmasi password wajib diisi'),
}).refine((d) => d.password === d.confirm, { path: ['confirm'], message: 'Konfirmasi password tidak sama' })
type Form = z.infer<typeof schema>

export default function RegisterPage() {
  const { user, register: signUp } = useAuth()
  const { toast } = useUI()
  const nav = useNavigate()
  const loc = useLocation()
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema) })

  if (user) return <Navigate to="/app" replace />

  const onSubmit = (d: Form) => {
    try { const u = signUp({ name: d.name, email: d.email, password: d.password }); toast(`Selamat bergabung, ${u.name.split(' ')[0]}!`); nav(redirectTarget(loc.state), { replace: true }) }
    catch (e) { setError((e as Error).message) }
  }
  return (
    <AuthShell title="Bergabung bersama kami" subtitle="Buat akun demo untuk mulai berbagi dan belajar bersama komunitas."
      footer={<>Sudah punya akun? <Link to="/login" state={loc.state} className="font-bold text-coral-700 hover:underline">Masuk</Link></>}>
      <SsoButtons />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {error && <div role="alert" className="rounded-xl border border-coral/40 bg-blush p-3 text-sm text-coral-700">{error}</div>}
        <div>
          <label htmlFor="name" className="label">Nama lengkap</label>
          <input id="name" autoComplete="name" className="input" placeholder="Nama lengkap" {...register('name')} aria-invalid={!!errors.name} />
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" placeholder="nama@email.com" {...register('email')} aria-invalid={!!errors.email} />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <PasswordInput id="password" autoComplete="new-password" placeholder="Minimal 8 karakter, huruf & angka" {...register('password')} aria-invalid={!!errors.password} />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>
        <div>
          <label htmlFor="confirm" className="label">Konfirmasi password</label>
          <PasswordInput id="confirm" autoComplete="new-password" placeholder="Ulangi password" {...register('confirm')} aria-invalid={!!errors.confirm} />
          {errors.confirm && <p className="field-error">{errors.confirm.message}</p>}
        </div>
        <button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Memproses…' : 'Daftar'}</button>
        <p className="text-xs text-muted">Ini prototipe demo: data akun hanya tersimpan di browser ini (LocalStorage) dan tidak dikirim ke server. Dengan mendaftar kamu menyetujui <Link to="/pedoman" className="underline">pedoman komunitas</Link> dan <Link to="/privasi" className="underline">kebijakan privasi</Link>.</p>
      </form>
    </AuthShell>
  )
}
