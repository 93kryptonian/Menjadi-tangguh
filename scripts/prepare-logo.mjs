// CATATAN: skrip opsional. Jalankan "npm i --no-save sharp" dulu bila ingin membuat ulang aset ini.
// Memangkas margin transparan logo resmi & membuat versi web (proporsi asli tetap, tanpa distorsi).
import sharp from 'sharp'
const src = 'src/assets/brand/menjadi-tangguh-logo.png'
const out = 'src/assets/brand/menjadi-tangguh-logo-web.png'
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
let minX = info.width, minY = info.height, maxX = 0, maxY = 0
for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
  const a = data[(y * info.width + x) * 4 + 3]
  if (a > 8) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y }
}
console.log('bbox', minX, minY, maxX, maxY)
await sharp(src).extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
  .resize({ width: 1400 }).png({ compressionLevel: 9 }).toFile(out)
console.log(await sharp(out).metadata().then(m => `${m.width}x${m.height} alpha=${m.hasAlpha}`))
