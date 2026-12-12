import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { articleService, ARTICLE_CATEGORIES } from '../../services/articleService'
import { ArticleCard } from '../../components/articles/ArticleCard'
import { CardSkeleton, Disclaimer, EmptyState } from '../../components/common/States'
import { useSimulatedLoading } from '../../hooks/useSimulatedLoading'
import type { ArticleCategory } from '../../types'

export default function ArticlesPage({ base }: { base: '' | '/app' }) {
  const [cat, setCat] = useState<ArticleCategory | 'all'>('all')
  const [q, setQ] = useState('')
  const loading = useSimulatedLoading(300)
  const list = useMemo(() => articleService.list({ category: cat, q }), [cat, q])
  const chip = (active: boolean) => `rounded-full border px-4 py-1.5 text-sm font-semibold transition ${active ? 'border-coral bg-coral text-white' : 'border-line bg-white hover:border-pink hover:bg-blush'}`

  return (
    <div className={base === '' ? 'container-page py-10' : ''}>
      <header className="max-w-2xl">
        <h1 className="text-3xl font-extrabold">Informasi untuk Perempuan</h1>
        <p className="mt-2 text-muted">Temukan informasi, wawasan, dan inspirasi untuk menemani setiap perjalanan hidupmu.</p>
      </header>
      <div className="mt-6 space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
          <input className="input pl-11" placeholder="Cari artikel…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari artikel" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
          <button className={chip(cat === 'all')} onClick={() => setCat('all')}>Semua</button>
          {ARTICLE_CATEGORIES.map((c) => <button key={c} className={chip(cat === c)} onClick={() => setCat(c)} aria-pressed={cat === c}>{c}</button>)}
        </div>
      </div>
      <div className="mt-8">
        {loading ? <CardSkeleton count={3} /> : list.length === 0 ? (
          <EmptyState title="Artikel tidak ditemukan" text="Coba kata kunci lain atau pilih kategori yang berbeda." action={<button className="btn btn-secondary btn-sm" onClick={() => { setQ(''); setCat('all') }}>Reset filter</button>} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((a, i) => <ArticleCard key={a.id} article={a} base={base} index={i} />)}</div>
        )}
      </div>
      <div className="mt-10"><Disclaimer>Seluruh artikel bersifat edukasi umum dan <strong>bukan pengganti</strong> nasihat, diagnosis, atau pengobatan dari tenaga medis maupun psikolog profesional. Konten contoh pada prototipe ini dibuat untuk demonstrasi.</Disclaimer></div>
    </div>
  )
}
