import { useEffect, useRef, useState } from 'react'
import { Bot, Eraser, Menu, MessageCirclePlus, Send, Trash2, X } from 'lucide-react'
import { consultationService } from '../../services/consultationService'
import { CRISIS_NOTICE, SUGGESTED_TOPICS } from '../../services/chatEngine'
import { useAuth } from '../../contexts/AuthContext'
import { useUI } from '../../contexts/UIContext'
import { useData } from '../../hooks/useData'
import { Disclaimer, EmptyState } from '../../components/common/States'
import { formatTime, timeAgo } from '../../utils/format'

export default function ChatPage() {
  useData()
  const { user } = useAuth()
  const { toast, confirm } = useUI()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)
  const convs = user ? consultationService.listConversations(user.id) : []
  const current = convs.find((c) => c.id === activeId) ?? convs[0]
  const messages = current ? consultationService.listMessages(current.id) : []

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages.length, typing])
  if (!user) return null

  const newConv = () => { const c = consultationService.createConversation(user.id); setActiveId(c.id); setListOpen(false) }
  const send = (raw: string) => {
    const t = raw.trim()
    if (!t || typing) return
    let id = current?.id
    if (!id) { id = consultationService.createConversation(user.id).id; setActiveId(id) }
    consultationService.sendUserMessage(id, t)
    setText(''); setTyping(true)
    const cid = id
    setTimeout(() => { consultationService.sendAssistantReply(cid); setTyping(false) }, 900 + Math.random() * 600)
  }

  const convList = (
    <div className="flex h-full flex-col">
      <button className="btn btn-primary btn-sm m-3" onClick={newConv}><MessageCirclePlus className="h-4 w-4" />Percakapan baru</button>
      <ul className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
        {convs.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">Belum ada percakapan.</li>}
        {convs.map((c) => (
          <li key={c.id}>
            <div className={`group flex items-center gap-1 rounded-xl ${current?.id === c.id ? 'bg-pink/70' : 'hover:bg-blush'}`}>
              <button className="min-w-0 flex-1 px-3 py-2.5 text-left" onClick={() => { setActiveId(c.id); setListOpen(false) }}>
                <span className="block truncate text-sm font-semibold">{c.title}</span><span className="text-xs text-muted">{timeAgo(c.updatedAt)}</span>
              </button>
              <button aria-label={`Hapus percakapan ${c.title}`} className="mr-1 rounded-full p-1.5 text-muted opacity-70 hover:bg-white hover:text-coral-700 group-hover:opacity-100"
                onClick={async () => { if (await confirm({ title: 'Hapus percakapan?', message: 'Seluruh pesan dalam percakapan ini akan dihapus.', confirmLabel: 'Hapus' })) { consultationService.deleteConversation(c.id); if (c.id === current?.id) setActiveId(null); toast('Percakapan dihapus', 'info') } }}><Trash2 className="h-4 w-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <div>
      <h1 className="text-3xl font-extrabold">Konsultasi via Chat</h1>
      <p className="mt-1 text-muted">Ruang bercerita yang tenang, kapan pun kamu butuh.</p>
      <div className="mt-4 space-y-3">
        <Disclaimer><strong>Asisten simulasi.</strong> Percakapan ini dijawab oleh mesin respons lokal berbasis aturan. Bukan AI sungguhan dan bukan psikolog berlisensi.</Disclaimer>
        <div role="note" className="rounded-2xl border border-coral/30 bg-blush px-4 py-3 text-sm"><strong className="text-coral-700">Dukungan krisis:</strong> {CRISIS_NOTICE}</div>
      </div>

      <div className="card mt-5 grid h-[620px] overflow-hidden md:grid-cols-[260px_1fr]">
        <aside className="hidden border-r border-line md:block" aria-label="Riwayat percakapan">{convList}</aside>
        {listOpen && (
          <div className="fixed inset-0 z-50 md:hidden"><div className="absolute inset-0 bg-ink/40" onClick={() => setListOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-white shadow-pop"><button className="absolute right-2 top-2 rounded-full p-2 hover:bg-blush" aria-label="Tutup" onClick={() => setListOpen(false)}><X className="h-5 w-5" /></button><div className="pt-10 h-full">{convList}</div></div></div>
        )}
        <section className="flex min-h-0 flex-col" aria-label="Percakapan">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <button className="rounded-full p-2 hover:bg-blush md:hidden" aria-label="Riwayat percakapan" onClick={() => setListOpen(true)}><Menu className="h-5 w-5" /></button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky text-sky-900"><Bot className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">Asisten Tangguh <span className="chip ml-1 bg-sky text-sky-900">Simulasi</span></p><p className="truncate text-xs text-muted">{current ? current.title : 'Mulai percakapan baru'}</p></div>
            {current && <button className="btn btn-ghost btn-sm" onClick={async () => { if (await confirm({ title: 'Bersihkan percakapan?', message: 'Semua pesan di percakapan ini akan dihapus.', confirmLabel: 'Bersihkan' })) { consultationService.clearConversation(current.id); toast('Percakapan dibersihkan', 'info') } }}><Eraser className="h-4 w-4" /><span className="hidden sm:inline">Bersihkan</span></button>}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-mist/50 p-4" aria-live="polite">
            {!current ? (
              <EmptyState title="Mulai percakapan pertamamu" text="Pilih topik di bawah atau ketik apa yang kamu rasakan." action={<button className="btn btn-primary btn-sm" onClick={newConv}>Mulai percakapan</button>} />
            ) : messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-6 shadow-sm ${m.role === 'user' ? 'rounded-br-md bg-coral text-white' : 'rounded-bl-md border border-line bg-white'}`}>
                  <p className="whitespace-pre-line">{m.text}</p>
                  <p className={`mt-1 text-[11px] ${m.role === 'user' ? 'text-white/80' : 'text-muted'}`}>{m.role === 'user' ? 'Kamu' : 'Asisten simulasi'} · {formatTime(m.createdAt)}</p>
                </div>
              </div>
            ))}
            {typing && <div className="flex justify-start"><div className="rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 text-sm text-muted" role="status">Asisten sedang mengetik…</div></div>}
            <div ref={bottom} />
          </div>

          <div className="border-t border-line p-3">
            {(!current || messages.length <= 1) && (
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1" aria-label="Topik yang disarankan">
                {SUGGESTED_TOPICS.map((s) => <button key={s} onClick={() => send(s)} className="whitespace-nowrap rounded-full border border-pink bg-blush px-3 py-1.5 text-xs font-semibold text-coral-700 hover:bg-pink">{s}</button>)}
              </div>
            )}
            <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); send(text) }}>
              <label htmlFor="chat-input" className="sr-only">Pesan</label>
              <textarea id="chat-input" rows={1} className="input max-h-32 resize-none" placeholder="Tulis pesanmu…" value={text} onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text) } }} />
              <button className="btn btn-primary h-11 w-11 shrink-0 !p-0" aria-label="Kirim pesan" disabled={!text.trim() || typing}><Send className="h-5 w-5" /></button>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}
