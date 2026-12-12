import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Bookmark, LogOut, MessageCircle, RotateCcw, Video } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'
import { useData } from '../../hooks/useData'
import { profileService } from '../../services/profileService'
import { forumService, FORUM_CATEGORIES } from '../../services/forumService'
import { consultationService } from '../../services/consultationService'
import { resetDemoData } from '../../services/seedService'
import { Avatar, AVATAR_TONE_COUNT } from '../../components/common/Avatar'
import { EmptyState } from '../../components/common/States'
import { DataTransferCard } from '../../components/common/DataTransferCard'
import { formatDate, formatDuration } from '../../utils/format'

const schema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(60, 'Nama maksimal 60 karakter'),
  bio: z.string().trim().max(200, 'Deskripsi maksimal 200 karakter'),
})
type Form = z.infer<typeof schema>

export default function ProfilePage() {
  useData()
  const { user, logout } = useAuth()
  const { toast, confirm } = useUI()
  const [tone, setTone] = useState(user?.avatarTone ?? 0)
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { name: user?.name ?? '', bio: user?.bio ?? '' } })
  if (!user) return null

  const followed = forumService.listFollowed(user.id)
  const bookmarks = forumService.listBookmarkedThreads(user.id)
  const sessions = consultationService.listSessions(user.id)
  const chats = consultationService.listConversations(user.id)

  const save = (d: Form) => { profileService.update(user.id, { name: d.name, bio: d.bio, avatarTone: tone }); toast('Profil berhasil diperbarui') }
  const doLogout = async () => { if (await confirm({ title: 'Keluar dari akun?', message: 'Kamu bisa masuk kembali kapan saja.', confirmLabel: 'Keluar' })) { logout() } }
  const doReset = async () => {
    if (await confirm({ title: 'Atur ulang data demo?', message: 'Semua akun, diskusi, jawaban, dan riwayat yang kamu buat akan dihapus, lalu data contoh dipulihkan. Kamu akan keluar dari akun.', confirmLabel: 'Atur ulang', danger: true })) {
      logout('/login'); resetDemoData(); toast('Data demo dipulihkan. Silakan masuk kembali.', 'info')
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">Profil</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit(save)} noValidate className="card space-y-5 p-6">
          <div className="flex items-center gap-4"><Avatar name={user.name} tone={tone} size={72} /><div><p className="font-bold">Avatar</p>
            <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Warna avatar">{Array.from({ length: AVATAR_TONE_COUNT }, (_, i) => (
              <button type="button" key={i} role="radio" aria-checked={tone === i} aria-label={`Warna ${i + 1}`} onClick={() => setTone(i)} className={`rounded-full p-0.5 ${tone === i ? 'ring-2 ring-coral' : ''}`}><Avatar name={user.name} tone={i} size={28} /></button>))}</div></div></div>
          <div><label htmlFor="name" className="label">Nama lengkap</label><input id="name" className="input" {...register('name')} />{errors.name && <p className="field-error">{errors.name.message}</p>}</div>
          <div><label htmlFor="email" className="label">Email</label><input id="email" className="input bg-mist" value={user.email} readOnly aria-describedby="em-note" /><p id="em-note" className="mt-1 text-xs text-muted">Email tidak dapat diubah pada prototipe ini.</p></div>
          <div><label htmlFor="bio" className="label">Tentang saya</label><textarea id="bio" rows={3} className="input" placeholder="Ceritakan sedikit tentang dirimu (opsional)" {...register('bio')} />{errors.bio && <p className="field-error">{errors.bio.message}</p>}</div>
          <div className="flex justify-end"><button className="btn btn-primary" disabled={!isDirty && tone === user.avatarTone}>Simpan Perubahan</button></div>
        </form>
        <aside className="space-y-4">
          <div className="card p-5"><h2 className="font-bold">Topik yang diikuti</h2>
            <div className="mt-3 flex flex-wrap gap-2">{FORUM_CATEGORIES.map((c) => { const on = followed.includes(c); return (
              <button key={c} aria-pressed={on} onClick={() => { forumService.toggleFollow(c, user.id) }} className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${on ? 'border-coral bg-coral text-white' : 'border-line hover:bg-blush'}`}>{c}</button>) })}</div></div>
          <div className="card space-y-2 p-5"><h2 className="font-bold">Akun</h2>
            <button className="btn btn-secondary w-full" onClick={doLogout}><LogOut className="h-4 w-4" />Keluar</button>
            <button className="btn btn-danger w-full" onClick={doReset}><RotateCcw className="h-4 w-4" />Atur ulang data demo</button></div>
          <DataTransferCard />
        </aside>
      </div>

      <section aria-labelledby="bm-h"><h2 id="bm-h" className="mb-3 flex items-center gap-2 text-xl font-bold"><Bookmark className="h-5 w-5 text-coral" />Thread tersimpan</h2>
        {bookmarks.length === 0 ? <EmptyState title="Belum ada thread tersimpan" text="Simpan diskusi menarik dengan tombol Simpan di halaman thread." action={<Link to="/app/komunitas" className="btn btn-primary btn-sm">Jelajahi komunitas</Link>} /> : (
          <ul className="space-y-3">{bookmarks.map((t) => <li key={t.id} className="card p-4"><Link to={`/app/komunitas/${t.id}`} className="font-semibold hover:text-coral-700">{t.title}</Link><p className="mt-1 text-xs text-muted">{t.category} · {t.answers} jawaban</p></li>)}</ul>)}
      </section>

      <section aria-labelledby="ch-h"><h2 id="ch-h" className="mb-3 text-xl font-bold">Riwayat konsultasi</h2>
        {sessions.length + chats.length === 0 ? <EmptyState title="Belum ada riwayat konsultasi" action={<div className="flex gap-2"><Link to="/app/konsultasi/chat" className="btn btn-secondary btn-sm">Chat</Link><Link to="/app/konsultasi/video" className="btn btn-secondary btn-sm">Video</Link></div>} /> : (
          <ul className="space-y-3">
            {chats.map((c) => <li key={c.id} className="card flex items-center gap-3 p-4 text-sm"><MessageCircle className="h-5 w-5 text-coral" /><Link to="/app/konsultasi/chat" className="font-semibold hover:text-coral-700">{c.title}</Link><span className="ml-auto text-muted">Chat · {formatDate(c.updatedAt)}</span></li>)}
            {sessions.map((s) => <li key={s.id} className="card flex items-center gap-3 p-4 text-sm"><Video className="h-5 w-5 text-sky-700" /><span className="font-semibold">{s.expertName}</span><span className="ml-auto text-muted">Video · {formatDuration(s.durationSec)} · {formatDate(s.startedAt)}</span></li>)}
          </ul>)}
      </section>
    </div>
  )
}
