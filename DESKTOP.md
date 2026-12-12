# Menjadi Tangguh — Distribusi Desktop macOS (Apple Silicon)

Aplikasi web dibungkus **Electron** menjadi `Menjadi Tangguh.app` (arm64). Tidak ada backend: semua data di LocalStorage. Fungsi aplikasi web tidak diubah.

> **Prototipe internal v0.1.0:** distribusi terkendali tanpa Apple Developer Account. Alur Developer ID/notarisasi di bawah **ditunda** dan hanya relevan bila kelak ada akun Apple Developer.

> **STATUS RILIS: BELUM siap produksi.** Paket sudah bisa dibangun dan lulus uji otomatis, tetapi **belum ditandatangani Developer ID dan belum dinotarisasi** (tidak ada sertifikat/kredensial Apple di mesin ini). Lihat §7 untuk blocker.

## 1. Panduan administrator (tanpa Terminal, tanpa Node.js/npm)
1. Unduh `Menjadi-Tangguh-arm64.dmg`.
2. Buka DMG, seret **Menjadi Tangguh** ke folder **Applications**, lalu eject DMG.
3. Buka **Menjadi Tangguh** dari Applications/Launchpad.

Akun demo: `demo@menjaditangguh.id` / `Demo1234!`.

**Selama build masih belum bertanda tangan Developer ID** (kondisi saat ini), macOS menolak membuka aplikasi hasil unduhan. Cara membukanya (cukup sekali): coba buka aplikasi → tutup peringatan → **Pengaturan Sistem → Privasi & Keamanan** → gulir ke bawah → **Tetap Buka** pada Menjadi Tangguh → **Buka**. (Pada macOS 15 ke atas klik-kanan → Open saja tidak cukup.) Langkah ini berasal dari perilaku Gatekeeper yang terdokumentasi Apple; **belum saya coba lewat UI** pada unduhan berkarantina — yang saya uji hanyalah `spctl` yang menyatakan build ini *rejected*. Setelah build ditandatangani & dinotarisasi (§4), langkah ini tidak diperlukan.

**Data & pembaruan.** Data tersimpan di `~/Library/Application Support/Menjadi Tangguh/`. Menimpa `.app` dengan versi baru tidak menghapus data; menghapus `.app` pun tidak menghapus data (hapus folder tadi untuk benar-benar bersih). Atur ulang data demo: **Profil → Atur ulang data demo**.

**Memindahkan data dari browser (Chrome) ke aplikasi desktop** — lihat §5. Ringkas: di browser buka **Profil → Ekspor data**, lalu di aplikasi desktop **Profil → Impor data…** dan konfirmasi. Impor mengganti seluruh data desktop (cadangan otomatis dibuat dan dapat dipulihkan).

## 2. Pengembang: membangun rilis
Kebutuhan: macOS, Node.js LTS, internet (unduh Electron pada build pertama).
```
npm install
npm run desktop:dist             # typecheck+build -> release-desktop/Menjadi-Tangguh-arm64.{dmg,zip} (ad-hoc, BUKAN rilis)
npm run desktop:test             # 29 pemeriksaan E2E terhadap .app hasil paket
npm run desktop:test:migration   # 24 pemeriksaan ekspor/impor data
npm run desktop:preflight        # cek prasyarat signing+notarisasi (tidak membuat apa pun)
npm run desktop:release          # RILIS: preflight -> sign -> notarisasi -> staple -> verifikasi
npm run desktop:verify-release   # verifikasi signing/notarisasi/Gatekeeper atas artefak di release-desktop/
```
Uji dapat diarahkan ke salinan lain: `APP_PATH="/path/Menjadi Tangguh.app" npm run desktop:test`. Ikon: `build/icon.icns` (sumber `build/icon-1024.png`, dibuat dengan `scripts/make-icon.swift` + `iconutil`). Naikkan `version` di `package.json` tiap rilis.

Desain: `electron/main.cjs` memuat `dist/` lewat `app://menjadi-tangguh/` (bukan `file://`, agar `BrowserRouter` dan refresh rute dalam bekerja). `contextIsolation`+`sandbox`, tanpa `nodeIntegration`, tanpa preload/IPC, CSP ketat, DevTools mati di build paket, navigasi luar diblokir dan dibuka di browser sistem, semua permintaan izin ditolak, satu instans. Paket hanya berisi `dist/`, `electron/main.cjs`, `package.json`.

