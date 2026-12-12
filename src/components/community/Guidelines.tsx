import { ShieldCheck } from 'lucide-react'

export function Guidelines({ compact = false }: { compact?: boolean }) {
  return (
    <aside className="rounded-2xl border border-pink bg-blush p-5">
      <h3 className="flex items-center gap-2 font-bold"><ShieldCheck className="h-5 w-5 text-coral" />Pedoman Komunitas</h3>
      <ul className="mt-3 space-y-2 text-sm text-muted">
        <li>• Saling menghormati; tidak menghakimi cerita orang lain.</li>
        <li>• <strong className="text-ink">Jangan bagikan data pribadi</strong> (nomor telepon, email, alamat, NIK) atau data sensitif orang lain.</li>
        {!compact && <li>• Cerita pengalaman bukan pengganti nasihat medis atau psikologis profesional.</li>}
        {!compact && <li>• Laporkan konten yang tidak pantas agar moderator dapat meninjaunya.</li>}
        <li>• Dalam keadaan darurat, hubungi layanan 112 atau orang terdekat.</li>
      </ul>
    </aside>
  )
}
