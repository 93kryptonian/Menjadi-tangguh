import { buildForumSeed } from '../data/forumSeed'
import type { User } from '../types'
import { hashPassword } from '../utils/hash'
import { KEYS, storageService } from './storageService'

export const DEMO_ACCOUNT = { name: 'Anggota Demo', email: 'demo@menjaditangguh.id', password: 'Demo1234!' }

/** Mengisi data awal sekali saja. Aman dipanggil berulang. */
export function ensureSeeded() {
  if (storageService.get<boolean>(KEYS.seeded, false)) return
  const seed = buildForumSeed()
  const demo: User = {
    id: 'u_demo', name: DEMO_ACCOUNT.name, email: DEMO_ACCOUNT.email, passwordHash: hashPassword(DEMO_ACCOUNT.password),
    bio: 'Sedang belajar menjadi tangguh, satu langkah kecil setiap hari.', avatarTone: 0, createdAt: new Date().toISOString(), role: 'member',
  }
  storageService.set(KEYS.users, [demo])
  storageService.set(KEYS.threads, seed.threads)
  storageService.set(KEYS.answers, seed.answers)
  storageService.set(KEYS.threadVotes, seed.threadVotes)
  storageService.set(KEYS.answerVotes, seed.answerVotes)
  storageService.set(KEYS.bookmarks, [])
  storageService.set(KEYS.followedTopics, [{ category: 'Kesehatan Mental', userId: 'u_demo' }, { category: 'Career & Professional Growth', userId: 'u_demo' }])
  storageService.set(KEYS.conversations, [])
  storageService.set(KEYS.messages, [])
  storageService.set(KEYS.consultations, [])
  storageService.set(KEYS.reports, [])
  storageService.set(KEYS.seeded, true)
}

/** Hapus semua data lokal lalu isi ulang dengan data contoh (sesi ikut keluar). */
export function resetDemoData() {
  storageService.clearAll()
  ensureSeeded()
}