**Jangan ubah** scheme/host (`app://menjadi-tangguh`) dan prefix kunci `menjaditangguh:v1:`: origin menentukan lokasi LocalStorage.

## 3. Bundle identifier: `id.menjaditangguh.desktop`
Nilai ini **asumsi saya**, belum dikonfirmasi pemilik produk, dan **tidak saya ubah**. Implikasi:
- **Identitas aplikasi bagi macOS**: dipakai pada tanda tangan kode, catatan notarisasi, LaunchServices (pin Dock, "buka dengan", login item), Saved Application State, cache, dan izin privasi (TCC; aplikasi ini tidak meminta izin apa pun).
- **Mengubahnya setelah rilis** membuat macOS menganggapnya aplikasi lain (pin Dock hilang, kemungkinan duplikat di Launchpad bila dua versi terpasang, state jendela hilang) dan memutus kontinuitas auto-update bila kelak ditambahkan. **Mengubahnya sebelum rilis pertama tidak berdampak apa pun.**
- **Tidak memengaruhi data pengguna**: lokasi data dikunci eksplisit ke `~/Library/Application Support/Menjadi Tangguh` di `main.cjs`, dan LocalStorage ditentukan oleh origin `app://menjadi-tangguh`, bukan bundle ID. (Terverifikasi pada build v0.1.0: peluncuran tanpa `--user-data-dir` memakai `~/Library/Application Support/Menjadi Tangguh`; akibatnya folder itu kini ada di mesin pengembang.)
- Konvensi reverse-DNS mengandaikan Anda **menguasai domain `menjaditangguh.id`**; saya tidak bisa memverifikasinya. **Keputusan yang dibutuhkan: konfirmasi atau ganti ID ini sebelum rilis pertama** (ubah `appId` di `electron-builder.config.cjs`).

## 4. Tanda tangan Developer ID & notarisasi

**Status: tidak dapat dijalankan di sini — blocker.** Pada mesin ini: 0 identity code-signing di Keychain, tidak ada variabel `CSC_*`/`APPLE_*`. `xcrun notarytool` dan `stapler` tersedia. Tidak ada sertifikat/kredensial yang dibuat atau diminta.

**Hasil audit konfigurasi** (`electron-builder.config.cjs`, `scripts/release*.mjs`):
- Mode rilis diaktifkan hanya lewat `desktop:release`; build biasa memakai tanda tangan ad-hoc tanpa Hardened Runtime (kombinasi ad-hoc + Hardened Runtime dapat gagal diluncurkan).
- `forceCodeSigning` aktif pada mode rilis: **diuji** — tanpa sertifikat, electron-builder gagal (tidak diam-diam menghasilkan build tak bertanda tangan).
- Temuan penting: di electron-builder 26 opsi `notarize` hanya bisa *menonaktifkan*; notarisasi berjalan **hanya jika** variabel kredensial ada, dan bila tidak ada builder hanya memberi peringatan lalu lanjut. Karena itu `desktop:release` selalu menjalankan **preflight** lebih dulu dan berhenti bila kredensial tidak lengkap. **Diuji**: preflight menolak dengan daftar prasyarat yang kurang dan `desktop:release` berhenti sebelum build.
- electron-builder hanya menotarisasi `.app`; **DMG** ditandatangani, dinotarisasi, dan di-staple oleh `scripts/release.mjs` (opsi `dmg.sign` bawaan builder sengaja tidak dipakai karena dokumentasinya memperingatkan konflik dengan notarisasi). ZIP berisi `.app` yang sudah ter-staple.
- `scripts/release-verify.mjs` hanya lulus bila: `codesign --verify --deep --strict`, Authority *Developer ID Application*, TeamIdentifier terisi, Hardened Runtime, secure timestamp, `stapler validate`, dan `spctl` menyatakan **accepted / source=Notarized Developer ID** — untuk `.app`, DMG, dan `.app` hasil ekstrak ZIP. **Diuji secara negatif**: pada build ad-hoc saat ini ia melaporkan 15 kegagalan dan exit 1 (tidak ada false-pass).
- **Belum teruji secara positif**: alur sukses (penandatanganan DMG, `notarytool submit`, `stapler`, verifikasi lulus) belum pernah dijalankan dengan sertifikat nyata. Perlakukan sebagai belum terbukti sampai dijalankan sekali dan `desktop:verify-release` lulus.

