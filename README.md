# MENJADI TANGGUH
**Ruang Aman untuk Bertumbuh, Berbagi, dan Saling Menguatkan.**

## 0. Pemasangan untuk administrator (macOS, tanpa Node.js) — Internal Prototype v0.1.0
1. Unduh **Menjadi-Tangguh-arm64.dmg** (Mac Apple Silicon M1 atau lebih baru).
2. Buka DMG, seret **Menjadi Tangguh** ke **Applications**.
3. Buka **Menjadi Tangguh**.

Tidak perlu Terminal, Node.js, atau npm. **Status saat ini:** build belum ditandatangani/dinotarisasi Apple, jadi macOS akan memperingatkan aplikasi "tidak dapat diverifikasi"; ikuti langkah **Tetap Buka** di [DESKTOP.md](DESKTOP.md). Memindahkan data dari browser: Profil → Ekspor data (browser) lalu Impor data (aplikasi desktop). Paket instalasi dibagikan terpisah oleh tim (tidak ada di repositori ini). Ini **prototipe internal**, bukan rilis publik/produksi. Panduan membangun rilis dan tanda tangan/notarisasi (ditunda) ada di [DESKTOP.md](DESKTOP.md). Bagian 1–13 di bawah untuk pengembangan/penggunaan lewat browser.

## Versi web (Render)
Aplikasi ini sepenuhnya frontend (tanpa backend/API), sehingga di-deploy sebagai **Render Static Site** sesuai [render.yaml](render.yaml): build `npm ci && npm run build`, publish `dist/`, dengan rewrite `/*` → `/index.html` agar refresh pada rute bertingkat (mis. `/komunitas/…`, `/app/profil`) tidak 404.

**Keterbatasan versi web (prototipe):**
- Semua data (akun, thread, balasan, vote) disimpan di **LocalStorage browser** masing-masing pengunjung. Data **tidak dibagikan antar pengguna/perangkat** dan tidak tersimpan terpusat; membersihkan data browser menghapusnya.
- Autentikasi adalah **demo** (di sisi klien) dan bukan autentikasi tingkat produksi. Pembatasan akses di sisi klien bukan batas keamanan.
- Chat/video konsultasi bersifat simulasi.

## 1. Pengenalan
Menjadi Tangguh adalah **prototipe demonstrasi** platform komunitas pemberdayaan perempuan. Aplikasi menggabungkan:
1. Artikel edukasi untuk perempuan,
2. Forum komunitas bergaya tanya-jawab (terinspirasi Quora) dengan *Hot Threads* (terinspirasi thread populer Kaskus),
3. Konsultasi psikologis (chat & video, **keduanya simulasi**),
4. Pengembangan diri dan dukungan sesama anggota.

Semua berjalan **di komputer Anda saja**: tanpa server, tanpa database, tanpa biaya, tanpa kunci API.

## 2. Fitur
**Situs publik:** beranda (hero, artikel, Hot Threads, pengantar komunitas & konsultasi), daftar & detail artikel (8 artikel contoh, 8 kategori), jelajah komunitas (tanpa login), halaman Tentang, Pedoman, Privasi, Disclaimer.

**Autentikasi:** daftar, login, logout, sesi bertahan setelah refresh, halaman member terlindungi, tombol Google/Apple (tampilan demo).

**Aplikasi member:** Dashboard, Artikel, Komunitas, Konsultasi Chat, Konsultasi Video, Profil.

**Forum:** 10 kategori, 14 thread contoh dengan jawaban; buat thread; jawab, edit & hapus jawaban sendiri; upvote/downvote; bookmark; ikuti topik; cari; filter kategori; urutkan (Terbaru, Terpopuler, Paling Banyak Dijawab, Hot Threads); laporkan konten; moderasi sederhana (menolak nomor telepon, email, NIK, dan bahasa kasar).

**Hot Threads:** dihitung dari upvote, jumlah jawaban, jumlah dilihat, dan keaktifan terbaru, dari data yang sama dengan forum. Rumus: `(upvote×2 + jawaban×4 + √dilihat) ÷ (jam sejak aktivitas terakhir/12 + 2)^1.25`. Berada di `src/utils/ranking.ts`.

## 3. Kebutuhan
- Komputer Mac/Windows/Linux, koneksi internet (hanya untuk instalasi awal).
- Node.js versi LTS (20 atau lebih baru).
- Google Chrome.

