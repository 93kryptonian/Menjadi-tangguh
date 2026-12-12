// Konfigurasi electron-builder untuk macOS Apple Silicon (arm64).
//
//   npm run desktop:dist                      -> build TANPA tanda tangan Developer ID (ad-hoc)
//   npm run desktop:release                   -> alur rilis lengkap (preflight, sign, notarisasi, staple, verifikasi), lihat DESKTOP.md
//   (MT_SIGN/MT_NOTARIZE dipasang oleh scripts/release.mjs; notarisasi hanya aktif bila kredensial APPLE_* ada,
//    karena itu SELALU jalankan lewat desktop:release yang menjalankan preflight lebih dulu)
//
// Kredensial TIDAK disimpan di repo. Sertifikat diambil dari Keychain (atau CSC_LINK/CSC_KEY_PASSWORD),
// dan notarisasi memakai APPLE_API_KEY/APPLE_API_KEY_ID/APPLE_API_ISSUER atau APPLE_ID/APPLE_APP_SPECIFIC_PASSWORD/APPLE_TEAM_ID.
const sign = process.env.MT_SIGN === '1'
const notarize = sign && process.env.MT_NOTARIZE === '1'

module.exports = {
  appId: 'id.menjaditangguh.desktop', // bundle identifier; jangan diubah setelah dirilis
  productName: 'Menjadi Tangguh',
  copyright: 'Internal Prototype v0.1.0 — bukan rilis publik; tidak dinotarisasi Apple',
  artifactName: 'Menjadi-Tangguh-${arch}.${ext}',
  directories: { output: 'release-desktop', buildResources: 'build' },
  // Hanya berkas yang dibutuhkan saat runtime: tanpa src/, node_modules, source map, dokumen, presentasi.
  files: ['electron/**/*', 'dist/**/*', 'package.json', '!**/*.map', '!**/.DS_Store'],
  // Bila MT_SIGN=1 tetapi tidak ada sertifikat, gagalkan build (jangan diam-diam menghasilkan build tak bertanda tangan).
  forceCodeSigning: sign,
  asar: true,
  electronLanguages: ['en', 'id'],
  compression: 'normal',
  mac: {
    target: [{ target: 'dmg', arch: ['arm64'] }, { target: 'zip', arch: ['arm64'] }],
    category: 'public.app-category.lifestyle',
    icon: 'build/icon.icns',
    // Hardened Runtime wajib untuk notarisasi; pada tanda tangan ad-hoc justru bisa menggagalkan peluncuran
    // (validasi library), jadi hanya diaktifkan untuk build bertanda tangan Developer ID.
    hardenedRuntime: sign,
    gatekeeperAssess: false,
    entitlements: 'build/entitlements.mac.plist',
    entitlementsInherit: 'build/entitlements.mac.plist',
    // Tanpa MT_SIGN: tanda tangan ad-hoc ('-') agar biner arm64 valid; BUKAN Developer ID.
    identity: sign ? undefined : '-',
    notarize: notarize,
  },
  dmg: {
    title: 'Menjadi Tangguh',
    icon: 'build/icon.icns',
    window: { width: 540, height: 380 },
    contents: [
      { x: 140, y: 190, type: 'file' },
      { x: 400, y: 190, type: 'link', path: '/Applications' },
    ],
  },
}
