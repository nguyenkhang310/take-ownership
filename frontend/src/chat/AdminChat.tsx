import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Button, Panel } from '../components/ui'
import { ChatMessages } from './ChatMessages'
import { chatApi } from './chatApi'

export default function AdminChat() {
  const [selected, setSelected] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const qc = useQueryClient()
  const sessions = useQuery({ queryKey: ['chat-sessions'], queryFn: chatApi.sessions, refetchInterval: 3000 })
  const chat = useQuery({ queryKey: ['admin-chat', selected], queryFn: () => chatApi.adminPoll(selected!), enabled: !!selected, refetchInterval: 3000 })
  const current = chat.data?.session
  async function act(task: () => Promise<unknown>) {
    if (busy) return
    setBusy(true); setError('')
    try { await task(); await qc.invalidateQueries({ queryKey: ['chat-sessions'] }); await qc.invalidateQueries({ queryKey: ['admin-chat'] }) }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }
  return <div>
    <h1 className="mb-5 text-[26px] font-semibold">Hỗ trợ khách hàng</h1>
    {(error || sessions.error || chat.error) && <p role="alert" className="mb-4 rounded-xl bg-raspberry-soft p-4 text-raspberry-ink">{error || sessions.error?.message || chat.error?.message}</p>}
    <div className="grid grid-cols-[220px_minmax(0,1fr)] gap-5">
      <Panel className="p-4">
        <h2 className="mb-4 font-semibold">Cuộc trò chuyện</h2>
        {sessions.isLoading && <p className="text-muted">Đang tải…</p>}
        {sessions.data?.length === 0 && <p className="text-[14px] text-muted">Chưa có cuộc trò chuyện.</p>}
        {sessions.data?.map((session) => <button key={session.id} type="button" onClick={() => { setSelected(session.id); setReply(''); setError('') }} className={'mb-2 block w-full rounded-xl p-3 text-left text-[13px] ' + (selected === session.id ? 'bg-sea-soft' : 'bg-canvas hover:bg-rail')}>
          <b>{session.customer_name ?? 'Khách ' + session.id.slice(0, 5)}</b>
          {session.needs_human && <span className="mt-1 block font-medium text-raspberry-ink">Cần người bán</span>}
          <span className="mt-1 block text-muted">{session.mode === 'human' ? 'Người bán' : 'Trợ lý AI'}</span>
          <span className="mt-1 block truncate">{session.last_message?.text}</span>
        </button>)}
      </Panel>
      <Panel className="p-5">
        {current ? <>
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-semibold">{current.mode === 'human' ? 'Người bán đang tiếp quản' : 'Trợ lý đang trả lời'}</h2>
            <Button size="sm" disabled={busy} onClick={() => void act(() => chatApi.setMode(current.id, current.mode === 'human' ? 'ai' : 'human'))}>{current.mode === 'human' ? 'Trả lại cho trợ lý' : 'Tiếp quản'}</Button>
          </div>
          <div className="h-[360px] overflow-y-auto pr-2" role="log"><ChatMessages messages={chat.data?.messages ?? []} /></div>
          <form onSubmit={(e) => { e.preventDefault(); if (reply.trim()) void act(async () => { await chatApi.reply(current.id, reply); setReply('') }) }} className="mt-4 flex flex-wrap gap-2">
            <input aria-label="Trả lời khách" value={reply} onChange={(e) => setReply(e.target.value)} maxLength={1000} placeholder="Trả lời khách" className="min-w-0 flex-1 rounded-xl bg-canvas p-3 text-[14px]" />
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => void act(async () => setReply((await chatApi.draft(current.id)).reply))}>Gợi ý trả lời</Button>
            <Button type="submit" size="sm" disabled={busy || !reply.trim()}>Gửi</Button>
          </form>
        </> : <p className="py-20 text-center text-muted">Chọn một cuộc trò chuyện để hỗ trợ khách.</p>}
      </Panel>
    </div>
    <Panel className="mt-5 p-5">
      <h2 className="font-semibold">Trợ lý người bán</h2>
      <form onSubmit={(e) => { e.preventDefault(); if (question.trim()) void act(async () => setAnswer((await chatApi.ask(question)).reply)) }} className="mt-4 flex gap-3">
        <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={1000} aria-label="Câu hỏi cho trợ lý người bán" placeholder="Ví dụ: Máy nào sắp hết hàng" className="min-w-0 flex-1 rounded-xl bg-canvas p-3 text-[14px]" />
        <Button type="submit" disabled={busy || !question.trim()}>Hỏi</Button>
      </form>
      {answer && <p className="mt-4 whitespace-pre-wrap text-[14px] leading-relaxed">{answer}</p>}
    </Panel>
  </div>
}
