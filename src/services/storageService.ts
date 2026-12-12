/**
 * Lapisan penyimpanan terpusat (LocalStorage).
 * Semua service lain WAJIB lewat sini, sehingga mudah diganti dengan API backend nanti.
 */
const VERSION = 'v1'
const PREFIX = `menjaditangguh:${VERSION}:`

export const KEYS = {
  users: 'users',
  session: 'session',
  threads: 'threads',
  answers: 'answers',
  threadVotes: 'threadVotes',
  answerVotes: 'answerVotes',
  bookmarks: 'bookmarks',
  followedTopics: 'followedTopics',
  conversations: 'conversations',
  messages: 'messages',
  consultations: 'consultations',
  reports: 'reports',
  seeded: 'seeded',
} as const
export type StorageKey = (typeof KEYS)[keyof typeof KEYS]

let version = 0
const listeners = new Set<() => void>()

export const storageService = {
  get<T>(key: StorageKey, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw === null ? fallback : (JSON.parse(raw) as T)
    } catch (e) {
      console.warn('[storage] gagal membaca', key, e)
      return fallback
    }
  },
  set<T>(key: StorageKey, value: T): boolean {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
      storageService.notify()
      return true
    } catch (e) {
      console.warn('[storage] gagal menulis', key, e)
      return false
    }
  },
  remove(key: StorageKey) {
    try { localStorage.removeItem(PREFIX + key) } catch { /* abaikan */ }
    storageService.notify()
  },
  /** Hapus semua data aplikasi (hanya key berawalan prefix Menjadi Tangguh). */
  clearAll() {
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('menjaditangguh:')).forEach((k) => localStorage.removeItem(k))
    } catch { /* abaikan */ }
    storageService.notify()
  },
  notify() { version++; listeners.forEach((l) => l()) },
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } },
  getVersion() { return version },
}
