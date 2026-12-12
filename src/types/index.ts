export type ArticleCategory =
  | 'Kesehatan Mental' | 'Kesehatan Perempuan' | 'Relationship' | 'Parenting'
  | 'Karier' | 'Pengembangan Diri' | 'Keuangan' | 'Lifestyle'

export type ForumCategory =
  | 'Kesehatan Mental' | 'Kesehatan Perempuan' | 'Relationship & Marriage'
  | 'Parenting & Motherhood' | 'Career & Professional Growth' | 'Self Development'
  | 'Personal Stories' | 'Financial Independence' | 'Lifestyle' | 'Diskusi Umum'

export interface User {
  id: string
  name: string
  email: string
  /** DEMO ONLY: hash sederhana di LocalStorage. Bukan keamanan produksi. */
  passwordHash: string
  bio: string
  avatarTone: number
  createdAt: string
  role: 'member'
}
export type PublicUser = Omit<User, 'passwordHash'>

export interface Session { userId: string; createdAt: string }

export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }

export interface Article {
  id: string
  slug: string
  title: string
  excerpt: string
  category: ArticleCategory
  author: { name: string; role: string }
  publishedAt: string
  readMinutes: number
  body: ArticleBlock[]
  featured?: boolean
}

export interface ForumThread {
  id: string
  title: string
  body: string
  category: ForumCategory
  tags: string[]
  authorId: string
  authorName: string
  authorTone: number
  createdAt: string
  lastActivityAt: string
  views: number
}
export interface ForumAnswer {
  id: string
  threadId: string
  authorId: string
  authorName: string
  authorTone: number
  body: string
  createdAt: string
  editedAt?: string
}
export interface ThreadVote { threadId: string; userId: string }
export interface AnswerVote { answerId: string; userId: string; value: 1 | -1 }
export interface Bookmark { threadId: string; userId: string }
export interface FollowedTopic { category: ForumCategory; userId: string }

export interface ThreadStats {
  upvotes: number
  answers: number
  hotScore: number
}
export interface ThreadView extends ForumThread, ThreadStats {
  isHot: boolean
}

export interface ChatConversation { id: string; userId: string; title: string; createdAt: string; updatedAt: string }
export interface ChatMessage { id: string; conversationId: string; role: 'user' | 'assistant'; text: string; createdAt: string }

export interface ConsultationSession {
  id: string
  userId: string
  type: 'video'
  expertName: string
  topic: string
  startedAt: string
  endedAt: string
  durationSec: number
}

export interface ContentReport {
  id: string
  targetType: 'thread' | 'answer'
  targetId: string
  reporterId: string
  reason: string
  createdAt: string
}
