import { useEffect, useRef, useState } from 'react'
import { cx } from './ui'

/** A short line whose words light up one by one as it scrolls through the viewport. */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const words = text.split(' ')
  const [lit, setLit] = useState(words.length)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      // 0 when the line enters at 85% of the viewport, 1 when it reaches 35%.
      const p = Math.min(Math.max((vh * 0.85 - r.top) / (vh * 0.5), 0), 1)
      setLit(Math.round(p * words.length))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [words.length])

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i} className={cx('scroll-word', i < lit ? 'text-midnight' : 'text-midnight/15')}>
          {w}{' '}
        </span>
      ))}
    </p>
  )
}
