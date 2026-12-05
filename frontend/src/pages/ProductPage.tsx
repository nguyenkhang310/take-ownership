import { Check, PackageX, Truck } from '../components/icons'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Product } from '../api'
import { useProduct, useProducts } from '../api/hooks'
import { useCart } from '../cart/CartContext'
import { ProductCard } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { Breadcrumb } from '../components/StoreLayout'
import { BatteryBar, Button, ButtonLink, EmptyState, GradeBadge, Panel, Price, ProductImage, QuantityStepper, cx } from '../components/ui'
import { CATEGORY_LABEL, GRADE_LABEL, GRADE_MEANING, LOW_STOCK } from '../lib/catalog'
import { formatVnd } from '../lib/pricing'

import { useShippingPolicy } from '../lib/shipping'

export function ProductPage() {
  const { id = '' } = useParams()
  const { data: product, isLoading, isError } = useProduct(id)

  if (isLoading) return <ProductSkeleton />
  if (isError || !product)
    return (
      <div className="container-shop py-12">
        <Panel>
          <EmptyState
            icon={<PackageX className="size-7" />}
            title="Không tìm thấy sản phẩm"
            action={<ButtonLink to="/">Về cửa hàng</ButtonLink>}
          />
        </Panel>
      </div>
    )
  return <ProductDetail key={product.id} product={product} />
}

