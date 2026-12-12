import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Flame, HeartHandshake, MessageCircle, MessagesSquare, ShieldCheck, Sprout, Users, Video, Sparkles } from 'lucide-react'
import { articleService } from '../../services/articleService'
import { forumService } from '../../services/forumService'
import { ArticleCard } from '../../components/articles/ArticleCard'
import { ThreadCard } from '../../components/community/ThreadCard'
import { useAuth } from '../../contexts/AuthContext'
import { useData } from '../../hooks/useData'

function HeroVisual() {
  const stats = forumService.stats()
  return (
    <div className="relative mx-auto h-[360px] w-full max-w-md sm:h-[420px]" aria-hidden>
      <div className="absolute inset-0 rounded-[48px] bg-gradient-to-br from-pink via-blush to-sky" />
      <div className="absolute -left-4 top-10 h-24 w-24 rounded-full bg-white/70" />
      <div className="absolute -right-3 bottom-16 h-32 w-32 rounded-full bg-coral/15" />
      {[{ l: '14%', t: '22%', bg: 'bg-pink', s: 'h-36 w-28 rounded-t-full' }, { l: '38%', t: '12%', bg: 'bg-sky', s: 'h-44 w-32 rounded-t-full' }, { l: '64%', t: '26%', bg: 'bg-white', s: 'h-36 w-28 rounded-t-full' }].map((a, i) => (
        <div key={i} className={`absolute flex items-end justify-center overflow-hidden shadow-card ring-4 ring-white ${a.bg} ${a.s}`} style={{ left: a.l, top: a.t }}>
          <svg viewBox="0 0 60 60" className="h-24 w-24 translate-y-3 text-coral/80"><circle cx="30" cy="20" r="11" fill="currentColor" /><path d="M6 60c2-18 14-26 24-26s22 8 24 26z" fill="currentColor" /></svg>
        </div>
      ))}
      <div className="absolute bottom-6 left-4 right-4 rounded-2xl bg-white p-4 shadow-pop">
        <p className="flex items-center gap-2 text-sm font-bold"><MessagesSquare className="h-4 w-4 text-coral" />"Kamu tidak sendirian di sini."</p>
        <p className="mt-1 text-xs text-muted">{stats.threads} diskusi · {stats.answers} jawaban saling menguatkan</p>
      </div>
    </div>
  )
}

const PILLARS = [
  { icon: ShieldCheck, title: 'Ruang Aman untuk Bercerita', text: 'Bercerita tanpa takut dihakimi, dengan pedoman dan moderasi yang menjaga rasa aman.', tone: 'bg-pink text-coral-700' },
  { icon: HeartHandshake, title: 'Saling Menguatkan', text: 'Dukungan hangat dari sesama perempuan yang memahami perjalananmu.', tone: 'bg-sky text-sky-900' },
  { icon: MessagesSquare, title: 'Belajar dari Pengalaman', text: 'Pertanyaan dan jawaban nyata tentang kesehatan, keluarga, karier, dan keuangan.', tone: 'bg-pink text-coral-700' },
  { icon: Sprout, title: 'Bertumbuh Bersama', text: 'Temukan inspirasi, kebiasaan baik, dan teman seperjalanan untuk berkembang.', tone: 'bg-sky text-sky-900' },
]

