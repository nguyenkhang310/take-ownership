import { AlertTriangle, ShoppingBag, Trash2 } from '../components/icons'
import { Link } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { useCartLines, type CartLine } from '../cart/useCartLines'
import { OrderSummary } from '../components/OrderSummary'
import { BatteryText, ButtonLink, EmptyState, GradeBadge, Panel, ProductImage, QuantityStepper, cx } from '../components/ui'
import { formatVnd } from '../lib/pricing'

export function CartPage() {
  const cart = useCart()
  const { lines, totals, hasProblems, isLoading, isError, error, refetch } = useCartLines()

  return (
    <div className="container-shop pb-16">
      <div className="mt-8 flex items-baseline gap-3">
        <h1 className="text-[32px] font-semibold tracking-[-0.02em]">Giỏ hàng</h1>
        {cart.count > 0 && (
          <span className="text-[15px] text-muted">
            <span className="num font-semibold text-midnight">{cart.count}</span> sản phẩm
          </span>
        )}
      </div>

      {isError && <div role="alert" className="mt-4 rounded-2xl bg-raspberry-soft p-4 text-raspberry-ink">{error?.message} <button type="button" onClick={refetch} className="underline">Thử lại</button></div>}
      {cart.items.length === 0 ? (
        <Panel className="mt-6">
          <EmptyState
            icon={<ShoppingBag className="size-7" />}
            title="Giỏ hàng đang trống"
            action={<ButtonLink to="/">Tiếp tục mua sắm</ButtonLink>}
          />
        </Panel>
      ) : (
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)_380px] items-start gap-6">
          <Panel className="px-6 py-2">
            <div className="grid grid-cols-[minmax(0,1fr)_120px_140px_130px_40px] items-center gap-4 border-b border-canvas py-3 text-[13px] font-medium text-muted">
              <span>Sản phẩm</span>
              <span className="text-right">Đơn giá</span>
              <span className="text-center">Số lượng</span>
              <span className="text-right">Thành tiền</span>
              <span />
            </div>
            <ul>
              {lines.map((line) => (
                <CartRow key={line.product_id} line={line} loading={isLoading} />
              ))}
            </ul>
          </Panel>

          <aside className="sticky top-[96px] space-y-4">
            <OrderSummary
              subtotal={totals.subtotal}
              shipping={totals.shipping}
              total={totals.total}
              itemCount={lines.filter((l) => !l.problem).reduce((s, l) => s + l.quantity, 0)}
              footer={
                <>
                  {hasProblems && (
                    <p className="mb-3 flex items-start gap-2 rounded-xl bg-raspberry-soft px-3.5 py-3 text-[13px] font-medium text-raspberry-ink" role="alert">
                      <AlertTriangle className="mt-px size-4 shrink-0" />
                      Một số sản phẩm không đủ hàng. Điều chỉnh giỏ hàng để tiếp tục.
                    </p>
                  )}
                  {hasProblems || isLoading ? (
                    <span className="flex h-[52px] w-full cursor-not-allowed items-center justify-center rounded-xl bg-rail text-[15px] font-semibold text-faint">
                      Tiến hành đặt hàng
                    </span>
                  ) : (
                    <ButtonLink data-testid="checkout-link" to="/checkout" size="lg" className="w-full">
                      Tiến hành đặt hàng
                    </ButtonLink>
                  )}
                  <Link to="/" className="mt-3 block text-center text-[14px] font-medium text-cerulean-ink hover:underline">
                    Tiếp tục mua sắm
                  </Link>
                </>
              }
            />
          </aside>
        </div>
      )}
    </div>
  )
}

function CartRow({ line, loading }: { line: CartLine; loading: boolean }) {
  const cart = useCart()
  const { product, quantity, problem } = line

  if (!product) {
    return (
      <li data-testid="cart-line" className="flex items-center justify-between gap-4 border-b border-canvas py-5 last:border-b-0">
        {loading ? (
          <div className="skeleton h-20 w-full rounded-xl" />
        ) : (
          <>
            <p className="text-[14px] text-muted">Sản phẩm này không còn bán trong cửa hàng.</p>
            <RemoveButton onClick={() => cart.remove(line.product_id)} />
          </>
        )}
      </li>
    )
  }

  return (
    <li data-testid="cart-line" className={cx('grid grid-cols-[minmax(0,1fr)_120px_140px_130px_40px] items-center gap-4 border-b border-canvas py-5 last:border-b-0', problem && 'opacity-100')}>
      <div className="flex min-w-0 items-center gap-4">
        <Link to={`/products/${product.id}`} className="shrink-0 rounded-xl bg-canvas p-2 transition hover:bg-rail">
          <ProductImage image={product.image} alt={product.name} className="size-[72px]" dimmed={problem === 'sold_out'} />
        </Link>
        <div className="min-w-0">
          <Link to={`/products/${product.id}`} className="block truncate text-[15px] font-semibold hover:text-cerulean-ink">
            {product.name}
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <GradeBadge grade={product.grade} size="sm" />
            {product.battery !== null && (
              <span className="text-[13px] text-muted">
                <BatteryText level={product.battery} />
              </span>
            )}
          </div>
          {problem === 'sold_out' && <p className="mt-2 text-[13px] font-medium text-raspberry-ink">Sản phẩm đã hết hàng</p>}
          {problem === 'over_stock' && (
            <p className="mt-2 text-[13px] font-medium text-raspberry-ink">
              Chỉ còn <span className="num">{product.stock}</span> máy.{' '}
              <button className="underline underline-offset-2" onClick={() => cart.setQuantity(product.id, product.stock)}>
                Giảm về {product.stock}
              </button>
            </p>
          )}
        </div>
      </div>
      <span className="num text-right text-[14px]">{formatVnd(product.price)}</span>
      <div className="flex flex-col items-center gap-1">
        <QuantityStepper
          testId="line-qty"
          size="sm"
          value={quantity}
          max={Math.max(product.stock, quantity)}
          onChange={(v) => cart.setQuantity(product.id, Math.min(v, Math.max(product.stock, 1)))}
          disabled={product.stock === 0}
        />
        {product.stock > 0 && (
          <span className="text-[11px] text-muted">
            Tối đa <span className="num">{product.stock}</span>
          </span>
        )}
      </div>
      <span className="num text-right text-[15px] font-semibold">{line.line_total === undefined ? "—" : formatVnd(line.line_total)}</span>
      <RemoveButton onClick={() => cart.remove(product.id)} />
    </li>
  )
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Xóa khỏi giỏ hàng"
      title="Xóa khỏi giỏ hàng"
      className="grid size-10 place-items-center rounded-xl text-muted transition hover:bg-raspberry-soft hover:text-raspberry-ink"
    >
      <Trash2 className="size-[18px]" />
    </button>
  )
}
