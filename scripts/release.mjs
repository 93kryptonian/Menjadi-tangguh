// Alur rilis bertanda tangan + notarisasi:  npm run desktop:release
// preflight -> build (app ditandatangani Developer ID + dinotarisasi + staple oleh electron-builder)
// -> tanda tangan DMG -> notarisasi DMG -> staple DMG -> verifikasi penuh.
// Berhenti pada langkah pertama yang gagal; tidak pernah menyatakan sukses tanpa verifikasi.
import { spawnSync } from 'node:child_process'
import { findDeveloperId, notaryAuth, sh } from './lib/release-common.mjs'

const step = (title, cmd, args, env = {}) => {
  console.log(`\n=== ${title} ===`)
  const r = spawnSync(cmd, args, { stdio: 'inherit', env: { ...process.env, ...env } })
  if (r.status !== 0) { console.error(`\nBERHENTI di langkah: ${title}`); process.exit(r.status || 1) }
}

step('Preflight prasyarat', 'node', ['scripts/release-preflight.mjs'])
step('Build + tanda tangan app + notarisasi app', 'npm', ['run', 'desktop:dist'], { MT_SIGN: '1', MT_NOTARIZE: '1' })

const dmg = 'release-desktop/Menjadi-Tangguh-arm64.dmg'
const id = findDeveloperId() // bila memakai CSC_LINK saja, tanda tangan DMG harus dilakukan manual (lihat DESKTOP.md)
if (!id) { console.error('Identity Developer ID tidak ada di Keychain (mode CSC_LINK): tanda tangan & notarisasi DMG harus dilakukan manual. Lihat DESKTOP.md §5.'); process.exit(1) }
step('Tanda tangan DMG', 'codesign', ['--sign', id, '--timestamp', dmg])

console.log('\n=== Notarisasi DMG (mengunggah ke Apple, menunggu hasil) ===')
const auth = notaryAuth()
const sub = sh('xcrun', ['notarytool', 'submit', dmg, ...auth.args, '--wait', '--output-format', 'json'])
console.log(sub.out.replace(/"password"\s*:\s*"[^"]*"/g, '"password":"***"'))
if (sub.code !== 0 || !/"status"\s*:\s*"Accepted"/.test(sub.out)) { console.error('Notarisasi DMG TIDAK diterima. Cek log: xcrun notarytool log <submission-id> ...'); process.exit(1) }
step('Staple DMG', 'xcrun', ['stapler', 'staple', dmg])
step('Verifikasi distribusi', 'node', ['scripts/release-verify.mjs'])
console.log('\nSelesai: seluruh pemeriksaan distribusi lulus.')
