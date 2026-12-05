import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Check, ImageOff, PackageX } from '../../components/icons'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { ApiError, imageUrl, type CategorySlug, type GradeCode, type Product, type ProductInput } from '../../api'
import { useImages, useProduct, useSaveProduct } from '../../api/hooks'
import { AdminCard } from '../../components/admin/kit'
import { InputField, TextareaField, inputClass } from '../../components/Field'
import { ProductCard } from '../../components/ProductCard'
import { useToast } from '../../components/Toast'
import { Button, ButtonLink, EmptyState, Panel, cx } from '../../components/ui'
import { CATEGORY_LABEL, CATEGORY_ORDER, GRADE_DOT, GRADE_LABEL, GRADE_ORDER } from '../../lib/catalog'

const intString = (label: string, { min, max }: { min: number; max?: number }) =>
  z
    .string()
    .trim()
    .min(1, `Nhập ${label}`)
    .regex(/^\d+$/, `${label[0].toUpperCase()}${label.slice(1)} phải là số nguyên`)
    .refine((v) => Number(v) >= min && (max === undefined || Number(v) <= max), {
      message: max === undefined ? `Tối thiểu ${min}` : `Trong khoảng ${min} đến ${max}`,
    })

const schema = z
  .object({
    name: z.string().trim().min(1, 'Nhập tên sản phẩm'),
    category: z.enum(['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien']),
    grade: z.enum(['A', 'B', 'C', 'Parts']),
    battery: z.string(),
    price: intString('giá', { min: 0 }),
    stock: intString('tồn kho', { min: 0 }),
    description: z.string().trim().min(1, 'Nhập mô tả'),
    image: z.string().nullable(),
  })
  .superRefine((v, ctx) => {
    if (v.category === 'phu-kien') return
    const b = v.battery.trim()
    const msg = !b
      ? 'Cần nhập % pin'
      : !/^\d+$/.test(b) || Number(b) > 100
        ? 'Pin là số nguyên từ 0 đến 100'
        : null
    if (msg) ctx.addIssue({ code: 'custom', path: ['battery'], message: msg })
  })

type FormValues = z.infer<typeof schema>

const toForm = (p?: Product): FormValues => ({
  name: p?.name ?? '',
  category: p?.category ?? 'laptop',
  grade: p?.grade ?? 'A',
  battery: p?.battery == null ? '' : String(p.battery),
  price: p ? String(p.price) : '',
  stock: p ? String(p.stock) : '',
  description: p?.description ?? '',
  image: p?.image ?? null,
})

const toInput = (v: FormValues): ProductInput => ({
  name: v.name.trim(),
  category: v.category,
  grade: v.grade,
  battery: v.category === 'phu-kien' ? null : Number(v.battery),
  price: Number(v.price),
  stock: Number(v.stock),
  description: v.description.trim(),
  image: v.image,
})

export function ProductFormPage() {
  const { id } = useParams()
  const { data, isLoading, isError } = useProduct(id ?? '')
  if (!id) return <ProductForm />
  if (isLoading) return <div className="skeleton h-[640px] rounded-[var(--radius-panel)]" />
  if (isError || !data)
    return (
      <Panel>
        <EmptyState
          icon={<PackageX className="size-7" />}
          title="Không tìm thấy sản phẩm"
          action={<ButtonLink to="/admin/products">Về danh sách</ButtonLink>}
        />
      </Panel>
    )
  return <ProductForm key={data.id} product={data} />
}

