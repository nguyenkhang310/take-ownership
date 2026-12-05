import { Link } from 'react-router-dom'
import { cx } from './ui'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cx('size-7', className)} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#073B4C" />
      <path d="M9.5 11h13M16 11v11.5" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="22.4" cy="21.6" r="2.1" fill="#06D6A0" />
    </svg>
  )
}

export function Logo({ inverse }: { inverse?: boolean }) {
  return (
    <Link to="/" className="flex w-fit shrink-0 items-center gap-2 rounded-lg" aria-label="Take Ownership, về trang chủ">
      <LogoMark />
      <span className={cx('text-[17px] font-semibold tracking-[-0.025em] whitespace-nowrap', inverse ? 'text-white' : 'text-midnight')}>
        Take Ownership
      </span>
    </Link>
  )
}
