import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { clampBubble, panelPosition, type Point } from './bubblePosition'

const KEY = 'take-ownership.chat-position.v1'
const viewport = () => ({ width: window.innerWidth, height: window.innerHeight })
function initialPosition(): Point {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) return clampBubble(saved, viewport())
  } catch { /* Storage is optional. */ }
  return clampBubble({ x: window.innerWidth - 84, y: window.innerHeight - 84 }, viewport())
}

export function useDraggableBubble() {
  const [position, setPosition] = useState(initialPosition)
  const [screen, setScreen] = useState(viewport)
  const [dragging, setDragging] = useState(false)
  const point = useRef(position)
  const drag = useRef<{ id: number; x: number; y: number; origin: Point; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  function move(next: Point, persist = false) {
    const clamped = clampBubble(next, viewport())
    point.current = clamped
    setPosition(clamped)
    if (persist) { try { localStorage.setItem(KEY, JSON.stringify(clamped)) } catch { /* Keep the position in memory. */ } }
  }
  function start(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || (event.target as HTMLElement).closest('[data-no-drag]')) return
    suppressClick.current = false
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: point.current, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function dragMove(event: PointerEvent<HTMLElement>) {
    const active = drag.current
    if (!active || active.id !== event.pointerId) return
    const dx = event.clientX - active.x, dy = event.clientY - active.y
    if (!active.moved && Math.hypot(dx, dy) < 6) return
    active.moved = true
    setDragging(true)
    move({ x: active.origin.x + dx, y: active.origin.y + dy })
  }
  function stop(event: PointerEvent<HTMLElement>) {
    if (!drag.current || drag.current.id !== event.pointerId) return
    suppressClick.current = drag.current.moved
    drag.current = null
    setDragging(false)
    move(point.current, true)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  useEffect(() => {
    const resize = () => { setScreen(viewport()); move(point.current, true) }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  return {
    position, panel: panelPosition(position, screen), dragging,
    dragEvents: { onPointerDown: start, onPointerMove: dragMove, onPointerUp: stop, onPointerCancel: stop },
    shouldToggle(detail: number) { const toggle = !suppressClick.current || detail === 0; suppressClick.current = false; return toggle },
    keyboardMove(key: string, shift: boolean) {
      const step = shift ? 40 : 12
      const offsets: Record<string, Point> = { ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 }, ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step } }
      if (!offsets[key]) return false
      move({ x: point.current.x + offsets[key].x, y: point.current.y + offsets[key].y }, true)
      return true
    },
  }
}
