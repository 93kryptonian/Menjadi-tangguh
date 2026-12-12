'use strict'
// Proses utama Electron untuk "Menjadi Tangguh".
// Memuat hasil build Vite (dist/) lewat protokol lokal app://, tanpa server dev,
// tanpa Node.js eksternal, dan tanpa akses jaringan.

const { app, BrowserWindow, Menu, protocol, net, shell, session, dialog } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

const APP_NAME = 'Menjadi Tangguh'
const SCHEME = 'app'
// Host dibiarkan konstan: origin (app://menjadi-tangguh) menentukan lokasi
// LocalStorage. Mengubahnya akan "mereset" data pengguna, jadi JANGAN diubah.
const HOST = 'menjadi-tangguh'
const ORIGIN = `${SCHEME}://${HOST}`
const DIST_DIR = path.join(__dirname, '..', 'dist')

app.setName(APP_NAME)
// Lokasi data dikunci eksplisit (~/Library/Application Support/Menjadi Tangguh) agar TIDAK bergantung pada
// bundle identifier atau nama paket. Switch --user-data-dir (dipakai uji otomatis) tetap diutamakan.
if (!app.commandLine.hasSwitch('user-data-dir')) {
  app.setPath('userData', path.join(app.getPath('appData'), APP_NAME))
}

// Harus dipanggil sebelum app ready.
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } },
])

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'", // React/Tailwind memakai atribut style inline
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ')

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
}

/** Menyajikan berkas dist/ dengan perlindungan path traversal dan fallback SPA ke index.html. */
async function handleAppRequest(request) {
  const url = new URL(request.url)
  const deny = (status) => new Response(status === 404 ? 'Not found' : 'Forbidden', { status })
  if (url.host !== HOST || (request.method !== 'GET' && request.method !== 'HEAD')) return deny(403)

  let rel
  try { rel = decodeURIComponent(url.pathname) } catch { return deny(403) }
  const root = path.resolve(DIST_DIR)
  let file = path.resolve(root, '.' + rel)
  if (file !== root && !file.startsWith(root + path.sep)) return deny(403)

  let stat = null
  try { stat = fs.statSync(file) } catch { /* tidak ada */ }
  if (stat && stat.isDirectory()) { file = path.join(file, 'index.html'); try { stat = fs.statSync(file) } catch { stat = null } }
  if (!stat) {
    // Rute SPA (mis. /app/komunitas) tidak punya ekstensi -> sajikan index.html.
    if (path.extname(rel)) return deny(404)
    file = path.join(root, 'index.html')
  }

  const res = await net.fetch(pathToFileURL(file).toString())
  const headers = new Headers()
  headers.set('Content-Type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream')
  headers.set('Content-Security-Policy', CSP)
  headers.set('X-Content-Type-Options', 'nosniff')
  return new Response(res.body, { status: 200, headers })
}

function isInternalUrl(u) {
  try { return new URL(u).origin === ORIGIN } catch { return false }
}

function openExternalSafely(u) {
  try {
    const p = new URL(u).protocol
    if (p === 'https:' || p === 'http:' || p === 'mailto:') shell.openExternal(u)
  } catch { /* URL tidak valid: abaikan */ }
}

let mainWindow = null

function errorPage(title, detail) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  return 'data:text/html;charset=utf-8,' + encodeURIComponent(`<!doctype html><meta charset="utf-8">
<title>${APP_NAME}</title>
<body style="font-family:-apple-system,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#fff;color:#333">
<div style="max-width:440px;text-align:center;padding:24px">
<h2 style="color:#F04459;margin:0 0 12px">${esc(title)}</h2>
<p style="line-height:1.5">${esc(detail)}</p>
<p style="color:#777;font-size:13px">Pilih menu <b>Tampilan → Muat Ulang</b> (⌘R) untuk mencoba lagi, atau tutup dan buka kembali aplikasi.</p>
</div></body>`)
}

