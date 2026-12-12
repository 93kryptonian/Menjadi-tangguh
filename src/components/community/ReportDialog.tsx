import { useState } from 'react'
import { Flag, X } from 'lucide-react'
import { forumService } from '../../services/forumService'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'

const REASONS = ['Ujaran kebencian atau perundungan', 'Berisi informasi pribadi', 'Spam atau promosi', 'Informasi menyesatkan', 'Konten tidak pantas', 'Lainnya']

export function ReportDialog({ target, onClose }: { target: { type: 'thread' | 'answer'; id: string }; onClose: () => void }) {
  const { user } = useAuth()
  const { toast } = useUI()
  const [reason, setReason] = useState(REASONS[0])
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/40 p-4" role="dialog" aria-modal="true" aria-labelledby="rep-title" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="animate-fade-up relative w-full max-w-md rounded-2xl bg-white p-6 shadow-pop">
        <button aria-label="Tutup" className="absolute right-3 top-3 rounded-full p-1 text-muted hover:bg-blush" onClick={onClose}><X className="h-5 w-5" /></button>
        <h2 id="rep-title" className="flex items-center gap-2 text-lg font-bold"><Flag className="h-5 w-5 text-coral" />Laporkan Konten</h2>
        <p className="mt-1 text-sm text-muted">Laporanmu membantu menjaga komunitas tetap aman. Moderator akan meninjau (simulasi demo).</p>
        <fieldset className="mt-4 space-y-2">
          <legend className="sr-only">Alasan pelaporan</legend>
          {REASONS.map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-sm has-[:checked]:border-coral has-[:checked]:bg-blush">
              <input type="radio" name="reason" className="accent-coral" checked={reason === r} onChange={() => setReason(r)} />{r}
            </label>
          ))}
        </fieldset>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn btn-secondary btn-sm" onClick={onClose}>Batal</button>
          <button className="btn btn-primary btn-sm" onClick={() => {
            if (!user) return
            forumService.report({ targetType: target.type, targetId: target.id, reporterId: user.id, reason })
            toast('Terima kasih, laporanmu sudah kami terima.'); onClose()
          }}>Kirim Laporan</button>
        </div>
      </div>
    </div>
  )
}
