import { CheckCircle2, Copy, PackageX } from '../components/icons'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useOrder } from '../api/hooks'
import { SummaryRow } from '../components/OrderSummary'
import { ButtonLink, EmptyState, Panel } from '../components/ui'
import { formatDateTime } from '../lib/catalog'
import { formatVnd } from '../lib/pricing'

export function ConfirmationPage() {
  const { code = '' } = useParams()
  const { data: order, isLoading, isError } = useOrder(code)
  const [copied, setCopied] = useState(false)

  if (isLoading)
    return (
      <div className="container-shop max-w-[720px] py-12">
        <div className="skeleton h-[420px] rounded-[var(--radius-panel)]" />
      </div>
    )

  if (isError || !order)
    return (
      <div className="container-shop max-w-[720px] py-12">
        <Panel>
          <EmptyState
            icon={<PackageX className="size-7" />}
            title="Không tìm thấy đơn hàng"
            action={<ButtonLink to="/tra-cuu-don-hang">Tra cứu đơn hàng</ButtonLink>}
          />
        </Panel>
      </div>
    )

  const itemCount = order.lines.reduce((s, l) => s + l.quantity, 0)

  return (
    <div className="container-shop max-w-[720px] pb-16 pt-10">
      <Panel className="animate-fade-up overflow-hidden">
        <div className="px-10 pb-8 pt-10 text-center">
          <CheckCircle2 className="mx-auto size-14 text-sea" strokeWidth={1.75} />
          <h1 className="mt-4 text-[28px] font-semibold tracking-[-0.02em]">Đã nhận đơn hàng</h1>
          <p className="mt-2 text-[15px] text-muted">
            Cảm ơn {order.customer.name}.
          </p>

          <div className="mx-auto mt-7 grid max-w-[480px] grid-cols-2 gap-px overflow-hidden rounded-2xl bg-rail">
            <div className="bg-canvas px-5 py-4 text-left">
              <p className="text-[12px] font-medium text-muted">Mã đơn hàng</p>
              <div className="mt-1 flex items-center gap-2">
                <span data-testid="order-code" className="mono text-[20px] font-semibold">{order.code}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(order.code).then(() => {
                      setCopied(true)
                      setTimeout(() => setCopied(false), 1600)
                    })
                  }}
                  className="grid size-7 place-items-center rounded-lg text-muted transition hover:bg-white hover:text-midnight"
                  aria-label="Sao chép mã đơn"
                  title={copied ? 'Đã sao chép' : 'Sao chép mã đơn'}
                >
                  {copied ? <CheckCircle2 className="size-4 text-sea-ink" /> : <Copy className="size-4" />}
                </button>
              </div>
            </div>
            <div className="bg-canvas px-5 py-4 text-left">
              <p className="text-[12px] font-medium text-muted">Tổng tiền</p>
              <p data-testid="order-total" className="num mt-1 text-[20px] font-semibold">{formatVnd(order.total)}</p>
            </div>
          </div>
        </div>

        <div className="bg-canvas/60 px-10 py-7">
          <ul className="space-y-2.5">
            {order.lines.map((l) => (
              <li key={l.product_id} className="flex items-baseline justify-between text-[14px]">
                <span>
                  {l.name} <span className="num text-muted">× {l.quantity}</span>
                </span>
                <span className="num font-medium">{formatVnd(l.line_total)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2.5 border-t border-rail pt-4">
            <SummaryRow label={<>Tạm tính (<span className="num">{itemCount}</span> sản phẩm)</>} value={formatVnd(order.subtotal)} />
            <SummaryRow label="Phí giao hàng" value={order.shipping_fee === 0 ? <span className="font-sans font-semibold text-sea-ink">Miễn phí</span> : formatVnd(order.shipping_fee)} />
            <SummaryRow label="Tổng cộng" value={formatVnd(order.total)} strong />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-8 gap-y-4 px-10 py-7 text-[14px]">
          <div>
            <dt className="text-[12px] text-muted">Người nhận</dt>
            <dd className="mt-0.5 font-medium">{order.customer.name}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-muted">Thời gian đặt</dt>
            <dd className="num mt-0.5 font-medium">{formatDateTime(order.created_at)}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-muted">Điện thoại · Email</dt>
            <dd className="mt-0.5 font-medium">
              <span className="num">{order.customer.phone}</span> · {order.customer.email}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] text-muted">Địa chỉ</dt>
            <dd className="mt-0.5 font-medium">{order.customer.address}</dd>
          </div>
        </dl>

        <div className="flex justify-center gap-3 px-10 pb-10">
          <ButtonLink to="/" size="lg">
            Tiếp tục mua sắm
          </ButtonLink>
          <ButtonLink to={`/tra-cuu-don-hang?sdt=${order.customer.phone}`} variant="secondary" size="lg">
            Tra cứu đơn hàng
          </ButtonLink>
        </div>
      </Panel>
    </div>
  )
}
