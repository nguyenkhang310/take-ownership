import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../api'
import { Chat, X } from '../components/icons'
import { ChatMessages } from './ChatMessages'
import { chatApi, type ChatMessage, type ChatState } from './chatApi'

const KEY = 'to-chat-session'
function storedId() { try { return localStorage.getItem(KEY) } catch { return null } }

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'ai' | 'human'>('ai')
  const sid = useRef<string | null>(storedId())
  const lastId = useRef(0)
  const log = useRef<HTMLDivElement>(null)
  const sendingRef = useRef(false)

  function merge(state: ChatState) {
    setMode(state.session.mode)
    if (!state.messages.length) return
    lastId.current = Math.max(lastId.current, ...state.messages.map((m) => m.id))
    setMessages((old) => [...old, ...state.messages.filter((m) => !old.some((o) => o.id === m.id))].sort((a, b) => a.id - b.id))
  }

  useEffect(() => {
    if (!open) return
    let alive = true
    let timer: ReturnType<typeof setInterval> | undefined
    setConnecting(true)
    setError('')
    const boot = async () => {
      let state: ChatState | undefined
      if (sid.current) {
        try { state = await chatApi.poll(sid.current, lastId.current) }
        catch (e) { if (!(e instanceof ApiError) || e.status !== 404) throw e; sid.current = null }
      }
      if (!alive) return
      if (!state) {
        state = await chatApi.start()
        if (!alive) return
        sid.current = state.session.id
        lastId.current = 0
        setMessages([])
        try { localStorage.setItem(KEY, state.session.id) } catch { /* In-memory session still works. */ }
      }
      merge(state)
      timer = setInterval(() => {
        if (sid.current) chatApi.poll(sid.current, lastId.current).then((next) => {
          if (alive) { merge(next); setError('') }
        }).catch((e: Error) => { if (alive) setError(e.message) })
      }, 3000)
    }
    void boot().catch((e: Error) => { if (alive) setError(e.message) })
      .finally(() => { if (alive) setConnecting(false) })
    return () => { alive = false; clearInterval(timer) }
  }, [open])

  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight }, [messages, open])
  async function send() {
    const body = text.trim()
    if (!body || !sid.current || sendingRef.current || connecting) return
    sendingRef.current = true
    setSending(true); setError('')
    try { merge(await chatApi.send(sid.current, body)); setText('') }
    catch (e) { setError((e as Error).message) }
    finally { sendingRef.current = false; setSending(false) }
  }
  return <div className="fixed bottom-5 right-5 z-50">
    {open && <section aria-label="Hỗ trợ Take Ownership" className="mb-3 flex h-[500px] max-h-[75vh] w-[360px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-3xl bg-white shadow-pop">
      <header className="flex items-center justify-between bg-midnight px-5 py-4 text-white">
        <div><h2 className="text-[16px] font-semibold">Hỗ trợ Take Ownership</h2><p className="mt-0.5 text-[12px] text-mist">{mode === 'human' ? 'Người bán đang hỗ trợ' : 'Tìm thiết bị phù hợp với bạn'}</p></div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Đóng hỗ trợ" className="rounded-full p-2 hover:bg-white/10"><X className="size-4" /></button>
      </header>
      <div ref={log} role="log" aria-live="polite" className="min-h-0 flex-1 overflow-y-auto p-4">
        {connecting && <p className="text-[14px] text-muted">Đang kết nối…</p>}
        <ChatMessages messages={messages} />
      </div>
      {error && <p role="alert" className="px-4 pb-2 text-[13px] text-raspberry-ink">{error}</p>}
      <form onSubmit={(e) => { e.preventDefault(); void send() }} className="flex gap-2 p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Nhập câu hỏi" placeholder="Bạn cần tìm máy gì?" maxLength={1000} disabled={connecting || sending} className="min-w-0 flex-1 rounded-xl bg-canvas px-3 py-3 text-[14px] outline-none focus:ring-2 focus:ring-cerulean" />
        <button type="submit" disabled={connecting || sending || !sid.current || !text.trim()} className="rounded-xl bg-sea px-4 text-[14px] font-semibold text-midnight disabled:opacity-50">{sending ? 'Đang gửi…' : 'Gửi'}</button>
      </form>
    </section>}
    <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="ml-auto flex items-center gap-2 rounded-full bg-midnight px-5 py-3.5 text-[14px] font-semibold text-white shadow-pop">
      <Chat className="size-5" />{open ? 'Đóng hỗ trợ' : 'Hỏi trợ lý'}
    </button>
  </div>
}
