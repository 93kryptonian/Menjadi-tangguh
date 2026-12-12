import { ExternalLink, MessageSquareHeart } from 'lucide-react'
import { FEEDBACK_FORM_URL } from '../../config'

/** Ajakan memberi masukan (membuka Google Form di tab baru). Tidak tampil jika URL belum dikonfigurasi. */
export function FeedbackCard() {
  if (!FEEDBACK_FORM_URL) return null
  return (
    <section className="card flex flex-wrap items-center gap-4 bg-gradient-to-br from-blush to-mist p-5 sm:p-6" aria-labelledby="fb-h">
      <MessageSquareHeart className="h-9 w-9 shrink-0 text-coral" aria-hidden="true" />
      <div className="min-w-[14rem] flex-1">
        <h2 id="fb-h" className="font-bold">Bagikan Pengalaman Anda</h2>
        <p className="mt-1 text-sm text-ink/80">Pendapat Anda berarti bagi kami. Bagikan pengalaman Anda menggunakan Menjadi Tangguh dan bantu kami membuat platform ini lebih baik.</p>
        <p className="mt-1 text-xs text-muted">Survei singkat sekitar 3–5 menit, bisa diisi tanpa nama dan tanpa email.</p>
      </div>
      <a href={FEEDBACK_FORM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
        Berikan Masukan<ExternalLink className="h-4 w-4" aria-hidden="true" /><span className="sr-only"> (membuka tab baru)</span>
      </a>
    </section>
  )
}
