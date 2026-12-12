import type { ReactNode } from 'react'
import { AlertCircle, Inbox } from 'lucide-react'

export function EmptyState({ title, text, action, icon }: { title: string; text?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-pink bg-blush px-6 py-12 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-coral shadow-card">{icon ?? <Inbox className="h-6 w-6" />}</span>
      <h3 className="font-bold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorState({ title = 'Terjadi kendala', text, action }: { title?: string; text?: string; action?: ReactNode }) {
  return <EmptyState title={title} text={text} action={action} icon={<AlertCircle className="h-6 w-6" />} />
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4" role="status" aria-label="Memuat">
      {Array.from({ length: count }, (_, i) => <div key={i} className="skeleton h-32" />)}
    </div>
  )
}

export function Disclaimer({ children }: { children: ReactNode }) {
  return <div role="note" className="flex gap-3 rounded-2xl border border-sky bg-mist px-4 py-3 text-sm text-sky-900"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" /><div>{children}</div></div>
}
