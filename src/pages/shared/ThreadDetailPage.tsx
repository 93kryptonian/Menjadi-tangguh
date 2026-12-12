import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowBigDown, ArrowBigUp, ArrowLeft, Bookmark, BookmarkCheck, Eye, Flag, Pencil, Trash2, LogIn } from 'lucide-react'
import { forumService, type AnswerView } from '../../services/forumService'
import { Avatar } from '../../components/common/Avatar'
import { categoryMeta } from '../../components/common/categoryMeta'
import { EmptyState } from '../../components/common/States'
import { HotBadge } from '../../components/community/ThreadCard'
import { ReportDialog } from '../../components/community/ReportDialog'
import { Guidelines } from '../../components/community/Guidelines'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'
import { useData } from '../../hooks/useData'
import { compactNumber, formatDate, formatTime, timeAgo } from '../../utils/format'

const schema = z.object({ body: z.string().trim().min(10, 'Jawaban minimal 10 karakter').max(2000, 'Jawaban maksimal 2000 karakter') })
type Form = z.infer<typeof schema>

function AnswerForm({ initial = '', submitLabel, onSubmit, onCancel }: { initial?: string; submitLabel: string; onSubmit: (body: string) => void; onCancel?: () => void }) {
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { body: initial } })
  return (
    <form noValidate onSubmit={handleSubmit((d) => { try { onSubmit(d.body); reset({ body: '' }) } catch (e) { setError('body', { message: (e as Error).message }) } })}>
      <label className="sr-only" htmlFor="answer-body">Tulis jawabanmu</label>
      <textarea id="answer-body" rows={4} className="input" placeholder="Bagikan pengalaman atau jawabanmu dengan empati…" {...register('body')} aria-invalid={!!errors.body} />
      {errors.body && <p className="field-error" role="alert">{errors.body.message}</p>}
      <p className="mt-1.5 text-xs text-muted">Jangan membagikan data pribadi (nomor telepon, email, alamat, NIK).</p>
      <div className="mt-3 flex justify-end gap-2">
        {onCancel && <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>Batal</button>}
        <button className="btn btn-primary btn-sm">{submitLabel}</button>
      </div>
    </form>
  )
}

