import { Link } from 'react-router-dom'
import { ArrowBigUp, Eye, Flame, MessageSquare } from 'lucide-react'
import type { ThreadView } from '../../types'
import { Avatar } from '../common/Avatar'
import { categoryMeta } from '../common/categoryMeta'
import { compactNumber, timeAgo } from '../../utils/format'

export function HotBadge() {
  return <span className="chip bg-coral text-white"><Flame className="h-3.5 w-3.5" />Hot</span>
}

export function ThreadCard({ thread, base, rank }: { thread: ThreadView; base: string; rank?: number }) {
  const m = categoryMeta(thread.category)
  return (
    <article className="card relative p-5 transition hover:border-pink hover:shadow-pop">
      <div className="flex flex-wrap items-center gap-2">
        {rank !== undefined && <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pink text-xs font-extrabold text-coral-700">{rank}</span>}
        <span className={`chip ${m.chip}`}>{thread.category}</span>
        {thread.isHot && <HotBadge />}
      </div>
      <h3 className="mt-3 text-[17px] font-bold leading-snug">
        <Link to={`${base}/komunitas/${thread.id}`} className="after:absolute after:inset-0 hover:text-coral-700">{thread.title}</Link>
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm text-muted">{thread.body}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-2"><Avatar name={thread.authorName} tone={thread.authorTone} size={24} /><span className="font-semibold text-ink">{thread.authorName}</span></span>
        <span className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1" title="Upvote"><ArrowBigUp className="h-4 w-4 text-coral" />{compactNumber(thread.upvotes)}</span>
          <span className="inline-flex items-center gap-1" title="Jawaban"><MessageSquare className="h-4 w-4 text-sky-700" />{thread.answers} jawaban</span>
          <span className="hidden items-center gap-1 sm:inline-flex" title="Dilihat"><Eye className="h-4 w-4" />{compactNumber(thread.views)}</span>
          <span>Aktif {timeAgo(thread.lastActivityAt)}</span>
        </span>
      </div>
    </article>
  )
}
