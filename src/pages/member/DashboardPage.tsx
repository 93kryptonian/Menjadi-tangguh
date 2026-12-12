import { Link } from 'react-router-dom'
import { ArrowRight, Flame, MessageCircle, MessageSquareQuote, PenSquare, Sparkles, Video } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useData } from '../../hooks/useData'
import { articleService } from '../../services/articleService'
import { forumService } from '../../services/forumService'
import { ArticleCard } from '../../components/articles/ArticleCard'
import { ThreadCard } from '../../components/community/ThreadCard'
import { Avatar } from '../../components/common/Avatar'
import { FeedbackCard } from '../../components/common/FeedbackCard'
import { timeAgo } from '../../utils/format'

const QUOTES = [
  'Kamu tidak harus kuat setiap saat. Cukup jujur pada perasaanmu hari ini.',
  'Langkah kecil yang konsisten tetaplah kemajuan.',
  'Meminta bantuan adalah tanda keberanian, bukan kelemahan.',
  'Ceritamu penting, dan ada orang yang akan merasa terbantu karenanya.',
  'Istirahat bukan kemunduran; itu bagian dari perjalanan.',
]

export default function DashboardPage() {
  useData()
  const { user } = useAuth()
  if (!user) return null
  const first = user.name.split(' ')[0]
  const day = Math.floor(Date.now() / 86_400_000)
  const quote = QUOTES[day % QUOTES.length]
  const hour = new Date().getHours()
  const greet = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam'
  const followed = forumService.listFollowed(user.id)
  const myThreads = forumService.listThreads().filter((t) => t.authorId === user.id).length
  const recs = forumService.recommended(user.id, 3)
  const hot = forumService.hotThreads(3)
  const activity = forumService.recentAnswers(5)

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-pink via-blush to-sky p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar name={user.name} tone={user.avatarTone} size={64} />
          <div className="min-w-[12rem] flex-1">
            <h1 className="text-2xl font-extrabold sm:text-3xl">{greet}, {first}!</h1>
            <p className="mt-1 flex items-start gap-2 text-ink/80"><Sparkles className="mt-1 h-4 w-4 shrink-0 text-coral" />{quote}</p>
          </div>
          <div className="flex gap-2"><Link to="/app/komunitas/baru" className="btn btn-primary"><PenSquare className="h-5 w-5" />Mulai Diskusi</Link></div>
        </div>
        <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
          {[['Topik diikuti', followed.length], ['Diskusi kamu', myThreads], ['Tersimpan', forumService.listBookmarkedThreads(user.id).length]].map(([l, v]) => (
            <div key={l} className="rounded-2xl bg-white/80 p-3"><dd className="text-2xl font-extrabold text-coral-700">{v}</dd><dt className="text-xs text-muted">{l}</dt></div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="rec-h">
        <div className="mb-4 flex items-end justify-between"><h2 id="rec-h" className="text-xl font-bold">Diskusi untukmu</h2><Link to="/app/komunitas" className="inline-flex items-center gap-1 text-sm font-semibold text-coral-700 hover:underline">Lihat semua <ArrowRight className="h-4 w-4" /></Link></div>
        <p className="mb-3 text-sm text-muted">{followed.length ? 'Berdasarkan topik yang kamu ikuti.' : 'Ikuti topik di halaman Komunitas untuk rekomendasi yang lebih personal.'}</p>
        <div className="space-y-4">{recs.map((t) => <ThreadCard key={t.id} thread={t} base="/app" />)}</div>
      </section>

      <section aria-labelledby="hot-h">
        <h2 id="hot-h" className="mb-4 flex items-center gap-2 text-xl font-bold"><Flame className="h-5 w-5 text-coral" />Hot Threads</h2>
        <div className="space-y-4">{hot.map((t, i) => <ThreadCard key={t.id} thread={t} base="/app" rank={i + 1} />)}</div>
      </section>

      <section aria-labelledby="art-h">
        <div className="mb-4 flex items-end justify-between"><h2 id="art-h" className="text-xl font-bold">Artikel pilihan</h2><Link to="/app/artikel" className="inline-flex items-center gap-1 text-sm font-semibold text-coral-700 hover:underline">Semua artikel <ArrowRight className="h-4 w-4" /></Link></div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{articleService.featured(3).map((a, i) => <ArticleCard key={a.id} article={a} base="/app" index={i} />)}</div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card p-5" aria-labelledby="cons-h">
          <h2 id="cons-h" className="font-bold">Butuh teman bicara?</h2>
          <p className="mt-1 text-sm text-muted">Layanan simulasi untuk mencoba pengalaman konsultasi.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link to="/app/konsultasi/chat" className="flex items-center gap-3 rounded-xl border border-line p-3 hover:border-pink hover:bg-blush"><MessageCircle className="h-6 w-6 text-coral" /><span className="text-sm font-semibold">Konsultasi Chat</span></Link>
            <Link to="/app/konsultasi/video" className="flex items-center gap-3 rounded-xl border border-line p-3 hover:border-sky hover:bg-mist"><Video className="h-6 w-6 text-sky-700" /><span className="text-sm font-semibold">Konsultasi Video</span></Link>
          </div>
        </section>
        <section className="card p-5" aria-labelledby="act-h">
          <h2 id="act-h" className="flex items-center gap-2 font-bold"><MessageSquareQuote className="h-5 w-5 text-coral" />Aktivitas komunitas</h2>
          <ul className="mt-3 space-y-3">
            {activity.map((a) => (
              <li key={a.id} className="flex gap-3 text-sm">
                <Avatar name={a.authorName} tone={a.authorTone} size={28} />
                <span className="min-w-0"><span className="font-semibold">{a.authorName}</span> menjawab <Link to={`/app/komunitas/${a.threadId}`} className="font-semibold text-coral-700 hover:underline">{a.threadTitle}</Link><span className="block text-xs text-muted">{timeAgo(a.createdAt)}</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <FeedbackCard />
    </div>
  )
}
