import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { FORUM_CATEGORIES, forumService } from '../../services/forumService'
import { Guidelines } from '../../components/community/Guidelines'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'
import type { ForumCategory } from '../../types'

const schema = z.object({
  title: z.string().trim().min(10, 'Judul minimal 10 karakter').max(150, 'Judul maksimal 150 karakter'),
  body: z.string().trim().min(20, 'Deskripsi minimal 20 karakter').max(3000, 'Deskripsi maksimal 3000 karakter'),
  category: z.string().min(1, 'Pilih kategori'),
  tags: z.string().optional(),
})
type Form = z.infer<typeof schema>

export default function NewThreadPage() {
  const { user } = useAuth()
  const { toast } = useUI()
  const nav = useNavigate()
  const { register, handleSubmit, setError, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { category: '' } })
  if (!user) return null

  const onSubmit = (d: Form) => {
    const tags = (d.tags ?? '').split(',').map((t) => t.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-')).filter(Boolean)
    if (tags.length > 5) return setError('tags', { message: 'Maksimal 5 tag' })
    try {
      const t = forumService.createThread(user, { title: d.title, body: d.body, category: d.category as ForumCategory, tags })
      toast('Diskusi berhasil dibuat!'); nav(`/app/komunitas/${t.id}`)
    } catch (e) { setError('body', { message: (e as Error).message }) }
  }
  return (
    <div>
      <Link to="/app/komunitas" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-coral-700 hover:underline"><ArrowLeft className="h-4 w-4" />Kembali ke komunitas</Link>
      <h1 className="text-3xl font-extrabold">Mulai Diskusi Baru</h1>
      <p className="mt-2 text-muted">Ajukan pertanyaan atau bagikan ceritamu. Komunitas siap mendengarkan.</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_280px]">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-5 p-6">
          <div><label htmlFor="title" className="label">Judul</label>
            <input id="title" className="input" placeholder="Tulis pertanyaan atau topik dengan jelas" {...register('title')} aria-invalid={!!errors.title} />
            {errors.title && <p className="field-error">{errors.title.message}</p>}</div>
          <div><label htmlFor="category" className="label">Kategori</label>
            <select id="category" className="input" {...register('category')}><option value="">Pilih kategori…</option>{FORUM_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            {errors.category && <p className="field-error">{errors.category.message}</p>}</div>
          <div><label htmlFor="body" className="label">Deskripsi</label>
            <textarea id="body" rows={7} className="input" placeholder="Ceritakan konteksnya. Hindari menyebut data pribadi." {...register('body')} aria-invalid={!!errors.body} />
            {errors.body && <p className="field-error" role="alert">{errors.body.message}</p>}</div>
          <div><label htmlFor="tags" className="label">Tag <span className="font-normal text-muted">(opsional, pisahkan dengan koma)</span></label>
            <input id="tags" className="input" placeholder="mis. burnout, self-care" {...register('tags')} />
            {errors.tags && <p className="field-error">{errors.tags.message}</p>}</div>
          <div className="flex justify-end gap-2"><Link to="/app/komunitas" className="btn btn-secondary">Batal</Link><button className="btn btn-primary">Publikasikan</button></div>
        </form>
        <aside><Guidelines /></aside>
      </div>
    </div>
  )
}
