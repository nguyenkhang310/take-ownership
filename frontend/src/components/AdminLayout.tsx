import { ChevronDown, ExternalLink, LayoutDashboard, Package, Plus, ReceiptText } from './icons'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useOrders, useProducts } from '../api/hooks'
import { LOW_STOCK } from '../lib/catalog'
import { LogoMark } from './Logo'
import ChatWidget from '../chat/ChatWidget'
import { CartButton } from './CartButton'
import { cx } from './ui'

export function AdminLayout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])
  const { data: orders = [] } = useOrders()
  const { data: products = [] } = useProducts()
  const newOrders = orders.filter((o) => o.status === 'New').length
  const low_stock = products.filter((p) => p.stock <= LOW_STOCK).length

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-40 grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-4 bg-white px-6 shadow-[0_1px_3px_rgb(7_59_76/0.07)]">
        <div className="flex items-center gap-3">
          <Link to="/admin" className="flex items-center gap-2">
            <LogoMark />
            <span className="text-[16px] font-semibold tracking-[-0.02em]">Take Ownership</span>
          </Link>
          <span className="h-5 w-px bg-hairline" />
          <span className="whitespace-nowrap text-[14px] text-muted">Kênh quản trị</span>
        </div>
        <nav aria-label="Chuyển trang quản trị" className="flex rounded-full bg-canvas p-1">
          {[
            { to: '/admin', label: 'Tổng quan', end: true },
            { to: '/admin/orders', label: 'Đơn hàng', badge: newOrders },
            { to: '/admin/products', label: 'Sản phẩm' },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cx(
                  'flex h-8 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-200',
                  isActive ? 'bg-white text-midnight shadow-[0_1px_3px_rgb(7_59_76/0.14)]' : 'text-muted hover:text-midnight',
                )
              }
            >
              {item.label}
              {!!item.badge && (
                <span className="num grid h-[18px] min-w-[18px] place-items-center rounded-full bg-raspberry px-1 text-[11px] font-semibold text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-2">
          <CartButton />
          <Link
            to="/admin/products/new"
            className="flex h-9 items-center gap-1.5 rounded-full bg-midnight px-4 text-[13px] font-semibold text-white transition hover:bg-midnight-deep active:scale-[0.97]"
          >
            <Plus className="size-4" />
            Thêm sản phẩm
          </Link>
          <Link
            to="/"
            className="flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-midnight/80 transition hover:bg-canvas hover:text-midnight"
          >
            <ExternalLink className="size-4" strokeWidth={1.8} />
            Cửa hàng
          </Link>
          <span className="mx-1 h-5 w-px bg-hairline" />
          <div className="flex items-center gap-2 pl-1">
            <span className="grid size-8 place-items-center rounded-full bg-midnight text-[12px] font-semibold text-white">CS</span>
            <span className="whitespace-nowrap text-[13px] font-medium">Chủ shop</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-[220px_1fr]">
        <aside className="sticky top-14 flex h-[calc(100vh-56px)] flex-col overflow-y-auto bg-white px-3 py-5">
          <NavGroup icon={LayoutDashboard} title="Tổng quan" to="/admin" end />
          <NavGroup icon={ReceiptText} title="Đơn hàng" base="/admin/orders">
            <SubLink to="/admin/orders" badge={newOrders}>
              Tất cả đơn
            </SubLink>
            <SubLink to="/admin/orders?tab=New">Chờ xử lý</SubLink>
            <SubLink to="/admin/orders?tab=Shipping">Đang giao</SubLink>
          </NavGroup>
          <NavGroup icon={Package} title="Sản phẩm" base="/admin/products">
            <SubLink to="/admin/products">Tất cả sản phẩm</SubLink>
            <SubLink to="/admin/products/new">Thêm sản phẩm</SubLink>
            <SubLink to="/admin/products?tab=low" badge={low_stock}>
              Sắp hết hàng
            </SubLink>
          </NavGroup>
          <NavGroup icon={ReceiptText} title="Hỗ trợ khách hàng" to="/admin/chat" />
        </aside>

        <main className="min-w-0 px-8 pb-28 pt-6">
          <div className="mx-auto max-w-[1180px]">
            <Outlet />
          </div>
        </main>
      </div>
      <ChatWidget />
    </div>
  )
}

function NavGroup({
  icon: Icon,
  title,
  to,
  base,
  end,
  children,
}: {
  icon: typeof Package
  title: string
  to?: string
  base?: string
  end?: boolean
  children?: ReactNode
}) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(true)
  if (to)
    return (
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) =>
          cx(
            'mb-2 flex h-10 items-center gap-2.5 rounded-xl px-3 text-[14px] font-semibold transition',
            isActive ? 'bg-canvas text-midnight' : 'text-midnight/85 hover:bg-canvas',
          )
        }
      >
        <Icon className="size-[18px]" strokeWidth={1.8} />
        {title}
      </NavLink>
    )
  const inside = base ? pathname.startsWith(base) : false
  return (
    <div className="mb-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cx('flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-[14px] font-semibold transition hover:bg-canvas', inside ? 'text-midnight' : 'text-midnight/85')}
      >
        <Icon className="size-[18px]" strokeWidth={1.8} />
        {title}
        <ChevronDown className={cx('ml-auto size-4 text-faint transition-transform duration-300', !open && '-rotate-90')} />
      </button>
      <div className={cx('grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out)]', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

function SubLink({ to, children, badge }: { to: string; children: ReactNode; badge?: number }) {
  const { pathname, search } = useLocation()
  const [path, query = ''] = to.split('?')
  const active = pathname === path && search.replace(/^\?/, '') === query
  return (
    <Link
      to={to}
      className={cx(
        'flex h-9 items-center rounded-xl pl-[42px] pr-3 text-[13px] transition',
        active ? 'bg-canvas font-semibold text-midnight' : 'text-muted hover:bg-canvas/60 hover:text-midnight',
      )}
    >
      {children}
      {!!badge && (
        <span className="num ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-raspberry px-1.5 text-[11px] font-semibold text-white">
          {badge}
        </span>
      )}
    </Link>
  )
}
