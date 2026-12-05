import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cx } from './ui'

export interface SegmentOption<T extends string> {
  value: T
  label: ReactNode
  count?: number
  disabled?: boolean
}

/** Segmented control with a sliding selection thumb. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: SegmentOption<T>[]
  onChange: (v: T) => void
  label: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null)

  useLayoutEffect(() => {
    const measure = () => {
      const el = trackRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')
      if (el) setThumb({ x: el.offsetLeft, w: el.offsetWidth })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (trackRef.current) ro.observe(trackRef.current)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [value, options.length])

  return (
    <div ref={trackRef} role="radiogroup" aria-label={label} className="relative flex rounded-full bg-[#e8eef0] p-[3px]">
      {thumb && (
        <span
          aria-hidden="true"
          className="absolute top-[3px] bottom-[3px] rounded-full bg-white shadow-[0_1px_2px_rgb(7_59_76/0.08),0_3px_10px_-2px_rgb(7_59_76/0.12)] transition-[transform,width] duration-[420ms] ease-[var(--ease-out)]"
          style={{ width: thumb.w, transform: `translateX(${thumb.x - 3}px)`, left: 3 }}
        />
      )}
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
            className={cx(
              'relative z-[1] flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-200',
              active ? 'text-midnight' : 'text-muted hover:text-midnight',
              'disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:text-muted',
            )}
          >
            {o.label}
            {o.count !== undefined && <span className="num text-[12px] text-faint">{o.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
