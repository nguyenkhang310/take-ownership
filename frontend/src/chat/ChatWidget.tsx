import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../api'
import { Chat, Grip, X } from '../components/icons'
import { ChatMessages } from './ChatMessages'
import { chatApi, type ChatMessage, type ChatState } from './chatApi'
import { BUBBLE_SIZE } from './bubblePosition'
import { useDraggableBubble } from './useDraggableBubble'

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
  const [source, setSource] = useState<ChatState['assistant_source']>()
  const [gemini, setGemini] = useState(false)
  const bubble = useDraggableBubble()
  const sid = useRef<string | null>(storedId())
  const lastId = useRef(0)
  const log = useRef<HTMLDivElement>(null)
  const sendingRef = useRef(false)

  function merge(state: ChatState) {
    setMode(state.session.mode)
    if (state.assistant_source) setSource(state.assistant_source)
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
    void chatApi.status().then((state) => { if (alive) setGemini(state.gemini) }).catch(() => { /* Reply source is also reported by the message API. */ })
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

  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight }, [messages, open, sending])
  async function send(value = text) {
    const body = value.trim()
    if (!body || !sid.current || sendingRef.current || connecting) return
    sendingRef.current = true
    setSending(true); setError('')
    try { merge(await chatApi.send(sid.current, body)); setText('') }
    catch (e) { setError((e as Error).message) }
    finally { sendingRef.current = false; setSending(false) }
  }
  const caption = mode === 'human' ? 'Người bán đang hỗ trợ' : source === 'gemini' ? 'Được hỗ trợ bởi Gemini' : source === 'fallback' || !gemini ? 'Tư vấn từ danh mục cửa hàng' : 'Trợ lý mua sắm Gemini'
  return <>
    {open && <section aria-label="Hỗ trợ Take Ownership" style={{ left: bubble.panel.x, top: bubble.panel.y, width: bubble.panel.width, height: bubble.panel.height }} className="fixed z-50 flex flex-col overflow-hidden rounded-3xl bg-white shadow-pop">
      <header {...bubble.dragEvents} title="Kéo để di chuyển" className="flex touch-none select-none items-center justify-between bg-midnight px-4 py-4 text-white cursor-grab active:cursor-grabbing">
        <div className="flex items-center gap-2.5"><Grip className="size-4 text-mist" /><div><h2 className="text-[15px] font-semibold">Take Ownership</h2><p className="mt-1 flex items-center gap-1.5 text-[11px] text-mist"><span className="size-1.5 rounded-full bg-sea" />{caption}</p></div></div>
        <button data-no-drag type="button" onClick={() => setOpen(false)} aria-label="Thu gọn trò chuyện" className="rounded-full p-2 hover:bg-white/10"><X className="size-4" /></button>
      </header>
      <div ref={log} role="log" aria-live="polite" aria-busy={connecting || sending} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
        {connecting && <p className="text-[14px] text-muted">Đang kết nối…</p>}
        <ChatMessages messages={messages} />
        {!connecting && messages.length <= 1 && <div className="mt-4 flex flex-wrap gap-2">{['Laptop dưới 10 triệu', 'Điện thoại dưới 5 triệu', 'Gặp người bán'].map((suggestion) => <button key={suggestion} type="button" disabled={sending} onClick={() => void send(suggestion)} className="rounded-full bg-sea-soft px-3 py-2 text-left text-[12px] font-medium text-sea-ink hover:bg-rail disabled:opacity-50">{suggestion}</button>)}</div>}
        {sending && <p role="status" className="mt-4 text-[12px] text-muted">Đang tìm thông tin phù hợp…</p>}
      </div>
      {error && <p role="alert" className="px-4 pb-2 text-[13px] text-raspberry-ink">{error}</p>}
      <form onSubmit={(e) => { e.preventDefault(); void send() }} className="flex gap-2 p-3 pt-1">
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Nhập câu hỏi" placeholder="Bạn đang tìm thiết bị nào?" maxLength={1000} disabled={connecting || sending} className="min-w-0 flex-1 rounded-xl bg-canvas px-3 py-3 text-[13px] outline-none focus:ring-2 focus:ring-cerulean" />
        <button type="submit" disabled={connecting || sending || !sid.current || !text.trim()} className="rounded-xl bg-sea px-4 text-[13px] font-semibold text-midnight disabled:opacity-50">Gửi</button>
      </form>
      <p className="pb-3 text-center text-[10px] text-muted">Giá và tình trạng theo danh mục hiện tại</p>
    </section>}
    <button {...bubble.dragEvents} type="button" data-testid="chat-bubble" aria-label={open ? 'Đóng hỗ trợ' : 'Hỏi trợ lý'} aria-expanded={open} aria-description="Kéo để di chuyển. Dùng phím mũi tên để đổi vị trí khi nút được chọn." title="Chat với Take Ownership · Kéo để di chuyển" onClick={(event) => { if (bubble.shouldToggle(event.detail)) setOpen((value) => !value) }} onKeyDown={(event) => { if (bubble.keyboardMove(event.key, event.shiftKey)) event.preventDefault() }} style={{ left: bubble.position.x, top: bubble.position.y, width: BUBBLE_SIZE, height: BUBBLE_SIZE }} className={'fixed z-50 flex touch-none select-none items-center justify-center rounded-full bg-midnight text-white shadow-pop ring-4 ring-white ' + (bubble.dragging ? 'cursor-grabbing' : 'cursor-grab hover:bg-midnight-deep')}>
      {open ? <X className="size-6" /> : <Chat className="size-7" />}
      {!open && <span aria-hidden="true" className="absolute right-0.5 top-0.5 size-3 rounded-full bg-sea ring-2 ring-white" />}
    </button>
  </>
}
