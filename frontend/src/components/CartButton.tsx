import { Check, ShoppingBag, X } from './icons'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useProducts } from '../api/hooks'
import { useCart } from '../cart/CartContext'
import { formatVnd } from '../lib/pricing'
import { ButtonLink, ProductImage, cx } from './ui'

export function CartButton() {
  const { count, lastAdded, dismissLastAdded } = useCart()
  const { data: products = [] } = useProducts()
  const location = useLocation()
  const [bumpKey, setBumpKey] = useState(0)

  useEffect(() => {
    if (!lastAdded) return
    setBumpKey(lastAdded.at)
    const t = setTimeout(dismissLastAdded, 4500)
    return () => clearTimeout(t)
  }, [lastAdded, dismissLastAdded])

  useEffect(() => {
    dismissLastAdded()
  }, [location.pathname, dismissLastAdded])

  const added = lastAdded ? products.find((p) => p.id === lastAdded.product_id) : undefined

  return (
    <div className="relative shrink-0">
      <Link
        to="/cart"
        className="relative grid size-10 place-items-center rounded-full text-midnight/80 transition-colors hover:bg-canvas hover:text-midnight"
        aria-label={`Giỏ hàng, ${count} sản phẩm`}
        title="Giỏ hàng"
      >
        <ShoppingBag className="size-[19px]" strokeWidth={1.7} />
        <span
          data-testid="cart-count"
          key={bumpKey}
          className={cx(
            'num absolute right-0 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[11px] font-semibold ring-2 ring-white transition-colors',
            count > 0 ? 'bg-midnight text-white' : 'bg-rail text-muted',
            bumpKey > 0 && 'animate-bump',
          )}
        >
          {count}
        </span>
      </Link>

      {added && lastAdded && (
        <div
          role="status"
          className="absolute right-0 top-[calc(100%+12px)] z-50 w-[360px] animate-pop-in rounded-2xl bg-white p-4 shadow-pop"
        >
          <span className="absolute -top-1.5 right-3.5 size-3 rotate-45 bg-white" />
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-sea-ink"><Check className="size-4" strokeWidth={2.5} />Đã thêm vào giỏ hàng</p>
            <button
              onClick={dismissLastAdded}
              className="grid size-7 place-items-center rounded-full text-muted transition hover:bg-canvas hover:text-midnight"
              aria-label="Đóng"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <ProductImage image={added.image} alt="" className="size-14 shrink-0 rounded-xl bg-canvas p-1" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-medium">{added.name}</p>
              <p className="mt-0.5 text-[13px] text-muted">
                <span className="num">{lastAdded.quantity}</span> × <span className="num">{formatVnd(added.price)}</span>
              </p>
            </div>
          </div>
          <ButtonLink to="/cart" variant="dark" className="mt-4 w-full">
            Xem giỏ hàng (<span className="num">{count}</span>)
          </ButtonLink>
        </div>
      )}
    </div>
  )
}
