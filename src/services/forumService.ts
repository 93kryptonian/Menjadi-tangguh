import type {
  AnswerVote, Bookmark, ContentReport, FollowedTopic, ForumAnswer, ForumCategory,
  ForumThread, PublicUser, ThreadVote, ThreadView,
} from '../types'
import { uid } from '../utils/format'
import { moderate } from '../utils/moderation'
import { HOT_BADGE_COUNT, hotScore } from '../utils/ranking'
import { KEYS, storageService } from './storageService'

export const FORUM_CATEGORIES: ForumCategory[] = [
  'Kesehatan Mental', 'Kesehatan Perempuan', 'Relationship & Marriage', 'Parenting & Motherhood',
  'Career & Professional Growth', 'Self Development', 'Personal Stories', 'Financial Independence',
  'Lifestyle', 'Diskusi Umum',
]
export type ThreadSort = 'terbaru' | 'terpopuler' | 'terbanyak-dijawab' | 'hot'

const threads = () => storageService.get<ForumThread[]>(KEYS.threads, [])
const answers = () => storageService.get<ForumAnswer[]>(KEYS.answers, [])
const tVotes = () => storageService.get<ThreadVote[]>(KEYS.threadVotes, [])
const aVotes = () => storageService.get<AnswerVote[]>(KEYS.answerVotes, [])

function assertModerated(...texts: string[]) {
  for (const t of texts) {
    const r = moderate(t)
    if (!r.ok) throw new Error(r.reason)
  }
}

export interface AnswerView extends ForumAnswer { score: number; myVote: 0 | 1 | -1 }

