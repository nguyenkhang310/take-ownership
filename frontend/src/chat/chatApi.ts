// Calls for the chat assistant and live chat. Shapes: API_CONTRACT.md, "Chat và trợ lý AI".

export interface ChatProduct { id: string; name: string; price: number; image: string | null; grade: string; battery: number | null; stock: number }
export interface ChatMessage { id: number; role: 'customer' | 'assistant' | 'seller'; text: string; products: ChatProduct[]; created_at: string }
export interface ChatSession { id: string; customer_name: string | null; mode: 'ai' | 'human'; needs_human: boolean; updated_at: string; last_message?: { role: string; text: string } | null }
export interface ChatState { session: ChatSession; messages: ChatMessage[] }

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...init })
  if (!res.ok) throw new Error(`${res.status}`)
  return res.json() as Promise<T>
}
const post = <T,>(url: string, body?: unknown) => call<T>(url, { method: 'POST', body: JSON.stringify(body ?? {}) })

export const chatApi = {
  start: () => post<ChatState>('/api/chat/sessions'),
  poll: (id: string, after = 0) => call<ChatState>(`/api/chat/sessions/${id}?after=${after}`),
  send: (id: string, text: string) => post<ChatState>(`/api/chat/sessions/${id}/messages`, { text }),
  sessions: () => call<ChatSession[]>('/api/admin/chat/sessions'),
  setMode: (id: string, mode: 'ai' | 'human') => post<ChatState>(`/api/admin/chat/sessions/${id}/mode`, { mode }),
  reply: (id: string, text: string) => post<ChatState>(`/api/admin/chat/sessions/${id}/messages`, { text }),
  draft: (id: string) => post<{ reply: string }>(`/api/admin/chat/sessions/${id}/draft`),
  ask: (question: string) => post<{ reply: string }>('/api/admin/assistant', { question }),
}

export const vnd = (n: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
