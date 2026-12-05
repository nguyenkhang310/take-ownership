import { ChevronRight } from '../../components/icons'
import { Link } from 'react-router-dom'
import { useOrders, useOverview, useProducts } from '../../api/hooks'
import { AdminCard, PageTitle } from '../../components/admin/kit'
import { StatusBadge } from '../../components/StatusBadge'
import { GradeBadge, ProductImage, cx } from '../../components/ui'
import { LOW_STOCK, formatDateTime } from '../../lib/catalog'
import { formatVnd } from '../../lib/pricing'

export function OverviewPage() {
  const { data: overview } = useOverview()
  const { data: orders = [] } = useOrders()
  const { data: products = [] } = useProducts()

  const active = orders.filter((o) => o.status !== 'Cancelled')
  const unitsSold = active.reduce((s, o) => s + o.lines.reduce((n, l) => n + l.quantity, 0), 0)
  const todo = [
    { label: 'Chờ xử lý', value: orders.filter((o) => o.status === 'New').length, to: '/admin/orders?tab=New' },
    { label: 'Đang giao', value: orders.filter((o) => o.status === 'Shipping').length, to: '/admin/orders?tab=Shipping' },
    { label: 'Sắp hết hàng', value: products.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK).length, to: '/admin/products?tab=low' },
    { label: 'Hết hàng', value: products.filter((p) => p.stock === 0).length, to: '/admin/products?tab=out' },
  ]
  const stats = [
    { label: 'Doanh thu', value: formatVnd(overview?.revenue ?? 0), hint: 'Không tính đơn đã hủy' },
    { label: 'Đơn hàng', value: String(overview?.order_count ?? 0), hint: 'Tất cả trạng thái' },
    { label: 'Máy đã bán', value: String(unitsSold), hint: 'Không tính đơn đã hủy' },
    { label: 'Giá trị đơn trung bình', value: formatVnd(active.length ? Math.round((overview?.revenue ?? 0) / active.length) : 0), hint: 'Gồm phí giao hàng' },
  ]

  return (
    <>
      <PageTitle title="Tổng quan" />

      <AdminCard className="p-6">
        <h2 className="text-[16px] font-semibold">Việc cần làm</h2>
        <div className="mt-4 grid grid-cols-4 divide-x divide-hairline">
          {todo.map((t) => (
            <Link key={t.label} to={t.to} className="group px-4 py-2 text-center first:pl-0 last:pr-0">
              <p className={cx('num text-[28px] font-semibold leading-none transition-colors', t.value > 0 ? 'text-midnight group-hover:text-sea-ink' : 'text-faint')}>
                {t.value}
              </p>
              <p className="mt-2 text-[13px] text-muted transition-colors group-hover:text-midnight">{t.label}</p>
            </Link>
          ))}
        </div>
      </AdminCard>

      <AdminCard className="mt-5 p-6">
        <h2 className="text-[16px] font-semibold">Chỉ số bán hàng</h2>
        <div className="mt-4 grid grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl bg-canvas/70 p-4">
              <p className="text-[13px] text-muted">{s.label}</p>
              <p className="num mt-2 text-[22px] font-semibold leading-tight">{s.value}</p>
              <p className="mt-1 text-[12px] text-faint">{s.hint}</p>
            </div>
          ))}
        </div>
      </AdminCard>

      <div className="mt-5 grid grid-cols-[1.2fr_1fr] items-start gap-5">
        <AdminCard className="p-6">
          <CardHead title="Đơn hàng mới nhất" to="/admin/orders" />
          {orders.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-muted">Chưa có đơn hàng</p>
          ) : (
            <ul className="mt-2">
              {orders.slice(0, 6).map((o) => (
                <li key={o.code} className="flex items-center gap-3 border-t border-hairline py-3 first:border-t-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium">{o.customer.name}</p>
                    <p className="text-[12px] text-muted">
                      <span className="mono">{o.code}</span> · <span className="num">{formatDateTime(o.created_at)}</span>
                    </p>
                  </div>
                  <StatusBadge status={o.status} />
                  <span className="num w-[120px] text-right text-[14px] font-semibold">{formatVnd(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>

        <AdminCard className="p-6">
          <CardHead title="Sắp hết hàng" to="/admin/products?tab=low" />
          {overview && overview.low_stock.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-muted">Kho còn đủ hàng</p>
          ) : (
            <ul className="mt-2">
              {overview?.low_stock.map((p) => (
                <li key={p.id} className="flex items-center gap-3 border-t border-hairline py-3 first:border-t-0">
                  <ProductImage image={p.image} alt="" className="size-10 shrink-0 rounded-lg bg-white [&_span]:hidden [&_svg]:size-4" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/products/${p.id}`} className="block truncate text-[14px] font-medium hover:text-sea-ink">
                      {p.name}
                    </Link>
                    <GradeBadge grade={p.grade} size="sm" />
                  </div>
                  <span className={cx('num text-[13px] font-semibold', p.stock === 0 ? 'text-raspberry-ink' : 'text-coral-ink')}>
                    {p.stock === 0 ? 'Hết hàng' : `Còn ${p.stock}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      </div>
    </>
  )
}

function CardHead({ title, to }: { title: string; to: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[16px] font-semibold">{title}</h2>
      <Link to={to} className="flex items-center text-[13px] font-medium text-muted transition hover:text-midnight">
        Xem tất cả <ChevronRight className="size-4" />
      </Link>
    </div>
  )
}
