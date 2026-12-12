import type { PublicUser, Session, User } from '../types'
import { hashPassword } from '../utils/hash'
import { uid } from '../utils/format'
import { KEYS, storageService } from './storageService'

/**
 * Autentikasi DEMO berbasis LocalStorage — tidak aman untuk produksi.
 * Ganti implementasi service ini dengan API backend + sesi/token aman di masa depan.
 */
const strip = (u: User): PublicUser => { const { passwordHash: _p, ...rest } = u; return rest }
const users = () => storageService.get<User[]>(KEYS.users, [])

export const authService = {
  getSession(): Session | null { return storageService.get<Session | null>(KEYS.session, null) },

  getCurrentUser(): PublicUser | null {
    const s = authService.getSession()
    if (!s) return null
    const u = users().find((x) => x.id === s.userId)
    return u ? strip(u) : null
  },

  register(input: { name: string; email: string; password: string }): PublicUser {
    const email = input.email.trim().toLowerCase()
    const list = users()
    if (list.some((u) => u.email === email)) throw new Error('Email ini sudah terdaftar. Silakan masuk.')
    const user: User = {
      id: uid('u'), name: input.name.trim(), email, passwordHash: hashPassword(input.password),
      bio: '', avatarTone: Math.floor(Math.random() * 8), createdAt: new Date().toISOString(), role: 'member',
    }
    storageService.set(KEYS.users, [...list, user])
    storageService.set<Session>(KEYS.session, { userId: user.id, createdAt: new Date().toISOString() })
    return strip(user)
  },

  login(emailRaw: string, password: string): PublicUser {
    const email = emailRaw.trim().toLowerCase()
    const u = users().find((x) => x.email === email)
    if (!u || u.passwordHash !== hashPassword(password)) throw new Error('Email atau password salah.')
    storageService.set<Session>(KEYS.session, { userId: u.id, createdAt: new Date().toISOString() })
    return strip(u)
  },

  logout() { storageService.remove(KEYS.session) },

  updateUser(id: string, patch: Partial<Pick<User, 'name' | 'bio' | 'avatarTone'>>): PublicUser {
    const list = users()
    const idx = list.findIndex((u) => u.id === id)
    if (idx < 0) throw new Error('Pengguna tidak ditemukan.')
    list[idx] = { ...list[idx], ...patch }
    storageService.set(KEYS.users, list)
    return strip(list[idx])
  },
}
