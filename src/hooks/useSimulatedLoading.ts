import { useEffect, useState } from 'react'

/** Menampilkan skeleton singkat agar transisi terasa natural (data sebenarnya lokal & instan). */
export function useSimulatedLoading(ms = 350, deps: unknown[] = []): boolean {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return loading
}
