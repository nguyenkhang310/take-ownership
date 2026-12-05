import { Check, Minus } from '../icons'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cx } from '../ui'

export function Checkbox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean
  indeterminate?: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  const on = checked || indeterminate
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation()
        onChange(!checked)
      }}
      className={cx(
        'grid size-[18px] shrink-0 place-items-center rounded-[5px] transition-[background-color,box-shadow] duration-150',
        on ? 'bg-midnight text-white' : 'bg-white shadow-[inset_0_0_0_1.5px_#b9c7cc] hover:shadow-[inset_0_0_0_1.5px_var(--color-midnight)]',
      )}
    >
      {indeterminate ? <Minus className="size-3" strokeWidth={3} /> : checked && <Check className="size-3" strokeWidth={3} />}
    </button>
  )
}

export interface TabItem<T extends string> {
  value: T
  label: string
  count?: number
}

/** Seller-centre style tabs with a sliding underline. */
export function Tabs<T extends string>({ items, value, onChange }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [bar, setBar] = useState<{ x: number; w: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (el) setBar({ x: el.offsetLeft, w: el.offsetWidth })
  }, [value, items])
  return (
    <div ref={ref} role="tablist" className="relative flex border-b border-hairline px-2">
      {items.map((t) => {
        const active = t.value === value
        return (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={cx(
              'relative h-12 px-4 text-[14px] whitespace-nowrap transition-colors duration-200',
              active ? 'font-semibold text-midnight' : 'text-muted hover:text-midnight',
            )}
          >
            {t.label}
            {t.count !== undefined && <span className={cx('num ml-1', active ? 'text-midnight' : 'text-faint')}>({t.count})</span>}
          </button>
        )
      })}
      {bar && (
        <span
          className="absolute -bottom-px h-[2px] rounded-full bg-midnight transition-[transform,width] duration-300 ease-[var(--ease-out)]"
          style={{ width: bar.w - 16, transform: `translateX(${bar.x + 8}px)`, left: 0 }}
        />
      )}
    </div>
  )
}

export function AdminCard({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx('rounded-2xl bg-white shadow-[0_1px_2px_rgb(7_59_76/0.05)]', className)}>{children}</section>
}

/** Sticky bottom bar shown while rows are selected. */
export function BulkBar({ count, noun, onClear, children }: { count: number; noun: string; onClear: () => void; children: ReactNode }) {
  return (
    <div
      className={cx(
        'fixed bottom-6 left-[calc(50%+110px)] z-40 -translate-x-1/2 transition-[transform,opacity] duration-300 ease-[var(--ease-out)]',
        count > 0 ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
      )}
      aria-hidden={count === 0}
    >
      <div className="flex items-center gap-4 rounded-2xl bg-midnight py-2.5 pl-5 pr-2.5 text-[14px] text-white shadow-pop">
        <span>
          Đã chọn <span className="num font-semibold">{count}</span> {noun}
        </span>
        <button type="button" onClick={onClear} className="text-mist transition hover:text-white">
          Bỏ chọn
        </button>
        <span className="h-5 w-px bg-white/15" />
        <div className="flex items-center gap-2">{children}</div>
      </div>
    </div>
  )
}

export function BulkButton({ children, onClick, tone = 'default' }: { children: ReactNode; onClick: () => void; tone?: 'default' | 'danger' | 'primary' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        'h-9 rounded-xl px-4 text-[13px] font-semibold transition active:scale-[0.97]',
        tone === 'danger' && 'bg-raspberry text-white hover:bg-raspberry-ink',
        tone === 'primary' && 'bg-white text-midnight hover:bg-mist',
        tone === 'default' && 'bg-white/10 text-white hover:bg-white/20',
      )}
    >
      {children}
    </button>
  )
}

export function PageTitle({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex items-center justify-between">
      <h1 className="text-[22px] font-semibold tracking-[-0.02em]">{title}</h1>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

export const adminInput =
  'h-10 rounded-xl bg-canvas px-3.5 text-[14px] text-midnight placeholder:text-faint outline-none transition hover:bg-rail/70 focus:bg-white focus:ring-2 focus:ring-cerulean'
