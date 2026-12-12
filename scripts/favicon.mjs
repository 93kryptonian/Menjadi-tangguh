// CATATAN: skrip opsional. Jalankan "npm i --no-save sharp" dulu bila ingin membuat ulang aset ini.
import sharp from 'sharp'
// Favicon: potongan lingkaran logo resmi (bagian ikon saja), tanpa redraw.
const src = 'src/assets/brand/menjadi-tangguh-logo-web.png'
const m = await sharp(src).metadata()
const size = Math.round(m.height)
await sharp(src).extract({ left: 0, top: 0, width: size, height: size }).resize(128, 128).png().toFile('public/favicon.png')
console.log('favicon ok')