**Prasyarat (disiapkan pemilik akun Apple Developer):**
1. Apple Developer Program aktif, sertifikat **Developer ID Application** terpasang di Keychain mesin build (atau `CSC_LINK` + `CSC_KEY_PASSWORD`; mode ini membutuhkan penandatanganan DMG manual).
2. Kredensial notarisasi — pilih satu, lebih disukai yang tanpa password di argumen proses:
   - `APPLE_KEYCHAIN_PROFILE` (dibuat sekali: `xcrun notarytool store-credentials "mt-notary"`, lalu `export APPLE_KEYCHAIN_PROFILE=mt-notary`), atau
   - `APPLE_API_KEY` (path `.p8`) + `APPLE_API_KEY_ID` + `APPLE_API_ISSUER`, atau
   - `APPLE_ID` + `APPLE_APP_SPECIFIC_PASSWORD` + `APPLE_TEAM_ID`.
3. Jangan menaruh kredensial di repo atau di chat.

**Prosedur:** `npm run desktop:preflight` (harus semua OK) → `npm run desktop:release` → pastikan baris akhir "Semua pemeriksaan distribusi lulus". Rilis baru boleh dianggap siap bila `desktop:verify-release` lulus **dan** uji instalasi pada Mac lain (§6) berhasil.

## 5. Migrasi data browser → desktop

**Penilaian.** Data di Chrome (`http://localhost:5173`) berada pada origin berbeda dari desktop (`app://menjadi-tangguh`), sehingga tidak ikut berpindah otomatis. Membaca langsung folder LevelDB Chrome dinilai **tidak aman/rapuh** (terkunci saat Chrome berjalan, format internal, risiko merusak profil). Dipilih mekanisme **ekspor/impor eksplisit** di dalam aplikasi (`src/services/backupService.ts`, kartu "Cadangan & pindah data" di halaman Profil; berfungsi di web maupun desktop):
- **Ekspor**: berkas JSON bertanda format/versi + checksum SHA-256; hanya kunci `menjaditangguh:v1:*`; **sesi login tidak diekspor**.
- **Impor**: berkas divalidasi ketat (maks 4 MB, JSON valid, format & versi, hanya kunci yang diizinkan, bentuk data, checksum) **sebelum** menyentuh data. Lalu dialog konfirmasi menampilkan ringkasan dan menyatakan bahwa data akan **diganti**. Tidak pernah menimpa otomatis; tidak ada mode "gabung" (risiko bentrok ID).
- **Cadangan**: sebelum mengganti, snapshot data saat ini disimpan di aplikasi (kunci `menjaditangguh-backup:before-import`, di luar prefix sehingga tidak terhapus oleh "Atur ulang data demo"). Bila penulisan gagal, data dikembalikan otomatis (rollback). Tombol **Pulihkan data sebelum impor** mengembalikan snapshot. Hanya satu snapshot (impor berikutnya menggantinya).
- Origin dan prefix kunci tidak diubah.

**Peringatan sensitivitas.** Berkas ekspor **tidak dienkripsi** dan memuat akun (email, hash password demo) serta isi percakapan konsultasi. Simpan aman, jangan dibagikan; sesuai UU PDP, pemrosesan data pribadi pengguna nyata memerlukan dasar hukum yang sah (nomor pasal: konfirmasi ke tim legal/compliance). Prototipe ini hanya untuk data demo.

**Keterbatasan.** Versi web lama (build sebelum fitur ini) tidak punya tombol ekspor — jalankan build terbaru di Chrome (`npm run dev`) pada browser yang sama untuk mengekspor. Satu snapshot saja. Pemilihan lokasi simpan ekspor memakai dialog bawaan sistem. Uji otomatis (24 pemeriksaan) mencakup ekspor, impor valid, batal, 5 jenis berkas tidak valid, snapshot, pemulihan, dan persistensi setelah buka ulang.