function ProductDetail({ product }: { product: Product }) {
  const cart = useCart()
  const shipping = useShippingPolicy()
  const navigate = useNavigate()
  const inCart = cart.quantityOf(product.id)
  const remaining = Math.max(0, product.stock - inCart)
  const soldOut = product.stock === 0
  const [qty, setQty] = useState(1)

  useEffect(() => {
    setQty((q) => Math.max(1, Math.min(q, remaining)))
  }, [remaining])

  const canBuy = remaining > 0
  const add = () => {
    if (!canBuy) return
    cart.add(product.id, qty)
    setQty(1)
  }

  return (
    <div className="pb-16">
      <div className="container-shop pt-10">
        <div className="grid grid-cols-[minmax(0,1fr)_440px] items-start gap-12">
          {/* Left: media and description */}
          <div className="space-y-5">
            <div className="relative overflow-hidden rounded-[28px] bg-white p-12 shadow-card">
              <ProductImage
                image={product.image}
                alt={product.name}
                dimmed={soldOut}
                className="pdp-image mx-auto aspect-[4/3] max-h-[540px] w-full"
              />
            </div>

            <div className="rounded-[28px] bg-white p-8 shadow-card">
              <h2 className="text-[22px] font-semibold">Mô tả</h2>
              <p className="mt-3 max-w-[620px] text-[17px] leading-[1.6] text-midnight/85">{product.description}</p>
              <dl className="mt-7 grid grid-cols-3 divide-x divide-hairline border-t border-hairline pt-6">
                <Spec label="Danh mục" value={CATEGORY_LABEL[product.category]} />
                <Spec label="Tình trạng" value={GRADE_LABEL[product.grade]} />
                <Spec label="Pin" value={product.battery === null ? 'Không áp dụng' : `${product.battery}%`} />
              </dl>
            </div>

          </div>

          {/* Right: purchase column */}
          <aside className="sticky top-[88px]">
            <p className="text-[14px] text-muted">{CATEGORY_LABEL[product.category]}</p>
            <h1 className="mt-1.5 text-[40px] font-semibold leading-[1.08] tracking-[-0.03em]">{product.name}</h1>
            <Price amount={product.price} className="mt-4 block text-[24px]" />

            <div className="mt-8 divide-y divide-hairline border-y border-hairline">
              <section className="py-6">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-[15px] font-medium">Tình trạng</h2>
                  <GradeBadge grade={product.grade} />
                </div>
                <p className="mt-1.5 text-[14px] text-muted">{GRADE_MEANING[product.grade]}</p>
              </section>

              {product.battery !== null && (
                <section className="py-6">
                  <BatteryBar level={product.battery} />
                </section>
              )}

              <section className="flex items-center justify-between py-5">
                <h2 className="text-[15px] font-medium">Tồn kho</h2>
                {soldOut ? (
                  <span className="text-[15px] font-semibold text-raspberry-ink">Hết hàng</span>
                ) : (
                  <span className={cx('text-[15px] font-semibold', product.stock <= LOW_STOCK ? 'text-coral-ink' : 'text-midnight')}>
                    Còn <span className="num">{product.stock}</span> máy
                  </span>
                )}
              </section>

              <section className="flex items-center justify-between py-4">
                <h2 className="text-[15px] font-medium">Số lượng</h2>
                <QuantityStepper testId="qty-input" value={canBuy ? qty : 0} min={canBuy ? 1 : 0} max={Math.max(remaining, 0)} onChange={setQty} disabled={!canBuy} />
              </section>
            </div>

            {inCart > 0 && (
              <p className="mt-4 flex items-center gap-1.5 text-[13px] text-muted">
                <Check className="size-4 text-sea-ink" />
                Giỏ hàng đã có <span className="num font-semibold text-midnight">{inCart}</span> máy này
                {remaining === 0 && !soldOut && ', bằng toàn bộ số lượng còn lại'}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button data-testid="add-to-cart" size="lg" variant="outline" onClick={add} disabled={!canBuy}>
                {soldOut ? 'Hết hàng' : canBuy ? 'Thêm vào giỏ' : 'Đã đủ số lượng'}
              </Button>
              <Button
                size="lg"
                variant="primary"
                disabled={!canBuy}
                onClick={() => {
                  add()
                  navigate('/cart')
                }}
              >
                Mua ngay
              </Button>
            </div>

            <div className="mt-6 flex items-start gap-3 text-[13px] leading-relaxed text-muted">
              <Truck className="mt-0.5 size-[18px] shrink-0 text-midnight/70" strokeWidth={1.6} />
              <p>
                Miễn phí giao từ <span className="num font-medium text-midnight">{shipping ? formatVnd(shipping.free_from) : "—"}</span>, dưới mức này{' '}
                <span className="num font-medium text-midnight">{shipping ? formatVnd(shipping.fee) : "—"}</span>
              </p>
            </div>
          </aside>
        </div>

        <RelatedProducts product={product} />

        <div className="mt-10">
          <Breadcrumb
            items={[
              { label: 'Trang chủ', to: '/' },
              { label: CATEGORY_LABEL[product.category], to: `/?cat=${product.category}` },
              { label: product.name },
            ]}
          />
        </div>
      </div>
    </div>
  )
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-6 first:pl-0">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="num mt-1 text-[17px] font-semibold">{value}</dd>
    </div>
  )
}

function RelatedProducts({ product }: { product: Product }) {
  const { data = [] } = useProducts()
  const others = data.filter((p) => p.id !== product.id)
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, 4)
  if (related.length === 0) return null
  return (
    <Reveal className="mt-20">
      <div className="flex items-end justify-between">
        <h2 className="text-[30px] font-semibold tracking-[-0.025em]">Sản phẩm khác</h2>
        <ButtonLink to="/" variant="ghost" size="sm">
          Xem tất cả
        </ButtonLink>
      </div>
      <ul className="mt-6 grid grid-cols-4 gap-5">
        {related.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

function ProductSkeleton() {
  return (
    <div className="container-shop pb-16 pt-6">
      <div className="grid grid-cols-[minmax(0,1fr)_440px] gap-8">
        <div className="skeleton aspect-[4/3] rounded-[var(--radius-panel)]" />
        <div className="space-y-4 rounded-[var(--radius-panel)] bg-white p-7">
          <div className="skeleton h-4 w-24 rounded" />
          <div className="skeleton h-8 w-3/4 rounded" />
          <div className="skeleton h-7 w-32 rounded-full" />
          <div className="skeleton h-9 w-48 rounded" />
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-12 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
