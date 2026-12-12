// Pemeriksaan prasyarat rilis bertanda tangan + notarisasi. Tidak membuat/mengirim apa pun ke Apple,
// kecuali `notarytool history` (hanya-baca) untuk memvalidasi kredensial bila modenya mendukung.
// Keluar dengan kode 1 bila ada prasyarat yang belum terpenuhi.
import { findDeveloperId, notaryAuth, sh } from './lib/release-common.mjs'

const results = []
const add = (name, ok, detail) => results.push({ name, ok, detail })

add('Berjalan di macOS', process.platform === 'darwin', process.platform)
const id = findDeveloperId()
const hasCsc = !!process.env.CSC_LINK
add('Sertifikat "Developer ID Application" tersedia (Keychain atau CSC_LINK)', !!id || hasCsc,
  id ? id.replace(/\(([A-Z0-9]{10})\)/, '(TeamID tersembunyi)') : hasCsc ? 'via CSC_LINK (tidak divalidasi)' : 'tidak ditemukan di Keychain; CSC_LINK kosong')
if (hasCsc && !process.env.CSC_KEY_PASSWORD) add('CSC_KEY_PASSWORD diset bersama CSC_LINK', false, 'kosong')
add('xcrun notarytool tersedia', sh('xcrun', ['--find', 'notarytool']).code === 0, 'Xcode Command Line Tools')
add('xcrun stapler tersedia', sh('xcrun', ['--find', 'stapler']).code === 0, 'Xcode Command Line Tools')

const auth = notaryAuth()
add('Kredensial notarisasi lengkap (salah satu dari 3 mode)', !!auth, auth ? auth.mode : 'tidak ada: set APPLE_API_KEY+APPLE_API_KEY_ID+APPLE_API_ISSUER, atau APPLE_KEYCHAIN_PROFILE, atau APPLE_ID+APPLE_APP_SPECIFIC_PASSWORD+APPLE_TEAM_ID')
if (auth?.liveCheck) {
  const r = sh('xcrun', ['notarytool', 'history', ...auth.args, '--output-format', 'json'])
  add('Kredensial notarisasi diterima Apple (notarytool history, hanya-baca)', r.code === 0, r.code === 0 ? 'ok' : 'ditolak/gagal; periksa kredensial & koneksi')
} else if (auth) add('Validasi langsung kredensial', true, 'dilewati untuk mode Apple ID (password tidak dilempar ke argumen proses); mode API key/keychain profile lebih disarankan')

console.log('Preflight rilis Menjadi Tangguh\n')
for (const r of results) console.log(`${r.ok ? 'OK     ' : 'KURANG '} ${r.name}${r.detail ? '  — ' + r.detail : ''}`)
const bad = results.filter((r) => !r.ok)
if (bad.length) { console.log(`\nBELUM SIAP: ${bad.length} prasyarat belum terpenuhi. Build bertanda tangan/notarisasi TIDAK dijalankan. Lihat DESKTOP.md §5.`); process.exit(1) }
console.log('\nSemua prasyarat terpenuhi.')