function ProductForm({ product }: { product?: Product }) {
  const navigate = useNavigate()
  const toast = useToast()
  const save = useSaveProduct()
  const { data: images = [] } = useImages()
  const {
    register,
    control,
    handleSubmit,
    setValue,
    clearErrors,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: 'onTouched', defaultValues: toForm(product) })

  const values = useWatch({ control }) as FormValues
  const isAccessory = values.category === 'phu-kien'

  useEffect(() => {
    if (isAccessory) {
      setValue('battery', '')
      clearErrors('battery')
    }
  }, [isAccessory, setValue, clearErrors])

  const preview: Product = {
    id: product?.id ?? 'mới',
    name: values.name || 'Tên sản phẩm',
    category: values.category,
    grade: values.grade,
    battery: isAccessory || !/^\d+$/.test(values.battery ?? '') ? null : Math.min(100, Number(values.battery)),
    price: /^\d+$/.test(values.price ?? '') ? Number(values.price) : 0,
    stock: /^\d+$/.test(values.stock ?? '') ? Number(values.stock) : 0,
    description: values.description,
    image: values.image,
  }

  const onSubmit = handleSubmit((v) =>
    save.mutate(
      { id: product?.id, input: toInput(v) },
      {
        onSuccess: (saved) => {
          toast(product ? `Đã lưu thay đổi cho ${saved.name}` : `Đã thêm ${saved.name}`)
          navigate('/admin/products')
        },
        onError: (e) => {
          if (e instanceof ApiError) {
            for (const field of ['name', 'category', 'grade', 'battery', 'price', 'stock', 'description', 'image'] as const) {
              if (e.fields[field]) setError(field, { type: 'server', message: e.fields[field] })
            }
          }
          toast(e.message, 'error')
        },
      },
    ),
  )

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/admin/products')}
          className="grid size-9 place-items-center rounded-full bg-white text-muted shadow-[0_1px_2px_rgb(7_59_76/0.06)] transition hover:text-midnight"
          aria-label="Quay lại danh sách"
        >
          <ArrowLeft className="size-4" />
        </button>
        <h1 className="text-[22px] font-semibold tracking-[-0.02em]">{product ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        {product && (
          <span className="text-[13px] text-muted">
            Mã <span className="mono text-midnight">{product.id}</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_280px] items-start gap-5">
        <div className="space-y-5">
          <AdminCard className="p-7">
            <h2 className="text-[16px] font-semibold">Thông tin cơ bản</h2>
            <div className="mt-6 space-y-6">
              <Row label="Hình ảnh">
                <Controller
                  control={control}
                  name="image"
                  render={({ field }) => (
                    <div role="radiogroup" aria-label="Ảnh sản phẩm" className="grid grid-cols-6 gap-2.5">
                      <ImageOption active={field.value === null} onClick={() => field.onChange(null)} label="Không có ảnh">
                        <ImageOff className="size-5 text-faint" strokeWidth={1.5} />
                      </ImageOption>
                      {images.map((img) => (
                        <ImageOption key={img} active={field.value === img} onClick={() => field.onChange(img)} label={img.replace('images/', '')}>
                          <img src={imageUrl(img)!} alt="" className="max-h-full max-w-full rounded-md object-contain" />
                        </ImageOption>
                      ))}
                    </div>
                  )}
                />
              </Row>
              <Row label="Tên sản phẩm" required>
                <InputField label="Tên sản phẩm" error={errors.name?.message} {...register('name')} />
              </Row>
              <Row label="Danh mục" required>
                <select
                  className={cx(inputClass(), 'h-12 w-[260px] cursor-pointer appearance-none bg-[length:16px] bg-[right_14px_center] bg-no-repeat')}
                  style={{ backgroundImage: CHEVRON }}
                  aria-label="Danh mục"
                  {...register('category')}
                >
                  {CATEGORY_ORDER.map((c: CategorySlug) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABEL[c]}
                    </option>
                  ))}
                </select>
              </Row>
              <Row label="Mô tả" required>
                <TextareaField label="Mô tả" error={errors.description?.message} {...register('description')} />
              </Row>
            </div>
          </AdminCard>

          <AdminCard className="p-7">
            <h2 className="text-[16px] font-semibold">Tình trạng</h2>
            <div className="mt-6 space-y-6">
              <Row label="Tình trạng" required>
                <Controller
                  control={control}
                  name="grade"
                  render={({ field }) => (
                    <div role="radiogroup" aria-label="Tình trạng" className="flex flex-wrap gap-2">
                      {GRADE_ORDER.map((g: GradeCode) => {
                        const active = field.value === g
                        return (
                          <button
                            key={g}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => field.onChange(g)}
                            className={cx(
                              'flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] transition',
                              active ? 'bg-white font-semibold text-midnight ring-2 ring-midnight' : 'bg-canvas text-midnight/80 hover:bg-rail',
                            )}
                          >
                            <span className={cx('size-2 rounded-full', GRADE_DOT[g])} />
                            {GRADE_LABEL[g]}
                          </button>
                        )
                      })}
                    </div>
                  )}
                />
              </Row>
              <Row label="Pin" required={!isAccessory}>
                <div className="w-[200px]">
                  <InputField
                    label="Pin"
                    inputMode="numeric"
                    className="num"
                    disabled={isAccessory}
                    placeholder={isAccessory ? 'Không áp dụng' : '0–100'}
                    suffix={isAccessory ? undefined : '%'}
                    error={errors.battery?.message}
                    {...register('battery')}
                  />
                </div>
              </Row>
            </div>
          </AdminCard>

          <AdminCard className="p-7">
            <h2 className="text-[16px] font-semibold">Thông tin bán hàng</h2>
            <div className="mt-6 space-y-6">
              <Row label="Giá" required>
                <div className="w-[260px]">
                  <InputField label="Giá" inputMode="numeric" className="num" suffix="₫" placeholder="0" error={errors.price?.message} {...register('price')} />
                </div>
              </Row>
              <Row label="Kho hàng" required>
                <div className="w-[200px]">
                  <InputField label="Kho hàng" inputMode="numeric" className="num" suffix="máy" placeholder="0" error={errors.stock?.message} {...register('stock')} />
                </div>
              </Row>
            </div>
          </AdminCard>
        </div>

        <aside className="sticky top-20">
          <p className="mb-2 text-[13px] font-medium text-muted">Xem trước</p>
          <ProductCard product={preview} preview />
        </aside>
      </div>

      <div className="sticky bottom-0 z-30 -mx-8 mt-6 flex items-center justify-end gap-3 bg-white/90 px-8 py-3.5 shadow-[0_-6px_20px_-12px_rgb(7_59_76/0.25)] backdrop-blur">
        <ButtonLink to="/admin/products" variant="secondary" className="h-10">
          Hủy
        </ButtonLink>
        <Button type="submit" className="h-10 px-6" disabled={save.isPending || (!!product && !isDirty)}>
          {save.isPending ? 'Đang lưu…' : product ? 'Lưu thay đổi' : 'Lưu sản phẩm'}
        </Button>
      </div>
    </form>
  )
}

/** Shopee-style row: label on the left, field on the right. */
function Row({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_minmax(0,1fr)] items-start gap-6">
      <span className="pt-3 text-right text-[14px] text-muted">
        {required && <span className="mr-0.5 text-raspberry-ink">*</span>}
        {label}
      </span>
      <div className="[&_label]:sr-only">{children}</div>
    </div>
  )
}

const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23073B4C' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`

function ImageOption({ active, onClick, label, children }: { active: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cx(
        'relative grid aspect-square place-items-center rounded-xl p-2 transition',
        active ? 'bg-white ring-2 ring-midnight' : 'bg-canvas hover:bg-rail',
      )}
    >
      {children}
      {active && (
        <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-midnight text-white">
          <Check className="size-3" strokeWidth={3} />
        </span>
      )}
    </button>
  )
}
