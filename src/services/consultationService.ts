import type { ChatConversation, ChatMessage, ConsultationSession } from '../types'
import { uid } from '../utils/format'
import { generateReply, WELCOME_MESSAGE } from './chatEngine'
import { KEYS, storageService } from './storageService'

const convs = () => storageService.get<ChatConversation[]>(KEYS.conversations, [])
const msgs = () => storageService.get<ChatMessage[]>(KEYS.messages, [])

export const consultationService = {
  // ---- Chat (simulasi lokal; bukan AI sungguhan) ----
  listConversations(userId: string): ChatConversation[] {
    return convs().filter((c) => c.userId === userId).sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
  },
  createConversation(userId: string, title = 'Percakapan baru'): ChatConversation {
    const now = new Date().toISOString()
    const c: ChatConversation = { id: uid('c'), userId, title, createdAt: now, updatedAt: now }
    const welcome: ChatMessage = { id: uid('m'), conversationId: c.id, role: 'assistant', text: WELCOME_MESSAGE, createdAt: now }
    storageService.set(KEYS.conversations, [...convs(), c])
    storageService.set(KEYS.messages, [...msgs(), welcome])
    return c
  },
  listMessages(conversationId: string): ChatMessage[] {
    return msgs().filter((m) => m.conversationId === conversationId).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))
  },
  sendUserMessage(conversationId: string, text: string): ChatMessage {
    const now = new Date().toISOString()
    const m: ChatMessage = { id: uid('m'), conversationId, role: 'user', text: text.trim(), createdAt: now }
    storageService.set(KEYS.messages, [...msgs(), m])
    const list = convs()
    const c = list.find((x) => x.id === conversationId)
    const isFirst = c && c.title === 'Percakapan baru'
    storageService.set(KEYS.conversations, list.map((x) => (x.id === conversationId ? { ...x, updatedAt: now, title: isFirst ? text.trim().slice(0, 42) : x.title } : x)))
    return m
  },
  /** Membuat balasan asisten simulasi berdasarkan riwayat percakapan. */
  sendAssistantReply(conversationId: string): ChatMessage {
    const history = consultationService.listMessages(conversationId)
    const last = [...history].reverse().find((m) => m.role === 'user')
    const reply = generateReply(last?.text ?? '', history.filter((m) => m.role === 'assistant').length)
    const m: ChatMessage = { id: uid('m'), conversationId, role: 'assistant', text: reply, createdAt: new Date().toISOString() }
    storageService.set(KEYS.messages, [...msgs(), m])
    return m
  },
  clearConversation(conversationId: string) {
    const now = new Date().toISOString()
    storageService.set(KEYS.messages, [...msgs().filter((m) => m.conversationId !== conversationId),
      { id: uid('m'), conversationId, role: 'assistant', text: WELCOME_MESSAGE, createdAt: now } as ChatMessage])
  },
  deleteConversation(conversationId: string) {
    storageService.set(KEYS.conversations, convs().filter((c) => c.id !== conversationId))
    storageService.set(KEYS.messages, msgs().filter((m) => m.conversationId !== conversationId))
  },

  // ---- Video (simulasi UI; tanpa WebRTC) ----
  listSessions(userId: string): ConsultationSession[] {
    return storageService.get<ConsultationSession[]>(KEYS.consultations, []).filter((s) => s.userId === userId)
      .sort((a, b) => +new Date(b.startedAt) - +new Date(a.startedAt))
  },
  saveSession(s: Omit<ConsultationSession, 'id'>): ConsultationSession {
    const full = { ...s, id: uid('v') }
    storageService.set(KEYS.consultations, [...storageService.get<ConsultationSession[]>(KEYS.consultations, []), full])
    return full
  },
}
