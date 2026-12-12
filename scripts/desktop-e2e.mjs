// Uji E2E aplikasi desktop HASIL PAKET (bukan dev server).
//   npm run desktop:test                       -> menguji release-desktop/mac-arm64/Menjadi Tangguh.app
//   APP_PATH="/path/Menjadi Tangguh.app" npm run desktop:test   -> menguji salinan lain (mis. dari DMG/ZIP)
// Memakai userData sementara (data asli pengguna tidak tersentuh) dan PATH minimal (tanpa Node global).
import { _electron as electron } from 'playwright-core'
import { mkdtempSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'

const appPath = resolve(process.env.APP_PATH || 'release-desktop/mac-arm64/Menjadi Tangguh.app')
const exe = join(appPath, 'Contents/MacOS/Menjadi Tangguh')
if (!existsSync(exe)) { console.error('Biner tidak ditemukan:', exe); process.exit(2) }

const SAFE_PATH = '/usr/bin:/bin:/usr/sbin:/sbin'
const userData = mkdtempSync(join(tmpdir(), 'mt-e2e-'))
const ORIGIN = 'app://menjadi-tangguh'
const title = `Uji E2E desktop ${Date.now()}`
let pass = 0, fail = 0
const check = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`) }

async function launch() {
  const env = { HOME: process.env.HOME, PATH: SAFE_PATH, TMPDIR: process.env.TMPDIR }
  const app = await electron.launch({ executablePath: exe, args: [`--user-data-dir=${userData}`], env })
  const stderr = []
  app.process().stderr.on('data', (d) => stderr.push(String(d)))
  const page = await app.firstWindow()
  const errors = []
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text()) })
  await page.waitForLoadState('domcontentloaded')
  return { app, page, errors, stderr }
}
async function quit({ app }) {
  const exited = new Promise((r) => app.process().once('exit', (code, sig) => r({ code, sig })))
  await app.evaluate(({ app }) => app.quit())
  return Promise.race([exited, new Promise((r) => setTimeout(() => r({ code: 'timeout' }), 15000))])
}

// ---------- Prasyarat ----------
let nodeOnPath = true
try { execFileSync('/usr/bin/env', ['-i', `PATH=${SAFE_PATH}`, 'which', 'node'], { stdio: 'pipe' }) } catch { nodeOnPath = false }
check('Lingkungan uji: node/npm TIDAK ada di PATH minimal', !nodeOnPath)
const arch = execFileSync('/usr/bin/file', [exe]).toString()
check('Biner utama adalah Mach-O arm64', /Mach-O 64-bit executable arm64/.test(arch))

// ---------- Sesi 1: pemakaian ----------
let s = await launch()
let { app, page } = s
await page.waitForSelector('#root *', { timeout: 15000 })
check('Aplikasi terbuka & memuat build produksi (origin app://)', page.url().startsWith(ORIGIN + '/'), page.url())
check('Judul jendela benar', (await page.title()).startsWith('Menjadi Tangguh'), await page.title())
check('Hanya 1 jendela', app.windows().length === 1)

const prefs = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences())
check('Keamanan: contextIsolation=true, nodeIntegration=false, sandbox=true',
  prefs.contextIsolation === true && prefs.nodeIntegration === false && prefs.sandbox === true, JSON.stringify({ ci: prefs.contextIsolation, ni: prefs.nodeIntegration, sb: prefs.sandbox }))
check('Renderer tidak punya akses require/process', await page.evaluate(() => typeof require === 'undefined' && typeof process === 'undefined'))
const hdr = await page.evaluate(async () => (await fetch('/')).headers.get('content-security-policy'))
check('CSP terpasang pada respons', !!hdr && hdr.includes("default-src 'self'") && hdr.includes("object-src 'none'"))
const leak = await page.evaluate(async () => {
  const r = {}
  for (const p of ['/package.json', '/electron/main.cjs', '/../package.json', '/%2e%2e/package.json', '/assets/../../package.json']) r[p] = (await fetch(p)).status
  return r
})
s.errors.length = 0 // 404 di atas disengaja (probe), bukan error aplikasi
check('Berkas di luar dist/ tidak dapat diakses', Object.values(leak).every((c) => c === 404 || c === 403), JSON.stringify(leak))

// Navigasi utama
await page.locator('header a[href="/artikel"]').first().click()
await page.waitForURL('**/artikel')
await page.locator('a[href^="/artikel/"]').first().click()
await page.waitForURL(/\/artikel\/.+/)
check('Navigasi: daftar artikel -> detail artikel', (await page.locator('h1').first().innerText()).length > 3)
await page.reload()
check('Refresh pada rute dalam (SPA fallback) tetap menampilkan halaman', (await page.locator('h1').count()) > 0 && /\/artikel\/.+/.test(page.url()))
await page.goBack()
await page.locator('header a[href="/komunitas"]').first().click()
await page.waitForURL('**/komunitas')
await page.locator('a[href^="/komunitas/"]').first().waitFor({ timeout: 10000 }).catch(() => {})
check('Navigasi: Komunitas publik', (await page.locator('a[href^="/komunitas/"]').count()) > 0)

// Autentikasi
await page.locator('header a[href="/login"]').first().click()
await page.waitForURL('**/login')
await page.getByRole('button', { name: 'Isi otomatis' }).click()
await page.getByRole('button', { name: 'Masuk', exact: true }).click()
await page.waitForURL('**/app')
check('Login akun demo -> Dashboard', /Halo|Selamat|!/.test(await page.locator('h1').first().innerText()), await page.locator('h1').first().innerText())
check('Dashboard menampilkan Hot Threads', await page.getByRole('heading', { name: 'Hot Threads' }).isVisible())

// Forum
await page.goto(`${ORIGIN}/app/komunitas/baru`)
await page.fill('#title', title)
await page.selectOption('#category', { index: 1 })
await page.fill('#body', 'Ini diskusi uji otomatis dari aplikasi desktop. Tidak berisi data pribadi apa pun, hanya memastikan forum berfungsi.')
await page.getByRole('button', { name: 'Publikasikan' }).click()
await page.waitForURL(/\/app\/komunitas\/(?!baru).+/)
const created = await page.getByRole('heading', { level: 1, name: title }).waitFor({ timeout: 10000 }).then(() => true, () => false)
check('Forum: buat thread', created, created ? '' : `url=${page.url()} h1=${await page.locator('h1').first().innerText().catch(() => '?')}`)
await page.fill('#answer-body', 'Jawaban uji otomatis: terima kasih sudah berbagi, kamu tidak sendirian.')
await page.getByRole('button', { name: /Kirim|Jawab|Publikasikan/ }).last().click()
await page.getByText('Jawaban uji otomatis').first().waitFor()
check('Forum: kirim jawaban', (await page.getByRole('heading', { name: /1 Jawaban/ }).count()) === 1)
const up = page.getByLabel('Upvote jawaban').first()
await up.click()
check('Forum: upvote jawaban', (await up.getAttribute('aria-pressed')) === 'true')
const threadUrl = page.url()

// Tautan luar & jendela baru -> browser sistem, bukan jendela Electron
await app.evaluate(({ shell }) => { globalThis.__opened = []; shell.openExternal = (u) => { globalThis.__opened.push(u); return Promise.resolve() } })
await page.evaluate(() => { window.open('https://example.com/a'); location.href = 'https://example.org/b' })
await page.waitForTimeout(800)
const opened = await app.evaluate(() => globalThis.__opened)
check('Tautan luar diteruskan ke browser sistem', opened.includes('https://example.com/a') && opened.includes('https://example.org/b'), JSON.stringify(opened))
check('Navigasi tak sah diblokir & tidak ada jendela baru', page.url() === threadUrl && app.windows().length === 1)

const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('menjaditangguh:')))
check('LocalStorage terisi (kunci menjaditangguh:v1:*)', keys.length > 0, `${keys.length} kunci`)
check('Tidak ada error renderer (sesi 1)', s.errors.length === 0, s.errors.join(' | '))
let ex = await quit(s)
check('Aplikasi keluar dengan mulus (sesi 1)', ex.code === 0, JSON.stringify(ex))

// ---------- Sesi 2: persistensi setelah tutup-buka ----------
s = await launch(); ({ app, page } = s)
await page.waitForSelector('#root *', { timeout: 15000 })
await page.goto(`${ORIGIN}/app`)
await page.waitForLoadState('domcontentloaded')
check('Persistensi: sesi login bertahan setelah aplikasi dibuka ulang', page.url() === `${ORIGIN}/app` && (await page.getByRole('heading', { name: 'Hot Threads' }).isVisible()))
await page.goto(threadUrl)
await page.getByRole('heading', { name: title }).waitFor({ timeout: 10000 })
check('Persistensi: thread buatan sendiri masih ada', true)
check('Persistensi: jawaban & upvote masih ada', (await page.getByText('Jawaban uji otomatis').count()) > 0 && (await page.getByLabel('Upvote jawaban').first().getAttribute('aria-pressed')) === 'true')
// Logout lalu cek bahwa rute member terlindungi
await page.goto(`${ORIGIN}/app`)
await page.getByRole('button', { name: 'Keluar' }).first().click()
await page.getByRole('button', { name: 'Keluar' }).last().click()
await page.waitForTimeout(500)
await page.goto(`${ORIGIN}/app/profil`)
await page.waitForTimeout(500)
check('Logout: rute member terlindungi kembali ke login', /\/login/.test(page.url()), page.url())
check('Tidak ada error renderer (sesi 2)', s.errors.length === 0, s.errors.join(' | '))
ex = await quit(s)
check('Aplikasi keluar dengan mulus (sesi 2)', ex.code === 0, JSON.stringify(ex))

const noise = s.stderr.join('').split('\n').filter((l) => /error|fatal|crash/i.test(l))
check('Tidak ada error kritis di proses utama (stderr)', noise.length === 0, noise.slice(0, 3).join(' | '))

console.log(`\nHasil: ${pass} lulus, ${fail} gagal. userData uji: ${userData}`)
process.exit(fail ? 1 : 0)
