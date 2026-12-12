// Helper bersama skrip rilis. TIDAK pernah mencetak nilai rahasia (password/kunci).
import { spawnSync } from 'node:child_process'

export const sh = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', ...opts })
  return { code: r.status ?? 1, out: `${r.stdout || ''}${r.stderr || ''}` }
}

/** Identity "Developer ID Application" di Keychain, atau null. */
export function findDeveloperId() {
  const { out } = sh('security', ['find-identity', '-v', '-p', 'codesigning'])
  const m = out.match(/"(Developer ID Application: [^"]+)"/)
  return m ? m[1] : null
}

/** Argumen autentikasi notarytool dari env, mengikuti 3 mode yang didukung electron-builder. Mengembalikan null bila tidak lengkap. */
export function notaryAuth(env = process.env) {
  const e = (k) => (env[k] && env[k].trim() ? env[k] : '')
  if (e('APPLE_API_KEY') && e('APPLE_API_KEY_ID') && e('APPLE_API_ISSUER'))
    return { mode: 'App Store Connect API key', args: ['--key', e('APPLE_API_KEY'), '--key-id', e('APPLE_API_KEY_ID'), '--issuer', e('APPLE_API_ISSUER')], liveCheck: true }
  if (e('APPLE_KEYCHAIN_PROFILE'))
    return { mode: 'Keychain profile (notarytool store-credentials)', args: ['--keychain-profile', e('APPLE_KEYCHAIN_PROFILE'), ...(e('APPLE_KEYCHAIN') ? ['--keychain', e('APPLE_KEYCHAIN')] : [])], liveCheck: true }
  if (e('APPLE_ID') && e('APPLE_APP_SPECIFIC_PASSWORD') && e('APPLE_TEAM_ID'))
    return { mode: 'Apple ID + app-specific password', args: ['--apple-id', e('APPLE_ID'), '--password', e('APPLE_APP_SPECIFIC_PASSWORD'), '--team-id', e('APPLE_TEAM_ID')], liveCheck: false }
  return null
}
