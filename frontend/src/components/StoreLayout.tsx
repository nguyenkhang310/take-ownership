import { PackageSearch } from './icons'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import type { CategorySlug } from '../api'
import { CATEGORY_LABEL, CATEGORY_ORDER } from '../lib/catalog'
import { formatVnd } from '../lib/pricing'
import { useShippingPolicy } from '../lib/shipping'
import { CartButton } from './CartButton'
import ChatWidget from '../chat/ChatWidget'
import { HeaderSearch } from './HeaderSearch'
import { Logo } from './Logo'
import { cx } from './ui'

function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return scrolled
}

function CategoryNav() {
  const location = useLocation()
  const [params] = useSearchParams()
  const current = location.pathname === '/' ? params.get('cat') : null
  return (
    <nav aria-label="Danh mục" className="flex shrink-0 items-center">
      {CATEGORY_ORDER.map((slug: CategorySlug) => {
        const active = current === slug
        return (
          <Link
            key={slug}
            to={`/?cat=${slug}`}
            aria-current={active ? 'page' : undefined}
            className={cx(
              'relative px-3.5 py-2 text-[14px] whitespace-nowrap transition-colors duration-200',
              'after:absolute after:inset-x-3.5 after:-bottom-[13px] after:h-[2px] after:origin-center after:rounded-full after:bg-midnight after:transition-transform after:duration-300 after:ease-[var(--ease-out)]',
              active ? 'font-semibold text-midnight after:scale-x-100' : 'font-medium text-midnight/70 after:scale-x-0 hover:text-midnight',
            )}
          >
            {CATEGORY_LABEL[slug]}
          </Link>
        )
      })}
    </nav>
  )
}

export function StoreLayout() {
  const scrolled = useScrolled()
  const shipping = useShippingPolicy()
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Bỏ qua đến nội dung
      </a>
      <div className="bg-midnight text-mist">
        <div className="container-shop flex h-9 items-center justify-center text-[13px]">
          {shipping ? <>Miễn phí giao hàng cho đơn từ&nbsp;<span className="num font-medium text-white">{formatVnd(shipping.free_from)}</span></> : "Máy đã kiểm tra · Tình trạng rõ ràng"}
        </div>
      </div>

      <header
        className={cx(
          'sticky top-0 z-40 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow] duration-300',
          scrolled ? 'bg-white/80 shadow-[0_8px_24px_-16px_rgb(7_59_76/0.3)]' : 'bg-white',
        )}
      >
        <div className="container-shop grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-6">
          <Logo />
          <CategoryNav />
          <div className="flex min-w-0 items-center justify-end gap-1.5">
            <HeaderSearch />
            <NavLink
              to="/tra-cuu-don-hang"
              className={({ isActive }) =>
                cx(
                  'grid size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-canvas',
                  isActive ? 'text-midnight' : 'text-midnight/75 hover:text-midnight',
                )
              }
              aria-label="Tra cứu đơn hàng"
              title="Tra cứu đơn hàng"
            >
              <PackageSearch className="size-[19px]" strokeWidth={1.7} />
            </NavLink>
            <CartButton />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <ChatWidget />
    </div>
  )
}

function Footer() {
  const year = new Date().getFullYear()
  const shipping = useShippingPolicy()
  return (
    <footer className="mt-auto bg-white text-[13px] text-muted">
      <div className="container-shop">
        <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] gap-10 border-b border-hairline py-12">
          <div>
            <Logo />
            <p className="mt-4">Máy cũ đã kiểm tra, ghi rõ tình trạng và pin.</p>
          </div>
          <FooterCol title="Danh mục">
            {CATEGORY_ORDER.map((slug) => (
              <FooterLink key={slug} to={`/?cat=${slug}`}>
                {CATEGORY_LABEL[slug]}
              </FooterLink>
            ))}
          </FooterCol>
          <FooterCol title="Mua hàng">
            <FooterLink to="/cart">Giỏ hàng</FooterLink>
            <FooterLink to="/tra-cuu-don-hang">Tra cứu đơn hàng</FooterLink>
            <FooterLink to="/#phan-loai">Tình trạng máy</FooterLink>
          </FooterCol>
          <FooterCol title="Giao hàng">
            <li>
              Miễn phí cho đơn từ <span className="num text-midnight">{shipping ? formatVnd(shipping.free_from) : "—"}</span>
            </li>
            <li>
              Đơn dưới mức này: <span className="num text-midnight">{shipping ? formatVnd(shipping.fee) : "—"}</span>
            </li>
          </FooterCol>
        </div>
        <div className="flex h-14 items-center justify-between">
          <span>© {year} Take Ownership</span>
          <div className="flex items-center gap-6">
            <Link to="/ghi-nhan-anh" className="transition-colors hover:text-midnight">
              Ghi nhận ảnh
            </Link>
            <Link to="/admin" className="transition-colors hover:text-midnight">
              Quản trị cửa hàng
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[13px] font-semibold text-midnight">{title}</h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  )
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="transition-colors hover:text-midnight">
        {children}
      </Link>
    </li>
  )
}

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Đường dẫn" className="text-[13px] text-muted">
      <ol className="flex items-center gap-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span className="text-faint">›</span>}
            {item.to ? (
              <Link to={item.to} className="transition hover:text-midnight">
                {item.label}
              </Link>
            ) : (
              <span className="text-midnight">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
