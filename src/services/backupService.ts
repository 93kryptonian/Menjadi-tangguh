/**
 * Ekspor / impor data aplikasi (LocalStorage) untuk memindahkan data antar browser/perangkat,
 * mis. dari versi web (Chrome) ke aplikasi desktop. Origin dan kunci tidak diubah:
 * hanya kunci `menjaditangguh:v1:*` yang disentuh.
 *
 * Prinsip keamanan:
 * - Impor SELALU eksplisit (dikonfirmasi pengguna) dan tidak pernah menimpa otomatis.
 * - Berkas divalidasi ketat (ukuran, format, kunci yang diizinkan, bentuk data, checksum) sebelum menyentuh data.
 * - Snapshot data saat ini disimpan lebih dulu; bila penulisan gagal, data dikembalikan (rollback).
 * - Sesi login tidak diekspor/diimpor; pengguna masuk ulang.
 */
import { z } from 'zod'
import { KEYS } from './storageService'

const PREFIX = 'menjaditangguh:v1:'
const APP_PREFIX = 'menjaditangguh:'
const SNAPSHOT_KEY = 'menjaditangguh-backup:before-import' // di luar APP_PREFIX: tidak ikut terhapus oleh "Atur ulang data demo"
export const BACKUP_FORMAT = 'menjaditangguh-backup'
export const BACKUP_FORMAT_VERSION = 1
export const MAX_BACKUP_BYTES = 4 * 1024 * 1024

const EXPORT_KEYS = Object.values(KEYS).filter((k) => k !== KEYS.session)
const REQUIRED_KEYS = [KEYS.users, KEYS.threads, KEYS.answers, KEYS.seeded]

const obj = z.looseObject({})
const arrOfObj = z.array(obj)
const entrySchemas: Record<string, z.ZodType> = {
  users: z.array(z.looseObject({ id: z.string(), name: z.string(), email: z.string(), passwordHash: z.string() })),
  threads: z.array(z.looseObject({ id: z.string(), title: z.string() })),
  answers: z.array(z.looseObject({ id: z.string() })),
  seeded: z.boolean(),
}
for (const k of EXPORT_KEYS) entrySchemas[k] ??= arrOfObj

const envelope = z.object({
  format: z.literal(BACKUP_FORMAT),
  formatVersion: z.number().int().min(1).max(BACKUP_FORMAT_VERSION),
  storageVersion: z.literal('v1'),
  exportedAt: z.string(),
  checksum: z.string().regex(/^[0-9a-f]{64}$/),
  entries: z.record(z.string(), z.unknown()),
})

export interface BackupSummary { users: number; threads: number; answers: number; conversations: number; exportedAt: string }
export type ValidationResult = { ok: true; entries: Record<string, unknown>; summary: BackupSummary } | { ok: false; error: string }

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
const canonical = (entries: Record<string, unknown>) =>
  JSON.stringify(Object.fromEntries(Object.keys(entries).sort().map((k) => [k, entries[k]])))
const len = (v: unknown) => (Array.isArray(v) ? v.length : 0)

/** Membuat isi berkas cadangan dari data saat ini (tanpa sesi login). */
export async function buildBackup() {
  const entries: Record<string, unknown> = {}
  for (const k of EXPORT_KEYS) {
    const raw = localStorage.getItem(PREFIX + k)
    if (raw !== null) entries[k] = JSON.parse(raw)
  }
  const body = {
    format: BACKUP_FORMAT, formatVersion: BACKUP_FORMAT_VERSION, storageVersion: 'v1',
    exportedAt: new Date().toISOString(), checksum: await sha256Hex(canonical(entries)), entries,
  }
  const stamp = body.exportedAt.slice(0, 19).replace(/[-:T]/g, '')
  return { text: JSON.stringify(body, null, 2), filename: `menjadi-tangguh-cadangan-${stamp}.json` }
}

/** Memvalidasi teks berkas cadangan. Tidak mengubah data apa pun. */
export async function validateBackup(text: string): Promise<ValidationResult> {
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) return { ok: false, error: 'Berkas terlalu besar (maksimal 4 MB).' }
  let json: unknown
  try { json = JSON.parse(text) } catch { return { ok: false, error: 'Berkas bukan JSON yang valid.' } }
  const env = envelope.safeParse(json)
  if (!env.success) return { ok: false, error: 'Bukan berkas cadangan Menjadi Tangguh yang dikenali (format/versi tidak cocok).' }
  const { entries, checksum, exportedAt } = env.data
  const allowed = new Set<string>(EXPORT_KEYS)
  const unknownKey = Object.keys(entries).find((k) => !allowed.has(k))
  if (unknownKey) return { ok: false, error: `Berkas berisi data yang tidak dikenal ("${unknownKey.slice(0, 40)}").` }
  const missing = REQUIRED_KEYS.find((k) => !(k in entries))
  if (missing) return { ok: false, error: `Berkas tidak lengkap (data "${missing}" tidak ada).` }
  for (const [k, v] of Object.entries(entries)) {
    if (!entrySchemas[k].safeParse(v).success) return { ok: false, error: `Data "${k}" dalam berkas rusak atau bentuknya tidak sesuai.` }
  }
  if ((await sha256Hex(canonical(entries))) !== checksum) return { ok: false, error: 'Checksum tidak cocok: berkas berubah atau rusak. Impor dibatalkan.' }
  return { ok: true, entries, summary: { users: len(entries.users), threads: len(entries.threads), answers: len(entries.answers), conversations: len(entries.conversations), exportedAt } }
}

function readAppRaw() {
  const out: Record<string, string> = {}
  for (const k of Object.keys(localStorage)) if (k.startsWith(APP_PREFIX)) out[k] = localStorage.getItem(k) as string
  return out
}
/** Mengganti seluruh data aplikasi; bila gagal di tengah jalan, data semula dikembalikan. */
function replaceAll(next: Record<string, string>) {
  const before = readAppRaw()
  try {
    for (const k of Object.keys(before)) localStorage.removeItem(k)
    for (const [k, v] of Object.entries(next)) localStorage.setItem(k, v)
  } catch (e) {
    for (const k of Object.keys(readAppRaw())) localStorage.removeItem(k)
    for (const [k, v] of Object.entries(before)) localStorage.setItem(k, v)
    throw e
  }
}

export const backupService = {
  hasSnapshot(): string | null {
    try { const s = localStorage.getItem(SNAPSHOT_KEY); return s ? (JSON.parse(s).createdAt as string) : null } catch { return null }
  },
  /** Impor (mengganti) data. Memanggil snapshot lebih dulu; melempar error bila gagal tanpa mengubah data. */
  importValidated(entries: Record<string, unknown>) {
    const current = readAppRaw()
    // Snapshot dulu: bila gagal disimpan (mis. kuota penuh), impor dibatalkan sebelum data disentuh.
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify({ createdAt: new Date().toISOString(), data: current }))
    const next: Record<string, string> = {}
    for (const [k, v] of Object.entries(entries)) next[PREFIX + k] = JSON.stringify(v)
    replaceAll(next)
  },
  /** Mengembalikan data ke kondisi sebelum impor terakhir. */
  restoreSnapshot() {
    const s = localStorage.getItem(SNAPSHOT_KEY)
    if (!s) throw new Error('Tidak ada cadangan otomatis.')
    const data = JSON.parse(s).data as Record<string, string>
    if (!data || typeof data !== 'object' || Object.keys(data).some((k) => !k.startsWith(APP_PREFIX))) throw new Error('Cadangan otomatis rusak.')
    replaceAll(data)
  },
}