function loadApp() {
  if (!mainWindow || mainWindow.isDestroyed()) return
  mainWindow.loadURL(`${ORIGIN}/`).catch(() => { /* ditangani did-fail-load */ })
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 480,
    minHeight: 600,
    title: APP_NAME,
    show: false, // tampilkan setelah siap: tidak ada layar putih kosong saat inisialisasi
    backgroundColor: '#FFFFFF',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: false,
      devTools: !app.isPackaged, // DevTools hanya untuk pengembangan
      spellcheck: false,
    },
  })

  mainWindow.once('ready-to-show', () => mainWindow && mainWindow.show())
  // Judul jendela mengikuti <title> halaman, tetapi tetap berawalan nama aplikasi.
  mainWindow.on('closed', () => { mainWindow = null })

  mainWindow.webContents.on('did-fail-load', (_e, code, desc, url, isMainFrame) => {
    if (!isMainFrame || code === -3 /* ERR_ABORTED */ || url.startsWith('data:')) return
    console.error(`[main] did-fail-load ${code} ${desc} ${url}`)
    mainWindow.loadURL(errorPage('Aplikasi tidak dapat dimuat', `Terjadi kesalahan saat memuat tampilan (${desc}).`))
  })
  mainWindow.webContents.on('render-process-gone', (_e, details) => {
    console.error('[main] render-process-gone', details.reason)
    if (details.reason !== 'clean-exit') loadApp()
  })

  loadApp()
}

function buildMenu() {
  const isMac = process.platform === 'darwin'
  const template = [
    ...(isMac ? [{
      label: APP_NAME,
      submenu: [
        { role: 'about', label: `Tentang ${APP_NAME}` },
        { type: 'separator' },
        { role: 'hide', label: `Sembunyikan ${APP_NAME}` },
        { role: 'hideOthers', label: 'Sembunyikan Lainnya' },
        { role: 'unhide', label: 'Tampilkan Semua' },
        { type: 'separator' },
        { role: 'quit', label: `Keluar dari ${APP_NAME}` },
      ],
    }] : []),
    {
      label: 'Edit',
      submenu: [
        { role: 'undo', label: 'Urungkan' }, { role: 'redo', label: 'Ulangi' }, { type: 'separator' },
        { role: 'cut', label: 'Potong' }, { role: 'copy', label: 'Salin' }, { role: 'paste', label: 'Tempel' },
        { role: 'selectAll', label: 'Pilih Semua' },
      ],
    },
    {
      label: 'Tampilan',
      submenu: [
        { label: 'Muat Ulang', accelerator: 'CmdOrCtrl+R', click: () => loadApp() },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Ukuran Sebenarnya' },
        { role: 'zoomIn', label: 'Perbesar' },
        { role: 'zoomOut', label: 'Perkecil' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Layar Penuh' },
      ],
    },
    {
      label: 'Jendela',
      submenu: [
        { role: 'minimize', label: 'Minimalkan' },
        { role: 'zoom', label: 'Zoom' },
        ...(isMac ? [{ type: 'separator' }, { role: 'front', label: 'Bawa Semua ke Depan' }] : []),
        { role: 'close', label: 'Tutup Jendela' },
      ],
    },
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

// Berlaku untuk SEMUA webContents: cegah navigasi tak sah dan jendela baru.
app.on('web-contents-created', (_e, contents) => {
  contents.on('will-navigate', (event, url) => {
    if (isInternalUrl(url)) return
    event.preventDefault()
    openExternalSafely(url)
  })
  contents.on('will-redirect', (event, url) => { if (!isInternalUrl(url)) event.preventDefault() })
  contents.setWindowOpenHandler(({ url }) => {
    openExternalSafely(url) // tautan luar dibuka di browser sistem; jendela embedded tidak pernah dibuat
    return { action: 'deny' }
  })
  contents.on('will-attach-webview', (event) => event.preventDefault())
})

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus() }
  })

  app.whenReady().then(() => {
    if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
      dialog.showErrorBox(APP_NAME, 'Berkas aplikasi tidak lengkap (dist/index.html tidak ditemukan). Pasang ulang aplikasi.')
      app.quit()
      return
    }
    // Aplikasi tidak memerlukan kamera/mikrofon/lokasi/notifikasi: tolak semua permintaan izin.
    session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false))
    session.defaultSession.setPermissionCheckHandler(() => false)
    protocol.handle(SCHEME, handleAppRequest)

    app.setAboutPanelOptions({ applicationName: APP_NAME, applicationVersion: app.getVersion(), copyright: 'Internal Prototype — bukan rilis publik; tanda tangan ad-hoc, tidak dinotarisasi Apple' })
    buildMenu()
    createWindow()
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })
  }).catch((err) => {
    dialog.showErrorBox(APP_NAME, `Gagal memulai aplikasi: ${err && err.message}`)
    app.quit()
  })

  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
}