export default function ThreadDetailPage({ base }: { base: '' | '/app' }) {
  useData()
  const { id = '' } = useParams()
  const { user, requireAuth } = useAuth()
  const { toast, confirm } = useUI()
  const nav = useNavigate()
  const [editing, setEditing] = useState<string | null>(null)
  const [report, setReport] = useState<{ type: 'thread' | 'answer'; id: string } | null>(null)

  useEffect(() => { if (id) forumService.registerView(id) }, [id])

  const thread = forumService.getThread(id)
  const back = <Link to={`${base}/komunitas`} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-coral-700 hover:underline"><ArrowLeft className="h-4 w-4" />Kembali ke komunitas</Link>
  if (!thread) return <div className={base === '' ? 'container-page py-10' : ''}>{back}<EmptyState title="Diskusi tidak ditemukan" text="Diskusi ini mungkin sudah dihapus." action={<Link to={`${base}/komunitas`} className="btn btn-primary btn-sm">Lihat komunitas</Link>} /></div>

  const answers: AnswerView[] = forumService.listAnswers(id, user?.id)
  const m = categoryMeta(thread.category)
  const upvoted = forumService.hasUpvoted(id, user?.id)
  const bookmarked = forumService.isBookmarked(id, user?.id)
  const wrap = (fn: () => void, msg?: string) => requireAuth(fn, msg)

  const act = (fn: () => void) => { try { fn() } catch (e) { toast((e as Error).message, 'error') } }

  return (
    <div className={base === '' ? 'container-page py-10' : ''}>
      {back}
      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <article className="card p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`chip ${m.chip}`}>{thread.category}</span>{thread.isHot && <HotBadge />}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold leading-snug sm:text-3xl">{thread.title}</h1>
            <div className="mt-4 flex items-center gap-3">
              <Avatar name={thread.authorName} tone={thread.authorTone} size={40} />
              <div className="text-sm"><p className="font-bold">{thread.authorName}</p><p className="text-muted">{formatDate(thread.createdAt)} · {timeAgo(thread.createdAt)}</p></div>
            </div>
            <p className="mt-5 whitespace-pre-line text-[16px] leading-7">{thread.body}</p>
            {thread.tags.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{thread.tags.map((t) => <span key={t} className="chip bg-mist text-sky-900">#{t}</span>)}</div>}

            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <button aria-pressed={upvoted} className={`btn btn-sm ${upvoted ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => wrap(() => { forumService.toggleThreadVote(id, user!.id) }, 'Masuk atau daftar untuk memberi upvote.')}>
                <ArrowBigUp className="h-5 w-5" />Upvote · {compactNumber(thread.upvotes)}
              </button>
              <button aria-pressed={bookmarked} className="btn btn-secondary btn-sm"
                onClick={() => wrap(() => { const on = forumService.toggleBookmark(id, user!.id); toast(on ? 'Thread disimpan ke bookmark' : 'Bookmark dihapus', 'info') }, 'Masuk atau daftar untuk menyimpan thread.')}>
                {bookmarked ? <BookmarkCheck className="h-4 w-4 text-coral" /> : <Bookmark className="h-4 w-4" />}{bookmarked ? 'Tersimpan' : 'Simpan'}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => wrap(() => setReport({ type: 'thread', id }), 'Masuk atau daftar untuk melaporkan konten.')}><Flag className="h-4 w-4" />Laporkan</button>
              {user?.id === thread.authorId && (
                <button className="btn btn-ghost btn-sm" onClick={async () => { if (await confirm({ title: 'Hapus diskusi ini?', message: 'Diskusi beserta semua jawabannya akan dihapus permanen.', confirmLabel: 'Hapus' })) { act(() => { forumService.deleteThread(id, user.id); toast('Diskusi dihapus'); nav(`${base}/komunitas`) }) } }}><Trash2 className="h-4 w-4" />Hapus</button>
              )}
              <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted"><Eye className="h-4 w-4" />{compactNumber(thread.views)} dilihat</span>
            </div>
          </article>

          <section className="mt-8" aria-labelledby="ans-h">
            <h2 id="ans-h" className="text-xl font-bold">{answers.length} Jawaban</h2>
            <div className="mt-4 space-y-4">
              {answers.length === 0 && <EmptyState title="Belum ada jawaban" text="Jadilah yang pertama berbagi pengalaman atau dukungan." />}
              {answers.map((a) => {
                const mine = user?.id === a.authorId
                return (
                  <article key={a.id} className="card flex gap-3 p-5">
                    <div className="flex flex-col items-center gap-0.5">
                      <button aria-label="Upvote jawaban" aria-pressed={a.myVote === 1} className={`rounded-full p-1 hover:bg-blush ${a.myVote === 1 ? 'text-coral' : 'text-muted'}`} onClick={() => wrap(() => forumService.voteAnswer(a.id, user!.id, 1), 'Masuk atau daftar untuk memberi suara.')}><ArrowBigUp className="h-6 w-6" /></button>
                      <span className="text-sm font-bold">{a.score}</span>
                      <button aria-label="Downvote jawaban" aria-pressed={a.myVote === -1} className={`rounded-full p-1 hover:bg-mist ${a.myVote === -1 ? 'text-sky-800' : 'text-muted'}`} onClick={() => wrap(() => forumService.voteAnswer(a.id, user!.id, -1), 'Masuk atau daftar untuk memberi suara.')}><ArrowBigDown className="h-6 w-6" /></button>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <Avatar name={a.authorName} tone={a.authorTone} size={28} /><span className="font-bold">{a.authorName}</span>
                        <span className="text-muted">· {formatDate(a.createdAt)}, {formatTime(a.createdAt)}{a.editedAt && ' (diedit)'}</span>
                      </div>
                      {editing === a.id ? (
                        <div className="mt-3"><AnswerForm initial={a.body} submitLabel="Simpan perubahan" onCancel={() => setEditing(null)} onSubmit={(b) => { forumService.editAnswer(a.id, user!.id, b); setEditing(null); toast('Jawaban diperbarui') }} /></div>
                      ) : <p className="mt-2 whitespace-pre-line leading-7">{a.body}</p>}
                      {editing !== a.id && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {mine && <button className="btn btn-ghost btn-sm" onClick={() => setEditing(a.id)}><Pencil className="h-4 w-4" />Edit</button>}
                          {mine && <button className="btn btn-ghost btn-sm" onClick={async () => { if (await confirm({ title: 'Hapus jawaban?', message: 'Jawaban ini akan dihapus permanen.', confirmLabel: 'Hapus' })) act(() => { forumService.deleteAnswer(a.id, user!.id); toast('Jawaban dihapus') }) }}><Trash2 className="h-4 w-4" />Hapus</button>}
                          {!mine && <button className="btn btn-ghost btn-sm" onClick={() => wrap(() => setReport({ type: 'answer', id: a.id }), 'Masuk atau daftar untuk melaporkan konten.')}><Flag className="h-4 w-4" />Laporkan</button>}
                        </div>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="card mt-6 p-5">
              <h3 className="mb-3 font-bold">Tulis jawabanmu</h3>
              {user ? <AnswerForm submitLabel="Kirim Jawaban" onSubmit={(b) => { forumService.addAnswer(user, id, b); toast('Jawabanmu terkirim. Terima kasih sudah berbagi!') }} /> : (
                <div className="flex flex-col items-center gap-3 rounded-xl bg-blush p-6 text-center">
                  <LogIn className="h-6 w-6 text-coral" /><p className="text-sm text-muted">Masuk atau daftar untuk ikut menjawab dan mendukung sesama anggota.</p>
                  <div className="flex gap-2"><Link to="/login" state={{ from: `/app/komunitas/${id}` }} className="btn btn-secondary btn-sm">Login</Link><Link to="/daftar" state={{ from: `/app/komunitas/${id}` }} className="btn btn-primary btn-sm">Daftar Sekarang</Link></div>
                </div>
              )}
            </div>
          </section>
        </div>
        <aside className="space-y-5"><Guidelines /></aside>
      </div>
      {report && <ReportDialog target={report} onClose={() => setReport(null)} />}
    </div>
  )
}
