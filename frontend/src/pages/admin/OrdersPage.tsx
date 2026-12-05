import { useQueryClient } from '@tanstack/react-query'
import { ChevronDown, Search } from '../../components/icons'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, type Order, type OrderStatus } from '../../api'
import { useOrders, useProducts, useUpdateOrderStatus } from '../../api/hooks'
import { AdminCard, BulkBar, BulkButton, Checkbox, PageTitle, Tabs, adminInput } from '../../components/admin/kit'
import { StatusBadge } from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
import { ConfirmDialog, ProductImage, cx } from '../../components/ui'
import { STATUS_LABEL, STATUS_ORDER, formatDateTime } from '../../lib/catalog'
import { normalize } from '../../lib/filter'
import { formatVnd } from '../../lib/pricing'

type Tab = 'all' | OrderStatus
const NEXT: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  New: { status: 'Shipping', label: 'Giao hàng' },
  Shipping: { status: 'Completed', label: 'Hoàn tất' },
}

export function OrdersPage() {
  const { data: orders = [], isLoading, error, refetch } = useOrders()
  const { data: products = [] } = useProducts()
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') ?? 'all'
  const tab = (raw === 'all' || STATUS_ORDER.includes(raw as OrderStatus) ? raw : 'all') as Tab
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [cancelling, setCancelling] = useState<Order[] | null>(null)
  const [bulkPending, setBulkPending] = useState(false)
  const update = useUpdateOrderStatus()
  const qc = useQueryClient()
  const toast = useToast()

  const searched = useMemo(() => {
    const q = normalize(query)
    if (!q) return orders
    return orders.filter((o) => normalize(`${o.code} ${o.customer.name} ${o.customer.phone}`).includes(q))
  }, [orders, query])
  const rows = tab === 'all' ? searched : searched.filter((o) => o.status === tab)
  const selectable = rows.filter((o) => o.status !== 'Cancelled')
  const allChecked = selectable.length > 0 && selectable.every((o) => selected.has(o.code))
  const chosen = orders.filter((o) => selected.has(o.code))

  const toggle = (set: typeof setSelected, code: string, on: boolean) =>
    set((s) => {
      const n = new Set(s)
      if (on) n.add(code)
      else n.delete(code)
      return n
    })

  const move = (order: Order, status: OrderStatus) =>
    update.mutate(
      { code: order.code, status },
      { onSuccess: () => toast(`${order.code}: ${STATUS_LABEL[status]}`), onError: (e) => toast(e.message, 'error') },
    )

  const bulkMove = async (list: Order[], status: OrderStatus) => {
    setBulkPending(true)
    try {
      for (const o of list) await api.updateOrderStatus(o.code, status)
      setSelected(new Set())
      toast(`Đã cập nhật ${list.length} đơn: ${STATUS_LABEL[status]}`)
    } catch (e) { toast((e as Error).message, "error") }
    finally { await qc.invalidateQueries(); setBulkPending(false) }
  }

  const imageOf = (id: string) => products.find((p) => p.id === id)?.image ?? null
  const canShip = chosen.filter((o) => o.status === 'New')
  const canComplete = chosen.filter((o) => o.status === 'Shipping')

  return (
    <>
      <PageTitle title="Đơn hàng" />
      {error && <p role="alert" className="mb-4 rounded-xl bg-raspberry-soft p-4 text-raspberry-ink">{error.message} <button type="button" onClick={() => void refetch()} className="underline">Thử lại</button></p>}

      <AdminCard>
        <Tabs<Tab>
          value={tab}
          onChange={(v) => {
            setParams(v === 'all' ? {} : { tab: v })
            setSelected(new Set())
          }}
          items={[
            { value: 'all', label: 'Tất cả', count: searched.length },
            ...STATUS_ORDER.map((s) => ({ value: s as Tab, label: STATUS_LABEL[s], count: searched.filter((o) => o.status === s).length })),
          ]}
        />
        <div className="flex items-center gap-3 px-6 py-4">
          <div className="relative w-[360px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Mã đơn, tên hoặc số điện thoại" aria-label="Tìm đơn hàng" className={cx(adminInput, 'w-full pl-10')} />
          </div>
          <span className="num ml-auto text-[13px] text-muted">{rows.length} đơn hàng</span>
        </div>

        <div className="grid grid-cols-[48px_minmax(0,1fr)_150px_120px_150px] items-center border-y border-hairline bg-canvas/60 py-3 pr-6 text-[13px] text-muted">
          <span className="pl-6">
            <Checkbox label="Chọn tất cả" checked={allChecked} indeterminate={!allChecked && selectable.some((o) => selected.has(o.code))} onChange={(on) => setSelected(on ? new Set(selectable.map((o) => o.code)) : new Set())} />
          </span>
          <span>Sản phẩm</span>
          <span className="text-right">Tổng tiền</span>
          <span className="pl-6">Trạng thái</span>
          <span className="text-right">Thao tác</span>
        </div>

        {isLoading && <div className="skeleton m-6 h-32 rounded-xl" />}

        <div className="space-y-3 bg-canvas/40 p-4">
          {rows.map((o) => {
            const checked = selected.has(o.code)
            const expanded = open.has(o.code)
            const next = NEXT[o.status]
            return (
              <div key={o.code} className={cx('overflow-hidden rounded-xl transition-colors', checked ? 'bg-white shadow-[0_0_0_2px_var(--color-midnight)]' : 'bg-white shadow-[0_1px_3px_rgb(7_59_76/0.08)]')}>
                <div className={cx('flex items-center gap-3 px-3 py-2.5 text-[13px]', 'bg-canvas/60')}>
                  <span className="grid w-6 place-items-center">
                    {o.status !== 'Cancelled' && <Checkbox label={`Chọn đơn ${o.code}`} checked={checked} onChange={(on) => toggle(setSelected, o.code, on)} />}
                  </span>
                  <span className="font-semibold">{o.customer.name}</span>
                  <span className="num text-muted">{o.customer.phone}</span>
                  <span className="ml-auto text-muted">
                    Mã đơn <span className="mono text-midnight">{o.code}</span>
                    <span className="mx-2 text-faint">|</span>
                    <span className="num">{formatDateTime(o.created_at)}</span>
                  </span>
                </div>
                <div className="grid grid-cols-[48px_minmax(0,1fr)_150px_120px_150px] items-start py-3 pr-3">
                  <span />
                  <ul className="space-y-2.5">
                    {o.lines.map((l) => (
                      <li key={l.product_id} className="flex items-center gap-3">
                        <ProductImage image={imageOf(l.product_id)} alt="" className="size-11 shrink-0 rounded-lg bg-canvas [&_span]:hidden [&_svg]:size-4" imgClassName="rounded-md" />
                        <span className="min-w-0 flex-1 truncate text-[14px]">{l.name}</span>
                        <span className="num pr-4 text-[13px] text-muted">x{l.quantity}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="text-right">
                    <p className="num text-[15px] font-semibold">{formatVnd(o.total)}</p>
                    <p className="mt-0.5 text-[12px] text-faint">{o.shipping_fee === 0 ? 'Miễn phí giao' : `Ship ${formatVnd(o.shipping_fee)}`}</p>
                  </div>
                  <div className="pl-6">
                    <StatusBadge status={o.status} />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {next && (
                      <button
                        type="button"
                        onClick={() => move(o, next.status)}
                        disabled={update.isPending}
                        className="h-8 rounded-lg bg-midnight px-3.5 text-[13px] font-semibold text-white transition hover:bg-midnight-deep active:scale-[0.97] disabled:opacity-50"
                      >
                        {next.label}
                      </button>
                    )}
                    {o.status !== 'Cancelled' && o.status !== 'Completed' && (
                      <button type="button" onClick={() => setCancelling([o])} className="text-[13px] font-medium text-muted hover:text-raspberry-ink">
                        Hủy đơn
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggle(setOpen, o.code, !expanded)}
                      aria-expanded={expanded}
                      className="flex items-center gap-0.5 text-[13px] font-medium text-cerulean-ink"
                    >
                      Chi tiết
                      <ChevronDown className={cx('size-3.5 transition-transform duration-300', expanded && 'rotate-180')} />
                    </button>
                  </div>
                </div>
                <div className={cx('grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out)]', expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                  <div className="overflow-hidden">
                    <dl className="mx-3 mb-3 grid grid-cols-4 gap-6 rounded-lg bg-canvas/60 px-4 py-3 text-[13px]">
                      <div>
                        <dt className="text-muted">Email</dt>
                        <dd className="mt-0.5 font-medium">{o.customer.email}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-muted">Địa chỉ</dt>
                        <dd className="mt-0.5 font-medium">{o.customer.address}</dd>
                      </div>
                      <div>
                        <dt className="text-muted">Tạm tính</dt>
                        <dd className="num mt-0.5 font-medium">{formatVnd(o.subtotal)}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            )
          })}
          {!isLoading && rows.length === 0 && (
            <p className="py-14 text-center text-[14px] text-muted">{orders.length === 0 ? 'Chưa có đơn hàng' : 'Không có đơn nào'}</p>
          )}
        </div>
      </AdminCard>

      <BulkBar count={selected.size} noun="đơn" onClear={() => setSelected(new Set())}>
        {canShip.length > 0 && (
          <BulkButton tone="primary" onClick={() => bulkMove(canShip, 'Shipping')}>
            Giao hàng ({canShip.length})
          </BulkButton>
        )}
        {canComplete.length > 0 && (
          <BulkButton onClick={() => bulkMove(canComplete, 'Completed')}>Hoàn tất ({canComplete.length})</BulkButton>
        )}
        <BulkButton tone="danger" onClick={() => setCancelling(chosen.filter((o) => o.status !== 'Completed' && o.status !== 'Cancelled'))}>
          Hủy đơn
        </BulkButton>
      </BulkBar>

      <ConfirmDialog
        open={!!cancelling}
        onOpenChange={(v) => !v && setCancelling(null)}
        title={cancelling && cancelling.length === 1 ? `Hủy đơn ${cancelling[0].code}?` : `Hủy ${cancelling?.length ?? 0} đơn?`}
        description={cancelling?.length === 0 ? 'Không có đơn nào có thể hủy trong số đã chọn.' : 'Hàng sẽ được trả lại kho. Không hoàn tác được.'}
        confirmLabel="Hủy đơn"
        pending={update.isPending || bulkPending}
        onConfirm={async () => {
          if (!cancelling || cancelling.length === 0) return setCancelling(null)
          await bulkMove(cancelling, 'Cancelled')
          setCancelling(null)
        }}
      />
    </>
  )
}
