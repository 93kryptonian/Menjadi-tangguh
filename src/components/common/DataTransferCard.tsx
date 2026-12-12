import { useRef } from 'react'
import { Download, History, Upload } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'
import { backupService, buildBackup, validateBackup } from '../../services/backupService'
import { storageService } from '../../services/storageService'
import { formatDate } from '../../utils/format'

/** Ekspor/impor data lokal (pindah dari browser ke aplikasi desktop). Impor selalu eksplisit & mengganti data. */
export function DataTransferCard() {
  const { logout } = useAuth()
  const { toast, confirm } = useUI()
  const fileRef = useRef<HTMLInputElement>(null)
  const snapshot = backupService.hasSnapshot()

  const doExport = async () => {
    try {
      const { text, filename } = await buildBackup()
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
      const a = Object.assign(document.createElement('a'), { href: url, download: filename })
      document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
      toast('Cadangan dibuat. Simpan berkasnya di tempat yang aman.')
    } catch { toast('Gagal membuat cadangan.', 'error') }
  }

  const onFile = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = ''
    if (!file) return
    const result = await validateBackup(await file.text())
    if (!result.ok) { toast(result.error, 'error'); return }
    const s = result.summary
    const ok = await confirm({
      title: 'Ganti data dengan berkas ini?',
      message: `Berkas valid: ${s.users} akun, ${s.threads} diskusi, ${s.answers} jawaban (dibuat ${formatDate(s.exportedAt)}). Seluruh data yang ada sekarang di aplikasi ini akan DIGANTI. Salinan otomatis data saat ini disimpan lebih dulu dan dapat dipulihkan. Kamu akan keluar dari akun.`,
      confirmLabel: 'Ganti data', danger: true,
    })
    if (!ok) return
    try {
      logout('/login')
      backupService.importValidated(result.entries)
      storageService.notify()
      toast('Data berhasil diimpor. Silakan masuk dengan akun dari berkas tersebut.', 'info')
    } catch { toast('Impor gagal; data semula tidak diubah.', 'error') }
  }

  const doRestore = async () => {
    if (!(await confirm({ title: 'Pulihkan data sebelum impor terakhir?', message: 'Data saat ini akan diganti dengan salinan otomatis yang dibuat sebelum impor terakhir. Kamu akan keluar dari akun.', confirmLabel: 'Pulihkan', danger: true }))) return
    try { logout('/login'); backupService.restoreSnapshot(); storageService.notify(); toast('Data dipulihkan.', 'info') } catch { toast('Pemulihan gagal.', 'error') }
  }

  return (
    <div className="card space-y-2 p-5">
      <h2 className="font-bold">Cadangan &amp; pindah data</h2>
      <p className="text-xs text-muted">Pindahkan data dari browser ke aplikasi desktop. Berkas cadangan <strong>tidak dienkripsi</strong> dan memuat akun (email &amp; hash password) serta riwayat percakapan; simpan dengan aman dan jangan dibagikan.</p>
      <button className="btn btn-secondary w-full" onClick={doExport}><Download className="h-4 w-4" />Ekspor data (.json)</button>
      <button className="btn btn-secondary w-full" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" />Impor data…</button>
      <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Pilih berkas cadangan" data-testid="import-file" onChange={(e) => void onFile(e.target.files?.[0])} />
      {snapshot && <button className="btn btn-ghost w-full" onClick={doRestore}><History className="h-4 w-4" />Pulihkan data sebelum impor</button>}
    </div>
  )
}
