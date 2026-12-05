import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, Lock } from '../components/icons'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { ApiError } from '../api'
import { usePlaceOrder } from '../api/hooks'
import { useCart } from '../cart/CartContext'
import { useCartLines } from '../cart/useCartLines'
import { InputField } from '../components/Field'
import { OrderSummary } from '../components/OrderSummary'
import { Breadcrumb } from '../components/StoreLayout'
import { Button, Panel, ProductImage } from '../components/ui'
import { formatVnd } from '../lib/pricing'
import { EMAIL_PATTERN, PHONE_PATTERN } from '../lib/validation'

const schema = z.object({
  name: z.string().trim().min(1, 'Nhập họ và tên'),
  phone: z
    .string()
    .trim()
    .min(1, 'Nhập số điện thoại')
    .regex(PHONE_PATTERN, 'Cần đủ 10 số, bắt đầu bằng 0'),
  email: z
    .string()
    .trim()
    .min(1, 'Nhập email')
    .regex(EMAIL_PATTERN, 'Email chưa đúng, ví dụ ten@domain.com'),
  address: z.string().trim().min(1, 'Nhập địa chỉ nhận hàng'),
})
type FormValues = z.infer<typeof schema>

export function CheckoutPage() {
  const cart = useCart()
  const navigate = useNavigate()
  const { lines, totals, hasProblems, isLoading, isError: quoteError, error: quoteFailure, refetch: refreshCart } = useCartLines()
  const placeOrder = usePlaceOrder()
  const {
    register,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors, isSubmitted },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { name: '', phone: '', email: '', address: '' },
  })

  useEffect(() => {
    if (cart.items.length === 0 && !placeOrder.isSuccess) navigate('/cart', { replace: true })
  }, [cart.items.length, navigate, placeOrder.isSuccess])

  const submitting = useRef(false)
  const onSubmit = handleSubmit(
    (values) => {
      if (submitting.current || hasProblems || isLoading) return
      submitting.current = true
      placeOrder.mutate(
        { customer: values, items: cart.items },
        {
          onError: (error) => {
            if (error instanceof ApiError) for (const field of ["name", "phone", "email", "address"] as const) {
              if (error.fields[field]) setError(field, { type: "server", message: error.fields[field] })
            }
            refreshCart()
          },
          onSettled: () => { submitting.current = false },
          onSuccess: (order) => {
            navigate(`/orders/${order.code}`, { replace: true })
            cart.clear()
          },
        },
      )
    },
    (errs) => {
      const first = (['name', 'phone', 'email', 'address'] as const).find((k) => errs[k])
      if (first) setFocus(first)
    },
  )

  const errorCount = Object.keys(errors).length
  const itemCount = lines.reduce((s, l) => s + l.quantity, 0)

  return (
    <div className="container-shop pb-16">
      <div className="mt-6">
        <Breadcrumb items={[{ label: 'Giỏ hàng', to: '/cart' }, { label: 'Thông tin đặt hàng' }]} />
      </div>
      <h1 className="mt-3 text-[32px] font-semibold tracking-[-0.02em]">Thông tin đặt hàng</h1>

      <form onSubmit={onSubmit} noValidate className="mt-6 grid grid-cols-[minmax(0,1fr)_380px] items-start gap-6">
        <Panel className="p-8">
          <h2 className="text-[18px] font-semibold">Người nhận</h2>
          

          {isSubmitted && errorCount > 0 && (
            <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-raspberry-soft px-4 py-3 text-[14px] font-medium text-raspberry-ink" role="alert">
              <AlertTriangle className="size-4 shrink-0" />
              Còn <span className="num">{errorCount}</span> mục chưa đúng.
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5">
            <div className="col-span-2">
              <InputField label="Họ và tên" required autoComplete="name" placeholder="Nguyễn Văn An" error={errors.name?.message} {...register('name')} />
            </div>
            <InputField
              label="Số điện thoại"
              required
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="0901234567"
              className="num"
              maxLength={10}
              error={errors.phone?.message}
              hint="10 số, bắt đầu bằng 0"
              {...register('phone')}
            />
            <InputField
              label="Email"
              required
              type="email"
              autoComplete="email"
              placeholder="ten@domain.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <div className="col-span-2">
              <InputField
                label="Địa chỉ nhận hàng"
                required
                autoComplete="street-address"
                placeholder="Số nhà, đường, phường, quận, tỉnh"
                error={errors.address?.message}
                {...register('address')}
              />
            </div>
          </div>

          <div className="mt-7 flex items-center gap-3 rounded-2xl bg-canvas px-5 py-4 text-[14px]">
            <Lock className="size-4 shrink-0 text-muted" />
            Không cần thanh toán trước.
          </div>
        </Panel>

        <aside className="sticky top-[96px]">
          <OrderSummary
            title="Đơn hàng"
            subtotal={totals.subtotal}
            shipping={totals.shipping}
            total={totals.total}
            itemCount={itemCount}
            footer={
              <>
                {quoteError && <p role="alert" className="mb-3 text-raspberry-ink">{quoteFailure?.message}</p>}
                {placeOrder.isError && (
                  <p className="mb-3 flex items-start gap-2 rounded-xl bg-raspberry-soft px-3.5 py-3 text-[13px] font-medium text-raspberry-ink" role="alert">
                    <AlertTriangle className="mt-px size-4 shrink-0" />
                    <span>
                      Chưa đặt được hàng: {placeOrder.error.message}.{' '}
                      <Link to="/cart" className="underline underline-offset-2">
                        Xem giỏ hàng
                      </Link>
                    </span>
                  </p>
                )}
                {hasProblems && !placeOrder.isError && (
                  <p className="mb-3 rounded-xl bg-raspberry-soft px-3.5 py-3 text-[13px] font-medium text-raspberry-ink" role="alert">
                    Giỏ hàng có sản phẩm không đủ hàng.{' '}
                    <Link to="/cart" className="underline underline-offset-2">
                      Điều chỉnh giỏ hàng
                    </Link>
                  </p>
                )}
                <Button data-testid="place-order" type="submit" size="lg" className="w-full" disabled={placeOrder.isPending || hasProblems || isLoading}>
                  {placeOrder.isPending ? 'Đang đặt hàng…' : `Đặt hàng · ${formatVnd(totals.total)}`}
                </Button>
              </>
            }
          >
            <ul className="mt-4 space-y-3">
              {lines.map((l) =>
                l.product ? (
                  <li key={l.product_id} className="flex items-center gap-3">
                    <div className="relative shrink-0 rounded-xl bg-canvas p-1.5">
                      <ProductImage image={l.product.image} alt="" className="size-12" />
                      <span className="num absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-midnight text-[11px] font-semibold text-white">
                        {l.quantity}
                      </span>
                    </div>
                    <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{l.product.name}</span>
                    <span className="num text-[14px] font-medium">{l.line_total === undefined ? "—" : formatVnd(l.line_total)}</span>
                  </li>
                ) : null,
              )}
            </ul>
          </OrderSummary>
        </aside>
      </form>
    </div>
  )
}
