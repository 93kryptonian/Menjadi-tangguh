// URL publik Google Form untuk umpan balik, diisi lewat variabel build VITE_FEEDBACK_FORM_URL.
// Hanya URL pengisian publik yang diterima (docs.google.com/forms/... atau forms.gle).
// URL edit (".../edit") ditolak agar tautan pengelola tidak pernah tampil di situs.
function validFormUrl(raw: string): boolean {
  try {
    const u = new URL(raw)
    if (u.protocol !== 'https:') return false
    const publicForm = u.hostname === 'docs.google.com' && u.pathname.startsWith('/forms/')
    const short = u.hostname === 'forms.gle'
    return (publicForm || short) && !/\/edit(\/|$)/.test(u.pathname)
  } catch {
    return false
  }
}

const raw = String(import.meta.env.VITE_FEEDBACK_FORM_URL ?? '').trim()

/** Kosong jika belum dikonfigurasi/tidak valid; komponen umpan balik tidak ditampilkan. */
export const FEEDBACK_FORM_URL = validFormUrl(raw) ? raw : ''
