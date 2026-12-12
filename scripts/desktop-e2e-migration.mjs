// Uji E2E ekspor/impor data pada aplikasi desktop HASIL PAKET.
//   npm run desktop:test:migration   (APP_PATH=... untuk menguji salinan lain)
import { _electron as electron } from 'playwright-core'
import { mkdtempSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir, homedir } from 'node:os'
import { join, resolve } from 'node:path'

const appPath = resolve(process.env.APP_PATH || 'release-desktop/mac-arm64/Menjadi Tangguh.app')
const exe = join(appPath, 'Contents/MacOS/Menjadi Tangguh')
const ORIGIN = 'app://menjadi-tangguh'
const work = mkdtempSync(join(tmpdir(), 'mt-mig-'))
const title = `Uji migrasi ${Date.now()}`
let pass = 0, fail = 0
const check = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`) }

async function launch(dataDir) {
  const app = await electron.launch({ executablePath: exe, args: [`--user-data-dir=${dataDir}`], env: { HOME: process.env.HOME, PATH: '/usr/bin:/bin', TMPDIR: process.env.TMPDIR } })
  const page = await app.firstWindow()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.waitForSelector('#root *', { timeout: 15000 })
  return { app, page, errors }
}
const quit = async ({ app }) => { const p = new Promise((r) => app.process().once('exit', (c) => r(c))); await app.evaluate(({ app }) => app.quit()); return Promise.race([p, new Promise((r) => setTimeout(() => r('timeout'), 15000))]) }
const login = async (page) => {
  await page.goto(`${ORIGIN}/app`)
  await page.waitForLoadState('domcontentloaded')
  if (/\/app$/.test(page.url()) && (await page.getByRole('heading', { name: 'Hot Threads' }).isVisible().catch(() => false))) return // sesi masih ada
  await page.goto(`${ORIGIN}/login`)
  await page.getByRole('button', { name: 'Isi otomatis' }).click()
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await page.waitForURL('**/app')
}
const appData = (page) => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('menjaditangguh:v1:') && !k.endsWith(':session')).sort().map((k) => [k, localStorage.getItem(k)])))
const threadTitles = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('menjaditangguh:v1:threads') || '[]').map((t) => t.title))
async function importFile(page, file) {
  await page.goto(`${ORIGIN}/app/profil`)
  await page.getByTestId('import-file').setInputFiles(file)
}

// ---------- A: data sumber (userData A) ----------
const dirA = join(work, 'A'), dirB = join(work, 'B'), dl = join(work, 'dl')
let A = await launch(dirA)
const appDataBase = await A.app.evaluate(({ app }) => app.getPath('appData'))
check('Basis lokasi data = ~/Library/Application Support (userData dikunci ke "Menjadi Tangguh")', appDataBase === join(homedir(), 'Library/Application Support'), appDataBase)
await login(A.page)
await A.page.goto(`${ORIGIN}/app/komunitas/baru`)
await A.page.fill('#title', title)
await A.page.selectOption('#category', { index: 1 })
await A.page.fill('#body', 'Diskusi untuk menguji ekspor dan impor data dari aplikasi desktop. Tanpa data pribadi.')
await A.page.getByRole('button', { name: 'Publikasikan' }).click()
await A.page.getByRole('heading', { level: 1, name: title }).waitFor()
await A.app.evaluate(({ session }, dir) => { session.defaultSession.on('will-download', (_e, item) => item.setSavePath(dir + '/' + item.getFilename())) }, dl)
await A.page.goto(`${ORIGIN}/app/profil`)
await A.page.getByRole('button', { name: /Ekspor data/ }).click()
let exported
for (let i = 0; i < 50 && !exported; i++) {
  await new Promise((r) => setTimeout(r, 200))
  try { const f = (await import('node:fs')).readdirSync(dl).find((n) => n.endsWith('.json')); if (f) exported = join(dl, f) } catch { /* belum ada */ }
}
check('Ekspor menghasilkan berkas .json', !!exported && existsSync(exported), exported ? exported.split('/').pop() : '')
const txt = readFileSync(exported, 'utf8'); const bk = JSON.parse(txt)
check('Berkas ekspor: format benar, memuat thread, TANPA sesi login', bk.format === 'menjaditangguh-backup' && bk.formatVersion === 1 && JSON.stringify(bk.entries.threads).includes(title) && !('session' in bk.entries))
check('Berkas ekspor memiliki checksum SHA-256', /^[0-9a-f]{64}$/.test(bk.checksum))
check('Tidak ada error renderer (A)', A.errors.length === 0, A.errors.join('|'))
check('Keluar mulus (A)', (await quit(A)) === 0)

// ---------- B: desktop "bersih" (data seed saja) ----------
let B = await launch(dirB)
await login(B.page)
check('Data tujuan awal: thread uji BELUM ada', !(await threadTitles(B.page)).includes(title))
const before = await appData(B.page)

// 1) Batal pada konfirmasi => tidak ada perubahan
await importFile(B.page, exported)
await B.page.getByRole('alertdialog').waitFor()
check('Konfirmasi eksplisit muncul sebelum mengganti data', (await B.page.getByRole('alertdialog').innerText()).includes('DIGANTI'))
await B.page.getByRole('button', { name: 'Batal' }).click()
await B.page.waitForTimeout(300)
check('Batal => data tidak berubah & tidak ada snapshot', JSON.stringify(await appData(B.page)) === JSON.stringify(before) && (await B.page.evaluate(() => localStorage.getItem('menjaditangguh-backup:before-import'))) === null)

// 2) Berkas tidak valid ditolak tanpa mengubah data
const bad = {
  'diubah (checksum salah)': JSON.stringify({ ...bk, entries: { ...bk.entries, threads: JSON.parse(JSON.stringify(bk.entries.threads).replace(title, 'DIRETAS')) } }),
  'format asing': JSON.stringify({ hello: 'world' }),
  'bukan JSON': 'ini bukan json {',
  'kunci tak dikenal': JSON.stringify({ ...bk, entries: { ...bk.entries, evil: [] } }),
  'terlalu besar': JSON.stringify({ pad: 'x'.repeat(4.2 * 1024 * 1024) }),
}
const expectMsg = { 'diubah (checksum salah)': /Checksum tidak cocok/, 'format asing': /yang dikenali/, 'bukan JSON': /bukan JSON/, 'kunci tak dikenal': /tidak dikenal/, 'terlalu besar': /terlalu besar/ }
for (const [name, content] of Object.entries(bad)) {
  const f = join(work, `bad-${name.replace(/\W+/g, '_')}.json`); writeFileSync(f, content)
  await importFile(B.page, f)
  const shown = await B.page.getByText(expectMsg[name]).first().waitFor({ timeout: 5000 }).then(() => true, () => false)
  const dialog = await B.page.getByRole('alertdialog').count()
  check(`Berkas ${name} ditolak dengan pesan jelas, tanpa dialog impor`, shown && dialog === 0)
}
check('Setelah semua penolakan, data tujuan tidak berubah', JSON.stringify(await appData(B.page)) === JSON.stringify(before))

// 3) Impor valid
await importFile(B.page, exported)
await B.page.getByRole('alertdialog').waitFor()
await B.page.getByRole('button', { name: 'Ganti data' }).click()
await B.page.waitForURL('**/login')
check('Impor valid: data diganti, thread dari berkas kini ada', (await threadTitles(B.page)).includes(title))
check('Impor: keluar dari akun (sesi tidak ikut diimpor)', (await B.page.evaluate(() => localStorage.getItem('menjaditangguh:v1:session'))) === null)
check('Impor: snapshot otomatis data sebelumnya tersimpan', (await B.page.evaluate(() => localStorage.getItem('menjaditangguh-backup:before-import'))) !== null)
await login(B.page)
check('Setelah impor: login dengan akun dari berkas berhasil', /\/app$/.test(B.page.url()))
check('Tidak ada error renderer (B)', B.errors.length === 0, B.errors.join('|'))
check('Keluar mulus (B)', (await quit(B)) === 0)

// 4) Data impor bertahan setelah buka ulang; lalu pulihkan snapshot
B = await launch(dirB)
check('Data hasil impor bertahan setelah aplikasi dibuka ulang', (await threadTitles(B.page)).includes(title))
await login(B.page)
await B.page.goto(`${ORIGIN}/app/profil`)
await B.page.getByRole('button', { name: /Pulihkan data sebelum impor/ }).click()
await B.page.getByRole('button', { name: 'Pulihkan', exact: true }).click()
await B.page.waitForURL('**/login')
check('Pemulihan snapshot mengembalikan data semula', !(await threadTitles(B.page)).includes(title) && JSON.stringify(await appData(B.page)) === JSON.stringify(before))
check('Keluar mulus (B, sesi 2)', (await quit(B)) === 0)

console.log(`\nHasil migrasi: ${pass} lulus, ${fail} gagal. Folder uji: ${work}`)
process.exit(fail ? 1 : 0)
