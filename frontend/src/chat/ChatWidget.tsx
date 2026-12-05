// Temporary customer chat bubble (Khang will restyle). Mount once: <ChatWidget />.
import { useEffect, useRef, useState } from 'react'
import { chatApi, vnd, type ChatMessage } from './chatApi'

const KEY = 'to-chat-session'

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [sid, setSid] = useState<string | null>(() => localStorage.getItem(KEY))
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const lastId = useRef(0)

  const merge = (incoming: ChatMessage[]) => {
    if (!incoming.length) return
    lastId.current = Math.max(lastId.current, ...incoming.map((m) => m.id))
    setMessages((old) => [...old, ...incoming.filter((m) => !old.some((o) => o.id === m.id))])
  }

  useEffect(() => {
    if (!open) return
    let alive = true
    const boot = async () => {
      if (sid) {
        try { merge((await chatApi.poll(sid)).messages); return } catch { localStorage.removeItem(KEY) }
      }
      const s = await chatApi.start()
      if (!alive) return
      localStorage.setItem(KEY, s.session.id)
      setSid(s.session.id)
      merge(s.messages)
    }
    boot().catch(() => {})
    return () => { alive = false }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open || !sid) return
    const t = setInterval(() => { chatApi.poll(sid, lastId.current).then((s) => merge(s.messages)).catch(() => {}) }, 3000)
    return () => clearInterval(t)
  }, [open, sid])

  const send = async () => {
    if (!sid || !text.trim()) return
    const body = text
    setText('')
    merge((await chatApi.send(sid, body)).messages)
  }

  return (
    <div style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 50, fontFamily: 'inherit' }}>
      {open && (
        <div style={{ width: 340, height: 460, background: '#fff', borderRadius: 16, boxShadow: '0 8px 30px rgba(7,59,76,.2)', display: 'flex', flexDirection: 'column', marginBottom: 12 }}>
          <div style={{ padding: 12, background: '#06D6A0', color: '#073B4C', borderRadius: '16px 16px 0 0', fontWeight: 600 }}>Hỗ trợ Take Ownership</div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {messages.map((m) => (
              <div key={m.id} style={{ alignSelf: m.role === 'customer' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                <div style={{ fontSize: 11, color: '#5b7884' }}>{m.role === 'customer' ? 'Bạn' : m.role === 'seller' ? 'Người bán' : 'Trợ lý'}</div>
                <div style={{ background: m.role === 'customer' ? '#073B4C' : '#F0F4F5', color: m.role === 'customer' ? '#fff' : '#073B4C', padding: '8px 10px', borderRadius: 12 }}>{m.text}</div>
                {m.products.map((p) => (
                  <a key={p.id} href={`/products/${p.id}`} style={{ display: 'flex', gap: 8, marginTop: 6, padding: 6, background: '#F0F4F5', borderRadius: 10, color: '#073B4C', textDecoration: 'none' }}>
                    {p.image && <img src={p.image} alt="" width={40} height={40} style={{ objectFit: 'cover', borderRadius: 6 }} />}
                    <span style={{ fontSize: 13 }}>{p.name}<br /><b>{vnd(p.price)}</b></span>
                  </a>
                ))}
              </div>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send().catch(() => {}) }} style={{ display: 'flex', gap: 6, padding: 10 }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Nhập câu hỏi" maxLength={1000} style={{ flex: 1, padding: 8, borderRadius: 8, border: '1px solid #CDD8DB' }} />
            <button type="submit" style={{ background: '#06D6A0', color: '#073B4C', border: 0, borderRadius: 8, padding: '0 12px', fontWeight: 600 }}>Gửi</button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen(!open)} style={{ float: 'right', background: '#073B4C', color: '#fff', border: 0, borderRadius: 24, padding: '12px 18px', fontWeight: 600 }}>
        {open ? 'Đóng' : 'Hỏi trợ lý'}
      </button>
    </div>
  )
}
