import { AlertCircle, PackageSearch, Search } from '../components/icons'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useOrdersByPhone } from '../api/hooks'
import { inputClass } from '../components/Field'
import { StatusBadge } from '../components/StatusBadge'
import { Button, EmptyState, Panel } from '../components/ui'
import { formatDateTime } from '../lib/catalog'
import { formatVnd } from '../lib/pricing'
import { PHONE_PATTERN } from '../lib/validation'

export function OrderLookupPage() {
  const [params, setParams] = useSearchParams()
  const phone = params.get('sdt')
  const [value, setValue] = useState(phone ?? '')
  const [error, setError] = useState<string | null>(null)
  const { data: orders, isFetching } = useOrdersByPhone(phone && PHONE_PATTERN.test(phone) ? phone : null)

  return (
    <div className="container-shop max-w-[880px] pb-16">
      <h1 className="mt-8 text-[32px] font-semibold tracking-[-0.02em]">Tra cứu đơn hàng</h1>
      <p className="mt-1.5 text-[15px] text-muted">Nhập số điện thoại bạn dùng khi đặt hàng.</p>

      <Panel className="mt-6 p-6">
        <form
          noValidate
          className="flex items-start gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            const v = value.trim()
            if (!v) return setError('Vui lòng nhập số điện thoại')
            if (!PHONE_PATTERN.test(v)) return setError('Cần đủ 10 số, bắt đầu bằng 0')
            setError(null)
            setParams({ sdt: v })
          }}
        >
          <div className="flex-1">
            <label htmlFor="lookup-phone" className="sr-only">
              Số điện thoại
            </label>
            <input
              id="lookup-phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="0901234567"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-invalid={!!error}
              className={`${inputClass(!!error)} num h-12`}
            />
            {error && (
              <p className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-raspberry-ink" role="alert">
                <AlertCircle className="size-3.5" />
                {error}
              </p>
            )}
          </div>
          <Button type="submit" variant="dark" className="h-12">
            <Search className="size-4" />
            Tra cứu
          </Button>
        </form>
      </Panel>

      {phone && PHONE_PATTERN.test(phone) && (
        <div className="mt-6">
          {isFetching && !orders ? (
            <div className="skeleton h-40 rounded-[var(--radius-panel)]" />
          ) : orders && orders.length > 0 ? (
            <ul className="space-y-3">
              {orders.map((o) => (
                <li key={o.code} className="animate-fade-up">
                  <Panel className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="mono text-[17px] font-semibold">{o.code}</span>
                        <StatusBadge status={o.status} />
                      </div>
                      <span className="num text-[18px] font-semibold">{formatVnd(o.total)}</span>
                    </div>
                    <p className="num mt-1 text-[13px] text-muted">{formatDateTime(o.created_at)}</p>
                    <ul className="mt-4 space-y-1.5 rounded-2xl bg-canvas px-4 py-3 text-[14px]">
                      {o.lines.map((l) => (
                        <li key={l.product_id} className="flex justify-between">
                          <span>
                            {l.name} <span className="num text-muted">× {l.quantity}</span>
                          </span>
                          <span className="num">{formatVnd(l.line_total)}</span>
                        </li>
                      ))}
                    </ul>
                  </Panel>
                </li>
              ))}
            </ul>
          ) : (
            <Panel>
              <EmptyState
                icon={<PackageSearch className="size-7" />}
                title="Không có đơn hàng nào"
                description={`Chưa có đơn hàng nào dùng số ${phone}.`}
              />
            </Panel>
          )}
        </div>
      )}
    </div>
  )
}