## 6. Matriks verifikasi (12 Des 2026)
**A. Terverifikasi pada mesin pengembangan ini** (Apple M2 Pro, macOS 26.2). Matriks ini berasal dari build 1.0.0 yang sudah digantikan:
- Typecheck lulus; build Vite berhasil; DMG & ZIP arm64 dihasilkan; checksum DMG valid (`hdiutil verify`).
- Semua biner Mach-O arm64; `codesign --verify --deep --strict` lulus (tanda tangan **ad-hoc**); isi paket hanya `dist/`, `electron/`, `package.json`.
- `desktop:test` **29/29** dan `desktop:test:migration` **24/24** lulus pada: `.app` hasil build, salinan `.app` dari DMG, dan `.app` hasil ekstrak ZIP; dijalankan dengan `PATH` tanpa node/npm.
- Persistensi data setelah keluar-mulus lalu buka ulang (sesi login, thread, jawaban, upvote, data impor).
- Alur instalasi DMG: DMG dibuka di Finder; jendela 540×380, ikon aplikasi (140,190) dan tautan Applications (400,190) sesuai konfigurasi; tangkapan layar menunjukkan tata letak benar. Penyalinan `.app` dari volume DMG ke folder lain lalu dijalankan: berhasil. (Penyalinan dilakukan ke folder sementara, **bukan** ke `/Applications` asli.)
- Jendela: ukuran awal 1280×820, minimum 480×600 dipaksa, tampilan responsif pada ukuran minimum, menu (Tentang/Edit/Tampilan/Jendela), tutup jendela → proses tetap hidup, `activate` → jendela baru, ⌘Q → exit 0.
- Ikon: margin transparan (tidak berbentuk kotak putih), merek sesuai logo. Judul jendela "Menjadi Tangguh".
- Uji negatif rilis: preflight menolak; `desktop:release` berhenti di preflight; `forceCodeSigning` menggagalkan build tanpa sertifikat; `desktop:verify-release` gagal (15) pada build ad-hoc; `spctl` menyatakan *rejected* untuk build ad-hoc berkarantina.

**B. Terverifikasi pada instalasi macOS yang bersih: TIDAK ADA.** Tidak tersedia. Bukti pendukung terbatas (bukan pengganti): tidak ada dylib non-sistem selain framework Electron, tidak ada runtime `node` terpisah, lulus uji dengan `PATH` minimal.

**C. Terverifikasi pada Mac M1 fisik: TIDAK ADA.** Mesin uji adalah **Apple M2 Pro** (arm64), bukan M1 dan bukan mesin bersih.

**D. Tidak terverifikasi / tidak dilakukan:** tanda tangan Developer ID; notarisasi; staple; penerimaan Gatekeeper pasca-notarisasi; alur sukses `desktop:release`; langkah "Tetap Buka" lewat UI pada unduhan berkarantina; penampakan ikon di Dock/Launchpad secara langsung (tidak diambil tangkapan layar agar tidak merekam layar pengguna); restart macOS (hanya keluar-mulus + buka ulang; penutupan paksa dapat kehilangan tulisan terakhir LocalStorage); (peluncuran tanpa `--user-data-dir` kini sudah diuji pada build v0.1.0: lokasi data bawaan terbukti benar; lihat laporan verifikasi); macOS selain 26.2 (minimum yang dideklarasikan 13.0, tidak diuji); Mac Intel (tidak didukung); auto-update (tidak ada).
Catatan lain: uji "92 pemeriksaan Chrome" dan responsif 375/768/1440 tidak ada di repositori ini sehingga tidak dijalankan ulang; `npm audit` melaporkan 12 temuan pada tooling build (tidak ikut terkirim); folder `release/` dan `dist-portable/` sisa percobaan awal belum dihapus (menunggu dihapus manual).

## 7. Blocker rilis yang tersisa
1. **Sertifikat Developer ID + kredensial notarisasi** belum ada → build belum ditandatangani/ternotarisasi; Gatekeeper menolak pada Mac lain tanpa langkah manual "Tetap Buka".
2. **Alur `desktop:release` belum pernah sukses** end-to-end; jalankan sekali lalu pastikan `desktop:verify-release` lulus.
3. **Konfirmasi bundle ID** (`id.menjaditangguh.desktop`) dan kepemilikan domain sebelum rilis pertama.
4. **Uji pada Mac bersih (tanpa Node.js, instalasi macOS baru/akun baru) dan pada M1 fisik**: unduh → buka DMG → seret → buka → login → buat thread → keluar → buka ulang.
5. Keputusan kebijakan: peninjauan privasi/UU PDP oleh tim legal/compliance sebelum dipakai pengguna nyata (aplikasi ini prototipe demo dengan autentikasi LocalStorage yang tidak aman untuk produksi). Terkait ISO 27001:2022: pengelolaan sertifikat/kunci penandatanganan berkaitan dengan kontrol kriptografi (Annex A 8.24) dan pengendalian rilis; nomor kontrol pasti perlu dikonfirmasi ke tim GRC.

**Rilis ini TIDAK boleh dinyatakan siap produksi** sampai butir 1–4 selesai dan terverifikasi.
