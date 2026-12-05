// Temporary admin page for live chat control and the seller assistant (Khang will restyle).
// Route suggestion: /admin/chat -> <AdminChat />.
import { useEffect, useState } from 'react'
import { chatApi, type ChatMessage, type ChatSession } from './chatApi'

const panel = { background: '#fff', borderRadius: 16, padding: 16 } as const

export default function AdminChat() {
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [current, setCurrent] = useState<ChatSession | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [reply, setReply] = useState('')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')

  const refresh = async (id = current?.id) => {
    setSessions(await chatApi.sessions())
    if (id) {
      const s = await chatApi.poll(id)
      setCurrent(s.session)
      setMessages(s.messages)
    }
  }

  useEffect(() => {
    refresh().catch(() => {})
    const t = setInterval(() => refresh().catch(() => {}), 3000)
    return () => clearInterval(t)
  }, [current?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const act = (p: Promise<unknown>) => p.then(() => refresh()).catch(() => {})

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 320px', gap: 16, padding: 16, background: '#F0F4F5', color: '#073B4C' }}>
      <div style={panel}>
        <h3>Cuộc trò chuyện</h3>
        {sessions.map((s) => (
          <button key={s.id} onClick={() => setCurrent(s)} style={{ display: 'block', width: '100%', textAlign: 'left', marginBottom: 6, padding: 8, borderRadius: 10, border: 0, background: current?.id === s.id ? '#CDD8DB' : '#F0F4F5' }}>
            <b>{s.customer_name ?? `Khách ${s.id.slice(0, 5)}`}</b>{' '}
            {s.needs_human && <span style={{ background: '#EF476F', color: '#fff', borderRadius: 6, padding: '0 6px', fontSize: 12 }}>Cần người bán</span>}{' '}
            <span style={{ fontSize: 12 }}>{s.mode === 'human' ? 'Người bán' : 'Trợ lý AI'}</span>
            <div style={{ fontSize: 12, opacity: 0.8 }}>{s.last_message?.text.slice(0, 60)}</div>
          </button>
        ))}
      </div>

      <div style={panel}>
        {current ? (
          <>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <h3 style={{ flex: 1 }}>Đang trả lời: {current.mode === 'human' ? 'Người bán' : 'Trợ lý AI'}</h3>
              <button onClick={() => act(chatApi.setMode(current.id, current.mode === 'human' ? 'ai' : 'human'))}>
                {current.mode === 'human' ? 'Trả lại cho trợ lý' : 'Tiếp quản'}
              </button>
            </div>
            <div style={{ height: 360, overflowY: 'auto' }}>
              {messages.map((m) => (
                <p key={m.id}><b>{m.role === 'customer' ? 'Khách' : m.role === 'seller' ? 'Người bán' : 'Trợ lý'}:</b> {m.text}</p>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (reply.trim()) act(chatApi.reply(current.id, reply)).then(() => setReply('')) }} style={{ display: 'flex', gap: 6 }}>
              <input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Trả lời khách" style={{ flex: 1, padding: 8 }} />
              <button type="button" onClick={() => chatApi.draft(current.id).then((d) => setReply(d.reply)).catch(() => {})}>Gợi ý trả lời</button>
              <button type="submit">Gửi</button>
            </form>
          </>
        ) : <p>Chọn một cuộc trò chuyện.</p>}
      </div>

      <div style={panel}>
        <h3>Trợ lý người bán</h3>
        <form onSubmit={(e) => { e.preventDefault(); chatApi.ask(question).then((a) => setAnswer(a.reply)).catch(() => {}) }}>
          <textarea value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ví dụ: Máy nào sắp hết hàng" rows={3} style={{ width: '100%' }} />
          <button type="submit">Hỏi</button>
        </form>
        <p style={{ whiteSpace: 'pre-wrap' }}>{answer}</p>
      </div>
    </div>
  )
}
