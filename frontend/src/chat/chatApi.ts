import { request } from '../api'
import type { Product } from '../api/types'
export type ChatProduct = Product
export interface ChatMessage { id: number; role: 'customer' | 'assistant' | 'seller'; text: string; products: ChatProduct[]; created_at: string }
export interface ChatSession { id: string; customer_name: string | null; mode: 'ai' | 'human'; needs_human: boolean; created_at: string; updated_at: string; last_message?: { role: string; text: string } | null }
export interface ChatState { session: ChatSession; messages: ChatMessage[]; assistant_source?: 'gemini' | 'fallback' | 'human' }
const post = <T>(url: string, body: unknown = {}) => request<T>(url, { method: 'POST', body: JSON.stringify(body) })
export const chatApi = {
  start: () => post<ChatState>('/api/chat/sessions'),
  status: () => request<{ gemini: boolean }>('/api/chat/status'),
  poll: (id: string, after = 0) => request<ChatState>('/api/chat/sessions/' + encodeURIComponent(id) + '?after=' + after),
  send: (id: string, text: string) => post<ChatState>('/api/chat/sessions/' + encodeURIComponent(id) + '/messages', { text }),
  sessions: () => request<ChatSession[]>('/api/admin/chat/sessions'),
  adminPoll: (id: string, after = 0) => request<ChatState>('/api/admin/chat/sessions/' + encodeURIComponent(id) + '?after=' + after),
  setMode: (id: string, mode: 'ai' | 'human') => post<ChatState>('/api/admin/chat/sessions/' + encodeURIComponent(id) + '/mode', { mode }),
  reply: (id: string, text: string) => post<ChatState>('/api/admin/chat/sessions/' + encodeURIComponent(id) + '/messages', { text }),
  draft: (id: string) => post<{ reply: string }>('/api/admin/chat/sessions/' + encodeURIComponent(id) + '/draft'),
  ask: (question: string) => post<{ reply: string }>('/api/admin/assistant', { question }),
}
