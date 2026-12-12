import { ARTICLES } from '../data/articles'
import type { Article, ArticleCategory } from '../types'

export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  'Kesehatan Mental', 'Kesehatan Perempuan', 'Relationship', 'Parenting', 'Karier', 'Pengembangan Diri', 'Keuangan', 'Lifestyle',
]

/** Sumber data artikel (statis). Siap diganti dengan CMS/API. */
export const articleService = {
  list(opts: { category?: ArticleCategory | 'all'; q?: string } = {}): Article[] {
    let list = [...ARTICLES]
    if (opts.category && opts.category !== 'all') list = list.filter((a) => a.category === opts.category)
    const q = opts.q?.trim().toLowerCase()
    if (q) list = list.filter((a) => `${a.title} ${a.excerpt} ${a.category}`.toLowerCase().includes(q))
    return list.sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
  },
  bySlug(slug: string): Article | undefined { return ARTICLES.find((a) => a.slug === slug) },
  featured(limit = 3): Article[] { return articleService.list().sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, limit) },
  related(a: Article, limit = 3): Article[] {
    const same = ARTICLES.filter((x) => x.id !== a.id && x.category === a.category)
    const rest = ARTICLES.filter((x) => x.id !== a.id && x.category !== a.category)
    return [...same, ...rest].slice(0, limit)
  },
}
