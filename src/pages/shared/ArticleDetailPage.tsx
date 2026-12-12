import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Clock } from 'lucide-react'
import { articleService } from '../../services/articleService'
import { ArticleCard } from '../../components/articles/ArticleCard'
import { CoverArt } from '../../components/common/CoverArt'
import { Avatar } from '../../components/common/Avatar'
import { categoryMeta } from '../../components/common/categoryMeta'
import { Disclaimer, EmptyState } from '../../components/common/States'
import { formatDate } from '../../utils/format'

export default function ArticleDetailPage({ base }: { base: '' | '/app' }) {
  const { slug = '' } = useParams()
  const article = articleService.bySlug(slug)
  const back = (
    <Link to={`${base}/artikel`} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-coral-700 hover:underline"><ArrowLeft className="h-4 w-4" />Kembali ke artikel</Link>
  )
  if (!article) return (
    <div className={base === '' ? 'container-page py-10' : ''}>{back}
      <EmptyState title="Artikel tidak ditemukan" text="Artikel yang kamu cari mungkin sudah dipindahkan." action={<Link to={`${base}/artikel`} className="btn btn-primary btn-sm">Lihat semua artikel</Link>} /></div>
  )
  const m = categoryMeta(article.category)
  const related = articleService.related(article)
  return (
    <div className={base === '' ? 'container-page py-10' : ''}>
      {back}
      <article className="mx-auto max-w-3xl">
        <span className={`chip ${m.chip}`}>{article.category}</span>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{article.title}</h1>
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-muted">
          <Avatar name={article.author.name} tone={1} size={36} />
          <span><span className="block font-bold text-ink">{article.author.name}</span><span className="text-xs">{article.author.role}</span></span>
          <span className="hidden h-4 w-px bg-line sm:block" />
          <span>{formatDate(article.publishedAt)}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" />{article.readMinutes} menit baca</span>
        </div>
        <CoverArt category={article.category} className="mt-6 h-56 w-full rounded-3xl sm:h-72" />
        <div className="mt-8 space-y-4 text-[17px] leading-8 text-ink/90">
          {article.body.map((b, i) => b.type === 'h2' ? <h2 key={i} className="pt-4 text-2xl font-bold">{b.text}</h2>
            : b.type === 'ul' ? <ul key={i} className="list-disc space-y-1.5 pl-6 marker:text-coral">{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
            : <p key={i}>{b.text}</p>)}
        </div>
        <div className="mt-10"><Disclaimer><strong>Penting:</strong> artikel ini bersifat edukasi dan tidak menggantikan nasihat, diagnosis, atau pengobatan profesional. Bila kamu butuh bantuan, hubungi tenaga kesehatan atau psikolog. Dalam keadaan darurat hubungi 112.</Disclaimer></div>
      </article>
      <section className="mt-14" aria-labelledby="rel">
        <h2 id="rel" className="mb-5 text-xl font-bold">Artikel terkait</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((a, i) => <ArticleCard key={a.id} article={a} base={base} index={i + 1} />)}</div>
      </section>
    </div>
  )
}
