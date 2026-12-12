// Verifikasi distribusi: tanda tangan Developer ID, notarisasi (staple) dan penerimaan Gatekeeper
// untuk .app, DMG, dan .app hasil ekstrak ZIP. Lulus HANYA bila semua pemeriksaan lulus.
// Gunakan:  npm run desktop:verify-release   (opsional: DIST_DIR=release-desktop)
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { sh } from './lib/release-common.mjs'

const dist = resolve(process.env.DIST_DIR || 'release-desktop')
const app = join(dist, 'mac-arm64', 'Menjadi Tangguh.app')
const dmg = join(dist, 'Menjadi-Tangguh-arm64.dmg')
const zip = join(dist, 'Menjadi-Tangguh-arm64.zip')
let fail = 0
const check = (name, ok, extra = '') => { if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra.split('\n')[0].slice(0, 140) : ''}`) }

function verifyApp(label, path) {
  const v = sh('codesign', ['--verify', '--deep', '--strict', '--verbose=2', path])
  check(`[${label}] codesign --verify --deep --strict`, v.code === 0, v.out.trim().split('\n').pop())
  const d = sh('codesign', ['-dvv', path]).out
  check(`[${label}] ditandatangani Developer ID Application (bukan ad-hoc)`, /Authority=Developer ID Application:/.test(d) && !/Signature=adhoc/.test(d))
  check(`[${label}] TeamIdentifier terisi`, /TeamIdentifier=(?!not set)\S+/.test(d))
  check(`[${label}] Hardened Runtime aktif`, /flags=0x[0-9a-f]+\([^)]*runtime/.test(d))
  check(`[${label}] memakai secure timestamp`, /Timestamp=/.test(d))
  const st = sh('xcrun', ['stapler', 'validate', path])
  check(`[${label}] tiket notarisasi ter-staple (stapler validate)`, st.code === 0, st.out.trim().split('\n').pop())
  const sp = sh('spctl', ['--assess', '--type', 'execute', '-vv', path])
  check(`[${label}] Gatekeeper menerima (source=Notarized Developer ID)`, sp.code === 0 && /source=Notarized Developer ID/.test(sp.out), sp.out.trim().replace(/\n/g, ' | '))
}

verifyApp('app', app)
const arch = sh('file', [join(app, 'Contents/MacOS/Menjadi Tangguh')]).out
check('[app] biner arm64', /arm64/.test(arch))

const dv = sh('codesign', ['--verify', '--strict', '--verbose=2', dmg])
check('[dmg] codesign --verify', dv.code === 0, dv.out.trim().split('\n').pop())
const ds = sh('xcrun', ['stapler', 'validate', dmg])
check('[dmg] tiket notarisasi ter-staple', ds.code === 0, ds.out.trim().split('\n').pop())
const dg = sh('spctl', ['--assess', '--type', 'open', '--context', 'context:primary-signature', '-vv', dmg])
check('[dmg] Gatekeeper menerima (source=Notarized Developer ID)', dg.code === 0 && /source=Notarized Developer ID/.test(dg.out), dg.out.trim().replace(/\n/g, ' | '))

const tmp = mkdtempSync(join(tmpdir(), 'mt-zipverify-'))
const ex = sh('ditto', ['-x', '-k', zip, tmp])
check('[zip] dapat diekstrak', ex.code === 0, ex.out.trim())
if (ex.code === 0) verifyApp('zip', join(tmp, 'Menjadi Tangguh.app'))

console.log(fail ? `\nRELEASE BELUM TERVERIFIKASI: ${fail} pemeriksaan gagal. Jangan didistribusikan sebagai rilis bertanda tangan/ternotarisasi.` : '\nSemua pemeriksaan distribusi lulus.')
process.exit(fail ? 1 : 0)