export const forumService = {
  /** Semua thread beserta statistik & status Hot — SATU sumber untuk landing, dashboard, dan forum. */
  listThreads(): ThreadView[] {
    const up = new Map<string, number>(), ans = new Map<string, number>()
    tVotes().forEach((v) => up.set(v.threadId, (up.get(v.threadId) ?? 0) + 1))
    answers().forEach((a) => ans.set(a.threadId, (ans.get(a.threadId) ?? 0) + 1))
    const now = Date.now()
    const base = threads().map((t) => {
      const upvotes = up.get(t.id) ?? 0, answerCount = ans.get(t.id) ?? 0
      return { ...t, upvotes, answers: answerCount, hotScore: hotScore({ upvotes, answers: answerCount, views: t.views, lastActivityAt: t.lastActivityAt }, now), isHot: false }
    })
    const hotIds = new Set([...base].sort((a, b) => b.hotScore - a.hotScore).slice(0, HOT_BADGE_COUNT).map((t) => t.id))
    return base.map((t) => ({ ...t, isHot: hotIds.has(t.id) }))
  },

  getThread(id: string): ThreadView | undefined { return forumService.listThreads().find((t) => t.id === id) },

  hotThreads(limit = 6): ThreadView[] {
    return [...forumService.listThreads()].sort((a, b) => b.hotScore - a.hotScore).slice(0, limit)
  },

  queryThreads(opts: { q?: string; category?: ForumCategory | 'all'; sort?: ThreadSort; followedBy?: string }): ThreadView[] {
    let list = forumService.listThreads()
    if (opts.category && opts.category !== 'all') list = list.filter((t) => t.category === opts.category)
    if (opts.followedBy) {
      const f = new Set(forumService.listFollowed(opts.followedBy))
      list = list.filter((t) => f.has(t.category))
    }
    const q = opts.q?.trim().toLowerCase()
    if (q) list = list.filter((t) => `${t.title} ${t.body} ${t.tags.join(' ')} ${t.category}`.toLowerCase().includes(q))
    const sorters: Record<ThreadSort, (a: ThreadView, b: ThreadView) => number> = {
      terbaru: (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
      terpopuler: (a, b) => b.upvotes - a.upvotes,
      'terbanyak-dijawab': (a, b) => b.answers - a.answers,
      hot: (a, b) => b.hotScore - a.hotScore,
    }
    return [...list].sort(sorters[opts.sort ?? 'hot'])
  },

  createThread(user: PublicUser, input: { title: string; body: string; category: ForumCategory; tags: string[] }): ForumThread {
    assertModerated(input.title, input.body, input.tags.join(' '))
    const now = new Date().toISOString()
    const t: ForumThread = {
      id: uid('t'), title: input.title.trim(), body: input.body.trim(), category: input.category,
      tags: input.tags, authorId: user.id, authorName: user.name, authorTone: user.avatarTone,
      createdAt: now, lastActivityAt: now, views: 0,
    }
    storageService.set(KEYS.threads, [t, ...threads()])
    return t
  },

  deleteThread(id: string, userId: string) {
    const t = threads().find((x) => x.id === id)
    if (!t || t.authorId !== userId) throw new Error('Kamu hanya bisa menghapus thread milikmu.')
    const aIds = new Set(answers().filter((a) => a.threadId === id).map((a) => a.id))
    storageService.set(KEYS.threads, threads().filter((x) => x.id !== id))
    storageService.set(KEYS.answers, answers().filter((a) => a.threadId !== id))
    storageService.set(KEYS.threadVotes, tVotes().filter((v) => v.threadId !== id))
    storageService.set(KEYS.answerVotes, aVotes().filter((v) => !aIds.has(v.answerId)))
    storageService.set(KEYS.bookmarks, storageService.get<Bookmark[]>(KEYS.bookmarks, []).filter((b) => b.threadId !== id))
  },

  /** Menambah view; satu kali per thread per tab (sessionStorage). */
  registerView(id: string) {
    const k = `mt:viewed:${id}`
    try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1') } catch { /* abaikan */ }
    storageService.set(KEYS.threads, threads().map((t) => (t.id === id ? { ...t, views: t.views + 1 } : t)))
  },

  listAnswers(threadId: string, userId?: string): AnswerView[] {
    const votes = aVotes()
    return answers().filter((a) => a.threadId === threadId).map((a) => {
      const mine = userId ? votes.find((v) => v.answerId === a.id && v.userId === userId)?.value ?? 0 : 0
      const score = votes.filter((v) => v.answerId === a.id).reduce((s, v) => s + v.value, 0)
      return { ...a, score, myVote: mine as 0 | 1 | -1 }
    }).sort((a, b) => b.score - a.score || +new Date(a.createdAt) - +new Date(b.createdAt))
  },

  addAnswer(user: PublicUser, threadId: string, body: string): ForumAnswer {
    assertModerated(body)
    const now = new Date().toISOString()
    const a: ForumAnswer = { id: uid('a'), threadId, authorId: user.id, authorName: user.name, authorTone: user.avatarTone, body: body.trim(), createdAt: now }
    storageService.set(KEYS.answers, [...answers(), a])
    storageService.set(KEYS.threads, threads().map((t) => (t.id === threadId ? { ...t, lastActivityAt: now } : t)))
    return a
  },

  editAnswer(id: string, userId: string, body: string) {
    assertModerated(body)
    const list = answers()
    const a = list.find((x) => x.id === id)
    if (!a || a.authorId !== userId) throw new Error('Kamu hanya bisa mengubah jawaban milikmu.')
    storageService.set(KEYS.answers, list.map((x) => (x.id === id ? { ...x, body: body.trim(), editedAt: new Date().toISOString() } : x)))
  },

  deleteAnswer(id: string, userId: string) {
    const a = answers().find((x) => x.id === id)
    if (!a || a.authorId !== userId) throw new Error('Kamu hanya bisa menghapus jawaban milikmu.')
    storageService.set(KEYS.answers, answers().filter((x) => x.id !== id))
    storageService.set(KEYS.answerVotes, aVotes().filter((v) => v.answerId !== id))
  },

  hasUpvoted(threadId: string, userId?: string): boolean {
    return !!userId && tVotes().some((v) => v.threadId === threadId && v.userId === userId)
  },

  toggleThreadVote(threadId: string, userId: string): boolean {
    const list = tVotes()
    const exists = list.some((v) => v.threadId === threadId && v.userId === userId)
    storageService.set(KEYS.threadVotes, exists ? list.filter((v) => !(v.threadId === threadId && v.userId === userId)) : [...list, { threadId, userId }])
    if (!exists) storageService.set(KEYS.threads, threads().map((t) => (t.id === threadId ? { ...t, lastActivityAt: new Date().toISOString() } : t)))
    return !exists
  },

  voteAnswer(answerId: string, userId: string, value: 1 | -1) {
    const list = aVotes()
    const cur = list.find((v) => v.answerId === answerId && v.userId === userId)
    const rest = list.filter((v) => !(v.answerId === answerId && v.userId === userId))
    storageService.set(KEYS.answerVotes, cur?.value === value ? rest : [...rest, { answerId, userId, value }])
  },

  isBookmarked(threadId: string, userId?: string): boolean {
    return !!userId && storageService.get<Bookmark[]>(KEYS.bookmarks, []).some((b) => b.threadId === threadId && b.userId === userId)
  },
  toggleBookmark(threadId: string, userId: string): boolean {
    const list = storageService.get<Bookmark[]>(KEYS.bookmarks, [])
    const exists = list.some((b) => b.threadId === threadId && b.userId === userId)
    storageService.set(KEYS.bookmarks, exists ? list.filter((b) => !(b.threadId === threadId && b.userId === userId)) : [...list, { threadId, userId }])
    return !exists
  },
  listBookmarkedThreads(userId: string): ThreadView[] {
    const ids = new Set(storageService.get<Bookmark[]>(KEYS.bookmarks, []).filter((b) => b.userId === userId).map((b) => b.threadId))
    return forumService.listThreads().filter((t) => ids.has(t.id))
  },

  listFollowed(userId?: string): ForumCategory[] {
    if (!userId) return []
    return storageService.get<FollowedTopic[]>(KEYS.followedTopics, []).filter((f) => f.userId === userId).map((f) => f.category)
  },
  toggleFollow(category: ForumCategory, userId: string): boolean {
    const list = storageService.get<FollowedTopic[]>(KEYS.followedTopics, [])
    const exists = list.some((f) => f.category === category && f.userId === userId)
    storageService.set(KEYS.followedTopics, exists ? list.filter((f) => !(f.category === category && f.userId === userId)) : [...list, { category, userId }])
    return !exists
  },

  report(input: { targetType: 'thread' | 'answer'; targetId: string; reporterId: string; reason: string }) {
    const r: ContentReport = { id: uid('r'), ...input, createdAt: new Date().toISOString() }
    storageService.set(KEYS.reports, [...storageService.get<ContentReport[]>(KEYS.reports, []), r])
  },

  /** Rekomendasi: thread dari topik yang diikuti (bila ada), diurutkan skor hot. */
  recommended(userId: string, limit = 4): ThreadView[] {
    const followed = new Set(forumService.listFollowed(userId))
    const all = forumService.listThreads().filter((t) => t.authorId !== userId)
    const pool = followed.size ? all.filter((t) => followed.has(t.category)) : all
    return [...(pool.length ? pool : all)].sort((a, b) => b.hotScore - a.hotScore).slice(0, limit)
  },

  recentAnswers(limit = 5): (ForumAnswer & { threadTitle: string })[] {
    const tmap = new Map(threads().map((t) => [t.id, t.title]))
    return [...answers()].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, limit)
      .map((a) => ({ ...a, threadTitle: tmap.get(a.threadId) ?? '' }))
  },

  stats() { return { threads: threads().length, answers: answers().length } },
}