export default function LandingPage() {
  useData()
  const { requireAuth } = useAuth()
  const nav = useNavigate()
  const articles = articleService.featured(6)
  const hot = forumService.hotThreads(6)
  const consult = (to: string) => requireAuth(() => nav(to), 'Masuk atau daftar untuk memulai konsultasi.')

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blush to-white">
        <div className="container-page grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
          <div>
            <span className="chip bg-pink text-coral-700"><Sparkles className="h-3.5 w-3.5" />Komunitas Perempuan Tangguh</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">Setiap Perempuan Punya Cerita. <span className="text-coral">Setiap Cerita Punya Kekuatan.</span></h1>
            <p className="mt-5 max-w-lg text-lg text-muted">Temukan ruang aman untuk berbagi cerita, mendapatkan informasi terpercaya, dan tumbuh bersama komunitas perempuan yang saling menguatkan.</p>
            <p className="mt-3 text-sm font-semibold text-coral-700">Ruang Aman untuk Bertumbuh, Berbagi, dan Saling Menguatkan.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/daftar" className="btn btn-primary px-7 py-3 text-base">Bergabung Sekarang</Link>
              <Link to="/komunitas" className="btn btn-secondary px-7 py-3 text-base">Jelajahi Komunitas</Link>
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* Artikel */}
      <section className="container-page py-16" aria-labelledby="art-h">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-xl"><h2 id="art-h" className="text-3xl font-extrabold">Informasi untuk Perempuan</h2>
            <p className="mt-2 text-muted">Temukan informasi, wawasan, dan inspirasi untuk menemani setiap perjalanan hidupmu.</p></div>
          <Link to="/artikel" className="inline-flex items-center gap-1 font-semibold text-coral-700 hover:underline">Lihat semua artikel <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{articles.map((a, i) => <ArticleCard key={a.id} article={a} base="" index={i} />)}</div>
      </section>

      {/* Hot Threads */}
      <section className="bg-blush py-16" aria-labelledby="hot-h">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="max-w-xl"><h2 id="hot-h" className="flex items-center gap-2 text-3xl font-extrabold"><Flame className="h-8 w-8 text-coral" />Hot Threads</h2>
              <p className="mt-2 text-muted">Cerita dan diskusi yang sedang ramai dibicarakan oleh komunitas.</p></div>
            <Link to="/komunitas" className="inline-flex items-center gap-1 font-semibold text-coral-700 hover:underline">Jelajahi semua diskusi <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">{hot.map((t, i) => <ThreadCard key={t.id} thread={t} base="" rank={i + 1} />)}</div>
          <p className="mt-6 text-center text-sm text-muted">Ingin ikut menjawab atau bercerita? <Link to="/daftar" className="font-bold text-coral-700 hover:underline">Daftar gratis</Link> atau <Link to="/login" className="font-bold text-coral-700 hover:underline">masuk</Link>.</p>
        </div>
      </section>

      {/* Komunitas */}
      <section className="container-page py-16" aria-labelledby="why-h">
        <div className="mx-auto max-w-2xl text-center"><h2 id="why-h" className="text-3xl font-extrabold">Mengapa Bergabung dengan Menjadi Tangguh?</h2>
          <p className="mt-2 text-muted">Karena tidak ada yang harus melewati semuanya sendirian.</p></div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, text, tone }) => (
            <div key={title} className="card p-6"><span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-6 w-6" /></span>
              <h3 className="mt-4 font-bold">{title}</h3><p className="mt-1.5 text-sm text-muted">{text}</p></div>
          ))}
        </div>
        <div className="mt-8 text-center"><Link to="/daftar" className="btn btn-primary px-7 py-3"><Users className="h-5 w-5" />Gabung Komunitas</Link></div>
      </section>

      {/* Konsultasi */}
      <section className="bg-mist py-16" aria-labelledby="kons-h">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center"><h2 id="kons-h" className="text-3xl font-extrabold">Butuh Teman Bicara?</h2>
            <p className="mt-2 text-muted">Pilih cara konsultasi yang paling nyaman untukmu. Layanan pada prototipe ini adalah simulasi demonstrasi.</p></div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[{ icon: MessageCircle, t: 'Konsultasi via Chat', d: 'Bercerita secara tertulis kapan saja dengan asisten simulasi yang empatik. Cocok untuk mulai mengurai perasaan dengan tenang.', to: '/app/konsultasi/chat' },
              { icon: Video, t: 'Konsultasi via Video', d: 'Rasakan pengalaman sesi tatap muka secara virtual dengan antarmuka panggilan video (simulasi UI, tanpa koneksi nyata).', to: '/app/konsultasi/video' }].map(({ icon: Icon, t, d, to }) => (
              <div key={t} className="card flex flex-col p-7"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky text-sky-900"><Icon className="h-6 w-6" /></span>
                <h3 className="mt-4 text-xl font-bold">{t}</h3><p className="mt-2 flex-1 text-muted">{d}</p>
                <button onClick={() => consult(to)} className="btn btn-primary mt-6 self-start">Mulai Konsultasi</button></div>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-center text-xs text-muted">Layanan ini bukan layanan medis darurat. Dalam keadaan darurat hubungi 112 atau layanan kesehatan terdekat.</p>
        </div>
      </section>
    </>
  )
}
