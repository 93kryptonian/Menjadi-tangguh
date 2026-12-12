/** Simulasi moderasi konten sederhana (client-side). Bukan pengganti moderasi sungguhan. */
const BAD_WORDS = ['bodoh sekali', 'goblok', 'tolol', 'anjing', 'bangsat', 'bego']
const PATTERNS: { re: RegExp; msg: string }[] = [
  { re: /\b(?:\+?62|0)8\d{8,11}\b/, msg: 'nomor telepon' },
  { re: /[\w.+-]+@[\w-]+\.[\w.-]+/, msg: 'alamat email' },
  { re: /\b\d{16}\b/, msg: 'nomor identitas (NIK)' },
]

export interface ModerationResult { ok: boolean; reason?: string }

export function moderate(text: string): ModerationResult {
  const lower = text.toLowerCase()
  for (const w of BAD_WORDS) {
    if (lower.includes(w)) return { ok: false, reason: 'Konten mengandung bahasa yang kurang pantas. Mari jaga ruang ini tetap saling menghormati.' }
  }
  for (const p of PATTERNS) {
    if (p.re.test(text)) return { ok: false, reason: `Konten tampaknya memuat ${p.msg}. Demi keamananmu, jangan bagikan informasi pribadi di ruang publik.` }
  }
  return { ok: true }
}
