import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BellPlus, BellRing, Flame, PenSquare, Search } from 'lucide-react'
import { FORUM_CATEGORIES, forumService, type ThreadSort } from '../../services/forumService'
import { ThreadCard } from '../../components/community/ThreadCard'
import { Guidelines } from '../../components/community/Guidelines'
import { CardSkeleton, EmptyState } from '../../components/common/States'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'
import { useData } from '../../hooks/useData'
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading'
import type { ForumCategory } from '../../types'

const SORTS: { id: ThreadSort; label: string }[] = [
  { id: 'terbaru', label: 'Terbaru' }, { id: 'terpopuler', label: 'Terpopuler' },
  { id: 'terbanyak-dijawab', label: 'Paling Banyak Dijawab' }, { id: 'hot', label: 'Hot Threads' },
]

export default function CommunityPage({ base }: { base: '' | '/app' }) {
  useData()
  const { user, requireAuth } = useAuth()
  const { toast } = useUI()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<ForumCategory | 'all'>('all')
  const [sort, setSort] = useState<ThreadSort>('hot')
  const [onlyFollowed, setOnlyFollowed] = useState(false)
  const loading = useSimulatedLoading(300)

  const list = forumService.queryThreads({ q, category: cat, sort, followedBy: onlyFollowed && user ? user.id : undefined })
  const hot = forumService.hotThreads(5)
  const followed = forumService.listFollowed(user?.id)
  const following = cat !== 'all' && followed.includes(cat)
  const pill = (a: boolean) => `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${a ? 'border-coral bg-coral text-white' : 'border-line bg-white hover:border-pink hover:bg-blush'}`

  const startThread = () => requireAuth(() => nav('/app/komunitas/baru'), 'Masuk atau daftar untuk membuat diskusi baru.')

  return (
    <div className={base === '' ? 'container-page py-10' : ''}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold">Komunitas</h1>
          <p className="mt-2 text-muted">Tanya, bercerita, dan saling menguatkan. Temukan diskusi yang sedang ramai dibicarakan.</p>
        </div>
        <button className="btn btn-primary" onClick={startThread}><PenSquare className="h-5 w-5" />Buat Diskusi</button>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
            <input className="input pl-11" placeholder="Cari diskusi, topik, atau tag…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari diskusi" />
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Urutkan">
            {SORTS.map((s) => <button key={s.id} role="tab" aria-selected={sort === s.id} className={pill(sort === s.id)} onClick={() => setSort(s.id)}>{s.id === 'hot' && <Flame className="mr-1 inline h-4 w-4" />}{s.label}</button>)}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="cat">Kategori</label>
            <select id="cat" className="input max-w-xs" value={cat} onChange={(e) => setCat(e.target.value as ForumCategory | 'all')}>
              <option value="all">Semua kategori</option>
              {FORUM_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            {cat !== 'all' && (
              <button className={`btn btn-sm ${following ? 'btn-soft' : 'btn-secondary'}`} onClick={() => requireAuth(() => { const on = forumService.toggleFollow(cat, user!.id); toast(on ? `Kamu mengikuti topik ${cat}` : `Berhenti mengikuti ${cat}`, 'info') }, 'Masuk atau daftar untuk mengikuti topik.')}>
                {following ? <BellRing className="h-4 w-4" /> : <BellPlus className="h-4 w-4" />}{following ? 'Mengikuti topik' : 'Ikuti topik'}
              </button>
            )}
            {user && <label className="inline-flex w-full cursor-pointer sm:ml-auto sm:w-auto items-center gap-2 text-sm font-semibold"><input type="checkbox" className="accent-coral" checked={onlyFollowed} onChange={(e) => setOnlyFollowed(e.target.checked)} />Hanya topik yang kuikuti</label>}
          </div>

          <div className="mt-6 space-y-4">
            {loading ? <CardSkeleton count={4} /> : list.length === 0 ? (
              <EmptyState title="Belum ada diskusi yang cocok" text={onlyFollowed ? 'Ikuti beberapa topik atau matikan filter topik.' : 'Coba kata kunci lain, atau jadilah yang pertama memulai diskusi.'} action={<button className="btn btn-primary btn-sm" onClick={startThread}>Buat Diskusi</button>} />
            ) : list.map((t) => <ThreadCard key={t.id} thread={t} base={base} />)}
          </div>
        </div>

        <aside className="space-y-5">
          <section className="card p-5" aria-labelledby="hot-h">
            <h2 id="hot-h" className="flex items-center gap-2 font-bold"><Flame className="h-5 w-5 text-coral" />Hot Threads</h2>
            <ol className="mt-3 space-y-3">
              {hot.map((t, i) => (
                <li key={t.id} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink text-xs font-extrabold text-coral-700">{i + 1}</span>
                  <Link to={`${base}/komunitas/${t.id}`} className="text-sm font-semibold leading-snug hover:text-coral-700">{t.title}</Link>
                </li>
              ))}
            </ol>
          </section>
          <Guidelines compact />
        </aside>
      </div>
    </div>
  )
}
