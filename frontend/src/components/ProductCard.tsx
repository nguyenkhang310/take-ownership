import { Check, Plus } from './icons'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../api'
import { useCart } from '../cart/CartContext'
import { LOW_STOCK } from '../lib/catalog'
import { BatteryText, GradeBadge, Price, ProductImage, cx } from './ui'

export function StockNote({ stock, className }: { stock: number; className?: string }) {
  if (stock === 0) return <span className={cx('text-[12px] font-semibold text-raspberry-ink', className)}>Sold out · Hết hàng</span>
  if (stock <= LOW_STOCK)
    return (
      <span className={cx('text-[12px] font-semibold text-coral-ink', className)}>
        Chỉ còn <span className="num">{stock}</span> máy
      </span>
    )
  return null
}

export function ProductCard({ product, preview }: { product: Product; preview?: boolean }) {
  const cart = useCart()
  const [justAdded, setJustAdded] = useState(false)
  const soldOut = product.stock === 0
  const inCart = cart.quantityOf(product.id)
  const canAdd = !soldOut && inCart < product.stock && !preview

  const add = () => {
    if (!canAdd) return
    cart.add(product.id, 1)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1400)
  }

  return (
    <article className="group relative flex h-full flex-col rounded-[22px] bg-white p-3 shadow-card transition-[box-shadow,transform] duration-500 ease-[var(--ease-out)] hover:shadow-card-hover has-[a:focus-visible]:shadow-card-hover">
      <Link
        data-testid={preview ? undefined : "product-card"}
        to={preview ? '#' : `/products/${product.id}`}
        onClick={preview ? (e) => e.preventDefault() : undefined}
        className="flex flex-1 flex-col outline-none after:absolute after:inset-0 after:rounded-[22px] focus-visible:after:ring-2 focus-visible:after:ring-cerulean"
      >
        <div className="relative overflow-hidden rounded-[16px] bg-white">
          <ProductImage
            image={product.image}
            alt={product.name}
            dimmed={soldOut}
            className="aspect-square w-full p-3"
            imgClassName="transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.045]"
          />
        </div>
        <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
          <div>
            <GradeBadge grade={product.grade} size="sm" />
          </div>
          <h3 className="mt-2.5 line-clamp-2 text-[17px] font-semibold leading-[1.3]">{product.name}</h3>
          <p className="mt-1 text-[13px] text-muted">
            {product.battery !== null && (
              <>
                <BatteryText level={product.battery} />
                <span className="mx-1.5 text-faint">/</span>
              </>
            )}
            {soldOut || product.stock <= LOW_STOCK ? (
              <StockNote stock={product.stock} className="text-[13px]" />
            ) : (
              <>
                <span className="num">{product.stock}</span> máy sẵn có
              </>
            )}
          </p>
          <div className="mt-auto pt-4">
            <Price amount={product.price} className={cx('text-[17px]', soldOut ? 'text-faint' : 'text-midnight')} />
          </div>
        </div>
      </Link>
      <button
        type="button"
        disabled={!canAdd}
        onClick={add}
        aria-label={soldOut ? 'Hết hàng' : canAdd ? `Thêm ${product.name} vào giỏ` : 'Đã có đủ trong giỏ'}
        title={soldOut ? 'Hết hàng' : canAdd ? 'Thêm vào giỏ' : 'Đã có đủ số lượng trong giỏ'}
        className={cx(
          'absolute bottom-4 right-4 z-[2] grid size-9 place-items-center rounded-full transition-[background-color,color,transform] duration-300 ease-[var(--ease-out)]',
          justAdded
            ? 'scale-105 bg-sea text-midnight'
            : canAdd
              ? 'bg-midnight text-white hover:scale-110 hover:bg-midnight-deep active:scale-95'
              : 'cursor-not-allowed bg-canvas text-faint',
        )}
      >
        {justAdded ? <Check className="size-4" strokeWidth={2.5} /> : <Plus className="size-[18px]" strokeWidth={2.25} />}
      </button>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-[22px] bg-white p-3">
      <div className="skeleton aspect-square w-full rounded-[16px]" />
      <div className="px-2 pt-4">
        <div className="skeleton h-5 w-28 rounded-full" />
        <div className="skeleton mt-3 h-5 w-3/4 rounded" />
        <div className="skeleton mt-2 h-4 w-1/2 rounded" />
        <div className="skeleton mt-5 h-5 w-2/5 rounded" />
      </div>
    </div>
  )
}
