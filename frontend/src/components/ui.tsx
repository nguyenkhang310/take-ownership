import * as Dialog from '@radix-ui/react-dialog'
import { ImageOff, Minus, Plus } from './icons'
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { imageUrl, type GradeCode } from '../api'
import { GRADE_DOT, GRADE_LABEL, GRADE_TEXT, batteryTone } from '../lib/catalog'
import { formatVnd } from '../lib/pricing'

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}

/* ---------- Buttons ---------- */

type Variant = 'primary' | 'dark' | 'outline' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const VARIANT: Record<Variant, string> = {
  primary: 'bg-midnight text-white hover:bg-midnight-deep disabled:bg-rail disabled:text-faint',
  dark: 'bg-midnight text-white hover:bg-midnight-deep disabled:bg-rail disabled:text-faint',
  outline:
    'bg-white text-midnight shadow-[inset_0_0_0_1.5px_var(--color-midnight)] hover:bg-canvas disabled:shadow-[inset_0_0_0_1.5px_var(--color-rail)] disabled:text-faint',
  secondary: 'bg-canvas text-midnight hover:bg-rail disabled:bg-canvas disabled:text-faint',
  ghost: 'bg-transparent text-midnight hover:bg-canvas disabled:text-faint',
  danger: 'bg-raspberry text-white hover:bg-raspberry-ink disabled:bg-rail disabled:text-faint',
}
const SIZE: Record<Size, string> = {
  sm: 'h-9 px-4 text-[13px] rounded-full gap-1.5',
  md: 'h-11 px-5 text-[14px] rounded-full gap-2',
  lg: 'h-[52px] px-7 text-[16px] rounded-full gap-2',
}

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra?: string) {
  return cx(
    'inline-flex select-none items-center justify-center font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-200 ease-[var(--ease-out)] active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100',
    VARIANT[variant],
    SIZE[size],
    extra,
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className, type = 'button', ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...rest} />
})

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  ...rest
}: LinkProps & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />
}

/* ---------- Catalog atoms ---------- */

/** Condition label: coloured dot + plain name. */
export function GradeBadge({ grade, size = 'md' }: { grade: GradeCode; size?: 'sm' | 'md' }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 font-medium whitespace-nowrap',
        size === 'sm' ? 'text-[12px]' : 'text-[14px]',
        GRADE_TEXT[grade],
      )}
    >
      <span className={cx('rounded-full', size === 'sm' ? 'size-1.5' : 'size-2', GRADE_DOT[grade])} />
      {GRADE_LABEL[grade]}
    </span>
  )
}

/** Battery as a plain readout; colour only when it needs attention. */
export function BatteryText({ level }: { level: number }) {
  return (
    <span className={cx('num', level < 70 ? batteryTone(level).text : undefined)}>
      Pin {level}%
    </span>
  )
}

export function BatteryBar({ level }: { level: number }) {
  const tone = batteryTone(level)
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[15px] font-medium">Sức khỏe pin</span>
        <span className="num text-[15px] font-semibold">{level}%</span>
      </div>
      <div
        className="mt-3 h-1 overflow-hidden rounded-full bg-hairline"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
        aria-label="Sức khỏe pin"
      >
        <div
          className={cx('h-full origin-left rounded-full transition-transform duration-[1200ms] ease-[var(--ease-out)]', tone.bar)}
          style={{ width: `${level}%` }}
        />
      </div>
    </div>
  )
}

export function Price({ amount, className }: { amount: number; className?: string }) {
  return <span className={cx('num font-semibold', className)}>{formatVnd(amount)}</span>
}

export function ProductImage({
  image,
  alt,
  className,
  imgClassName,
  dimmed,
}: {
  image: string | null
  alt: string
  className?: string
  imgClassName?: string
  dimmed?: boolean
}) {
  const src = imageUrl(image)
  return (
    <div className={cx('flex items-center justify-center overflow-hidden', className)}>
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={cx('max-h-full max-w-full rounded-[10px] object-contain', dimmed && 'opacity-40 grayscale', imgClassName)}
        />
      ) : (
        <div className="flex flex-col items-center gap-2 text-faint">
          <ImageOff className="size-7" strokeWidth={1.5} />
          <span className="text-[12px]">Chưa có ảnh</span>
        </div>
      )}
    </div>
  )
}

export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  size = 'md',
  disabled,
  label = 'Số lượng',
  testId,
}: {
  value: number
  min?: number
  max: number
  onChange: (v: number) => void
  size?: 'sm' | 'md'
  disabled?: boolean
  label?: string
  testId?: string
}) {
  const h = size === 'sm' ? 'h-9' : 'h-11'
  const w = size === 'sm' ? 'w-9' : 'w-11'
  const btn = cx(
    'grid place-items-center text-midnight transition hover:bg-rail disabled:cursor-not-allowed disabled:text-faint disabled:hover:bg-transparent',
    h,
    w,
  )
  return (
    <div className={cx('inline-flex items-center rounded-full bg-canvas', disabled && 'opacity-60')}>
      <button
        type="button"
        className={cx(btn, 'rounded-l-full')}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Giảm số lượng"
      >
        <Minus className="size-4" />
      </button>
      <input
        data-testid={testId}
        type="number"
        inputMode="numeric"
        aria-label={label}
        className={cx('num w-11 bg-transparent text-center text-[15px] font-semibold outline-none', h)}
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => {
          const n = Math.floor(Number(e.target.value))
          if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n)))
        }}
      />
      <button
        type="button"
        className={cx(btn, 'rounded-r-full')}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Tăng số lượng"
      >
        <Plus className="size-4" />
      </button>
    </div>
  )
}

/* ---------- Layout atoms ---------- */

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx('rounded-[var(--radius-panel)] bg-white shadow-card', className)}>{children}</section>
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div className="text-faint [&_svg]:size-10">{icon}</div>
      <h2 className="mt-4 text-[18px] font-semibold">{title}</h2>
      {description && <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/* ---------- Dialog ---------- */

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  pending,
  tone = 'danger',
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  confirmLabel: string
  onConfirm: () => void
  pending?: boolean
  tone?: 'danger' | 'dark'
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-midnight/40 backdrop-blur-[2px] data-[state=open]:animate-[fade-up_200ms_ease-out]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-panel)] bg-white p-7 shadow-pop data-[state=open]:animate-pop-in">
          <Dialog.Title className="text-[18px] font-semibold">{title}</Dialog.Title>
          <Dialog.Description className="mt-2 text-[14px] leading-relaxed text-muted">{description}</Dialog.Description>
          <div className="mt-7 flex justify-end gap-2">
            <Dialog.Close asChild>
              <Button variant="secondary">Hủy</Button>
            </Dialog.Close>
            <Button variant={tone} onClick={onConfirm} disabled={pending}>
              {pending ? 'Đang xử lý…' : confirmLabel}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
