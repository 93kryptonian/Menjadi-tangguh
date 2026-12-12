/**
 * Skor popularitas ("Hot Threads") — satu fungsi untuk landing page, dashboard, dan forum.
 *
 *   engagement = upvotes*2 + jawaban*4 + sqrt(views)
 *   hotScore   = engagement / (jam sejak aktivitas terakhir/12 + 2)^1.25
 *
 * Aktivitas baru (jawaban/upvote) menaikkan skor; thread lama yang sepi turun perlahan.
 */
export interface HotInput { upvotes: number; answers: number; views: number; lastActivityAt: string }

export function hotScore(t: HotInput, now = Date.now()): number {
  const hours = Math.max(0, (now - new Date(t.lastActivityAt).getTime()) / 3_600_000)
  const engagement = t.upvotes * 2 + t.answers * 4 + Math.sqrt(Math.max(0, t.views))
  return engagement / Math.pow(hours / 12 + 2, 1.25)
}

/** Jumlah thread teratas yang diberi label "Hot". */
export const HOT_BADGE_COUNT = 5