## 4. Memasang Node.js
1. Buka https://nodejs.org
2. Unduh tombol **LTS**, jalankan installer, klik *Next/Continue* sampai selesai.
3. Restart komputer.
4. Cek: buka Terminal (Mac: Cmd+Spasi lalu ketik *Terminal*; Windows: cari *Command Prompt*), ketik `node -v` lalu Enter. Jika muncul nomor versi, berhasil.

## 5. Membuka folder aplikasi
Di Terminal ketik (sesuaikan lokasi folder):
```
cd menjadi-tangguh-ai
```
Windows contoh: `cd C:\Users\NamaAnda\Documents\menjadi-tangguh-ai`

## 6. Memasang dependensi (sekali saja)
```
npm install
```
Tunggu sampai selesai (1–3 menit).

## 7. Menjalankan aplikasi
```
npm run dev
```
Biarkan jendela Terminal tetap terbuka. *Alternatif:* klik dua kali `mulai-aplikasi.command` (Mac) atau `mulai-aplikasi.bat` (Windows).

## 8. Membuka di Chrome
Buka Chrome, ketik **http://localhost:5173** lalu Enter.

## 9. Akun demo
| | |
|---|---|
| Email | `demo@menjaditangguh.id` |
| Password | `Demo1234!` |

Anda juga dapat mendaftar akun baru; datanya hanya tersimpan di browser ini.

> ⚠️ **Peringatan keamanan:** login memakai LocalStorage dan **tidak aman untuk produksi**. Jangan memasukkan data pribadi atau password sungguhan.

## 10. Menghentikan aplikasi
Di jendela Terminal, tekan **Ctrl + C** (Mac & Windows), lalu tutup jendela.

## 11. Mengatur ulang data demo
Masuk → **Profil** → **Atur ulang data demo**. Atau di Chrome: Pengaturan → Privasi → Hapus data penjelajahan → *Cookie dan data situs* untuk localhost.

## 12. Keterbatasan saat ini
- Tidak ada server/database; data hanya ada di browser tempat Anda mencoba (tidak tersinkron antar perangkat).
- Login Google/Apple hanyalah tampilan; tidak ada OAuth.
- Konsultasi chat memakai **respons berbasis aturan lokal** (bukan AI atau psikolog sungguhan). Konsultasi video **hanya simulasi UI** (tanpa WebRTC, kamera, atau mikrofon nyata). Profil konselor hanya ilustrasi.
- Moderasi dan pelaporan konten bersifat simulasi; laporan hanya disimpan lokal.
- Artikel dan diskusi adalah **konten contoh**, bukan informasi medis. Nomor layanan darurat pada aplikasi (112, 119 ext. 8, SAPA 129) perlu diverifikasi ulang sebelum peluncuran.
- Gambar sampul berupa ilustrasi abstrak lokal, bukan foto.
- Sebelum dipakai pengguna nyata, kebijakan privasi dan penanganan data pribadi harus disusun sesuai UU No. 27 Tahun 2022 (UU PDP) dan ditinjau tim legal/compliance.

## 13. Pengembangan selanjutnya
Backend & PostgreSQL, autentikasi aman dan Google OAuth, AI atau psikolog sungguhan, chat real-time, video WebRTC, booking janji temu, notifikasi, moderasi lanjutan, dashboard admin, CMS artikel, peran moderator. Lapisan data sudah dipisah (`src/services/`) agar dapat diganti dengan API.

---
## Untuk pengembang
```
npm run dev        # mode pengembangan
npm run typecheck  # pengecekan TypeScript
npm run build      # build produksi ke dist/
npm run preview    # pratinjau hasil build (port 4173)
npm run desktop:dist  # paket macOS arm64 (DMG+ZIP) di release-desktop/
npm run desktop:test  # uji E2E aplikasi desktop hasil paket
npm run desktop:test:migration  # uji ekspor/impor data
npm run desktop:release  # rilis bertanda tangan + notarisasi (butuh kredensial Apple; lihat DESKTOP.md)
```
Stack: React 19, TypeScript, Vite, Tailwind CSS 4, React Router, React Hook Form + Zod, Lucide.

```
src/
  assets/brand/   logo resmi (asli + versi web terpangkas, proporsi tetap)
  components/     common, layout, articles, community
  contexts/       AuthContext, UIContext (toast & konfirmasi)
  data/           artikel & seed forum
  hooks/ pages/ (public, auth, member, shared) services/ types/ utils/
```
Kunci LocalStorage berversi: `menjaditangguh:v1:*`. Semua akses lewat `src/services/storageService.ts`.
Logo: `menjadi-tangguh-logo.png` adalah berkas asli; `menjadi-tangguh-logo-web.png` hanya memangkas margin transparan dan memperkecil ukuran (tanpa distorsi).
