import { Link } from 'react-router-dom'
import { ArrowRight, Clock } from 'lucide-react'
import type { Article } from '../../types'
import { CoverArt } from '../common/CoverArt'
import { categoryMeta } from '../common/categoryMeta'
import { formatDate } from '../../utils/format'

export function ArticleCard({ article, base, index = 0 }: { article: Article; base: string; index?: number }) {
  const m = categoryMeta(article.category)
  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-pop">
      <Link to={`${base}/artikel/${article.slug}`} className="block" tabIndex={-1} aria-hidden>
        <CoverArt category={article.category} seed={index} className="h-40 w-full" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <span className={`chip self-start ${m.chip}`}>{article.category}</span>
        <h3 className="mt-3 text-lg font-bold leading-snug">
          <Link to={`${base}/artikel/${article.slug}`} className="hover:text-coral-700">{article.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{article.excerpt}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span className="font-semibold text-ink">{article.author.name}</span>
          <span>{formatDate(article.publishedAt)}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{article.readMinutes} menit baca</span>
        </div>
        <Link to={`${base}/artikel/${article.slug}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-coral-700 group-hover:gap-2 transition-all">
          Baca selengkapnya <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  )
}
