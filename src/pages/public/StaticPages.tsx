import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Heart, ShieldCheck, Users } from 'lucide-react'
import { Guidelines } from '../../components/community/Guidelines'

function Page({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      {intro && <p className="mt-3 text-lg text-muted">{intro}</p>}
      <div className="mt-8 space-y-5 leading-7 text-ink/90">{children}</div>
    </div>
  )
}

export function AboutPage() {
  return (
    <Page title="Tentang Menjadi Tangguh" intro="Ruang aman digital bagi perempuan untuk berbagi, belajar, dan saling menguatkan.">
      <p>Menjadi Tangguh lahir dari keyakinan bahwa setiap perempuan berhak memiliki ruang untuk didengar. Kami menggabungkan tiga hal: informasi edukatif yang mudah dipahami, komunitas diskusi yang hangat, dan dukungan psikologis.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        {[{ i: Heart, t: 'Empati', d: 'Mendengar tanpa menghakimi.' }, { i: ShieldCheck, t: 'Keamanan', d: 'Privasi dan keselamatan anggota nomor satu.' }, { i: Users, t: 'Komunitas', d: 'Bertumbuh lebih kuat bersama.' }].map(({ i: Icon, t, d }) => (
          <div key={t} className="card p-5"><Icon className="h-6 w-6 text-coral" /><h3 className="mt-2 font-bold">{t}</h3><p className="text-sm text-muted">{d}</p></div>
        ))}
      </div>
      <p>Aplikasi ini adalah <strong>prototipe demonstrasi</strong>: seluruh data tersimpan di browser Anda dan layanan konsultasi bersifat simulasi.</p>
      <Link to="/daftar" className="btn btn-primary">Bergabung Sekarang</Link>
    </Page>
  )
}

export function GuidelinesPage() {
  return (
    <Page title="Pedoman Komunitas" intro="Agar ruang ini tetap aman dan nyaman untuk semua.">
      <Guidelines />
      <p>Konten yang melanggar pedoman dapat dilaporkan melalui tombol <em>Laporkan</em> pada setiap diskusi atau jawaban. Pada prototipe ini, moderasi dilakukan secara sederhana dan simulatif di sisi browser.</p>
    </Page>
  )
}

export function PrivacyPage() {
  return (
    <Page title="Kebijakan Privasi" intro="Ringkasan bagaimana prototipe ini memperlakukan data.">
      <p>Prototipe ini <strong>tidak memiliki server</strong>. Data akun, diskusi, dan percakapan hanya disimpan di LocalStorage browser Anda dan tidak dikirim ke pihak mana pun. Anda dapat menghapusnya kapan saja melalui menu Profil → Atur ulang data demo, atau dengan membersihkan data situs di browser.</p>
      <p>Mohon jangan memasukkan data pribadi sungguhan atau informasi sensitif ke dalam prototipe ini. Sebelum diluncurkan untuk pengguna nyata, kebijakan privasi lengkap yang sesuai dengan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi perlu disusun dan ditinjau oleh tim legal.</p>
    </Page>
  )
}

export function DisclaimerPage() {
  return (
    <Page title="Disclaimer" intro="Mohon dibaca sebelum menggunakan layanan.">
      <ul className="list-disc space-y-2 pl-6 marker:text-coral">
        <li>Artikel dan diskusi bersifat edukasi dan berbagi pengalaman, <strong>bukan pengganti</strong> nasihat, diagnosis, atau pengobatan profesional.</li>
        <li>Konsultasi chat adalah <strong>asisten simulasi</strong> berbasis aturan lokal, bukan AI sungguhan maupun psikolog berlisensi.</li>
        <li>Konsultasi video adalah <strong>simulasi antarmuka</strong>; tidak ada koneksi video nyata.</li>
        <li>Login Google dan Apple hanya tampilan demo.</li>
        <li>Dalam keadaan darurat atau bila ada risiko menyakiti diri, hubungi 112 atau layanan kesehatan terdekat.</li>
      </ul>
    </Page>
  )
}

export function NotFoundPage() {
  return (
    <Page title="Halaman tidak ditemukan" intro="Alamat yang kamu tuju tidak tersedia."><Link to="/" className="btn btn-primary">Kembali ke beranda</Link></Page>
  )
}
