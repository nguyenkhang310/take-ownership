import type { ReactNode } from 'react'
import { formatVnd } from '../lib/pricing'
import { useShippingPolicy } from '../lib/shipping'
import { Panel, cx } from './ui'

export function SummaryRow({ label, value, strong, testId }: { label: ReactNode; value: ReactNode; strong?: boolean; testId?: string }) {
  return (
    <div className={cx('flex items-baseline justify-between', strong ? 'text-[16px] font-semibold' : 'text-[14px]')}>
      <span className={strong ? 'text-midnight' : 'text-muted'}>{label}</span>
      <span data-testid={testId} className={cx('num', strong ? 'text-[24px] font-semibold' : 'font-medium text-midnight')}>{value}</span>
    </div>
  )
}

export function FreeShippingProgress({ subtotal }: { subtotal: number }) {
  const shipping = useShippingPolicy()
  if (subtotal <= 0 || !shipping) return null
  const reached = subtotal >= shipping.free_from
  const pct = shipping.free_from > 0 ? Math.min(100, (subtotal / shipping.free_from) * 100) : 100
  return (
    <div className="rounded-2xl bg-canvas p-4">
      <p className="text-[13px] leading-snug">
        {reached ? (
          <span className="font-semibold text-sea-ink">Đơn hàng được miễn phí giao hàng</span>
        ) : (
          <>
            Mua thêm <span className="num font-semibold">{formatVnd(shipping.free_from - subtotal)}</span> để được miễn
            phí giao hàng
          </>
        )}
      </p>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-rail">
        <div className={cx('h-full rounded-full transition-[width] duration-500', reached ? 'bg-sea' : 'bg-marigold')} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function OrderSummary({
  title = 'Tóm tắt đơn hàng',
  subtotal,
  shipping,
  total,
  itemCount,
  children,
  footer,
}: {
  title?: string
  subtotal: number
  shipping: number
  total: number
  itemCount: number
  children?: ReactNode
  footer?: ReactNode
}) {
  return (
    <Panel className="p-6">
      <h2 className="text-[18px] font-semibold">{title}</h2>
      {children}
      <div className="mt-5 space-y-3">
        <SummaryRow
          testId="cart-subtotal"
          label={
            <>
              Tạm tính (<span className="num">{itemCount}</span> sản phẩm)
            </>
          }
          value={formatVnd(subtotal)}
        />
        <SummaryRow
          testId="cart-shipping"
          label="Phí giao hàng"
          value={shipping === 0 && subtotal > 0 ? <span className="font-sans font-semibold text-sea-ink">Miễn phí</span> : formatVnd(shipping)}
        />
      </div>
      <div className="mt-4">
        <FreeShippingProgress subtotal={subtotal} />
      </div>
      <div className="mt-5 border-t border-canvas pt-5">
        <SummaryRow testId="cart-total" label="Tổng cộng" value={formatVnd(total)} strong />
      </div>
      {footer && <div className="mt-6">{footer}</div>}
    </Panel>
  )
}
