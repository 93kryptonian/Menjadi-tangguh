import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'

type ToastKind = 'success' | 'error' | 'info'
interface Toast { id: number; kind: ToastKind; text: string }
interface ConfirmOpts { title: string; message: string; confirmLabel?: string; danger?: boolean }

interface UIContextValue {
  toast: (text: string, kind?: ToastKind) => void
  confirm: (opts: ConfirmOpts) => Promise<boolean>
}
const UIContext = createContext<UIContextValue | null>(null)

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [dlg, setDlg] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null)
  const nextId = useRef(1)

  const toast = useCallback((text: string, kind: ToastKind = 'success') => {
    const id = nextId.current++
    setToasts((t) => [...t, { id, kind, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }, [])
  const confirm = useCallback((opts: ConfirmOpts) => new Promise<boolean>((resolve) => setDlg({ ...opts, resolve })), [])
  const close = (v: boolean) => { dlg?.resolve(v); setDlg(null) }
  const value = useMemo(() => ({ toast, confirm }), [toast, confirm])

  const icon = { success: <CheckCircle2 className="h-5 w-5 text-emerald-600" />, error: <XCircle className="h-5 w-5 text-coral-600" />, info: <Info className="h-5 w-5 text-sky-700" /> }

  return (
    <UIContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role="status" className="animate-fade-up pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-sm shadow-card">
            {icon[t.kind]}<span className="flex-1">{t.text}</span>
            <button aria-label="Tutup notifikasi" className="text-muted hover:text-ink" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
      {dlg && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/40 p-4" role="alertdialog" aria-modal="true" aria-labelledby="cfm-title" onKeyDown={(e) => e.key === 'Escape' && close(false)}>
          <div className="animate-fade-up w-full max-w-sm rounded-2xl bg-white p-6 shadow-pop">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-pink"><AlertTriangle className="h-5 w-5 text-coral-700" /></div>
            <h2 id="cfm-title" className="text-lg font-bold">{dlg.title}</h2>
            <p className="mt-1.5 text-sm text-muted">{dlg.message}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn btn-secondary btn-sm" onClick={() => close(false)} autoFocus>Batal</button>
              <button className={`btn btn-sm ${dlg.danger ? 'btn-primary' : 'btn-primary'}`} onClick={() => close(true)}>{dlg.confirmLabel ?? 'Ya, lanjutkan'}</button>
            </div>
          </div>
        </div>
      )}
    </UIContext.Provider>
  )
}

export function useUI(): UIContextValue {
  const c = useContext(UIContext)
  if (!c) throw new Error('useUI harus dipakai di dalam UIProvider')
  return c
}
