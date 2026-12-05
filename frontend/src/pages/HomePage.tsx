import { BatteryMedium, Boxes, ChevronRight, LayoutGrid, SearchX, ShieldCheck, Truck, X } from '../components/icons'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { CategorySlug, GradeCode, Product } from '../api'
import { useProducts } from '../api/hooks'
import { BannerCarousel } from '../components/BannerCarousel'
import { ScrollWords } from '../components/ScrollWords'
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { Segmented } from '../components/Segmented'
import { Breadcrumb } from '../components/StoreLayout'
import { Button, EmptyState, GradeBadge, ProductImage, cx } from '../components/ui'
import { CATEGORY_LABEL, CATEGORY_ORDER, GRADE_LABEL, GRADE_MEANING, GRADE_ORDER } from '../lib/catalog'
import { useShippingPolicy } from '../lib/shipping'
import { SORT_LABEL, filterProducts, type SortKey } from '../lib/filter'
import { formatVnd } from '../lib/pricing'

const SORT_KEYS = Object.keys(SORT_LABEL) as SortKey[]

function useShopParams() {
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') as CategorySlug | null
  const grade = params.get('grade') as GradeCode | null
  const sortParam = params.get('sort') as SortKey | null
  const state = {
    query: params.get('q') ?? '',
    category: cat && CATEGORY_ORDER.includes(cat) ? cat : null,
    grade: grade && GRADE_ORDER.includes(grade) ? grade : null,
    sort: sortParam && SORT_KEYS.includes(sortParam) ? sortParam : ('moi-nhat' as SortKey),
  }
  const update = (patch: Partial<Record<'q' | 'cat' | 'grade' | 'sort', string | null>>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    if (next.get('sort') === 'moi-nhat') next.delete('sort')
    setParams(next, { preventScrollReset: true })
  }
  return { ...state, update }
}

export function HomePage() {
  const { data: products, isLoading, isError, refetch } = useProducts()
  const { query, category, grade, sort, update } = useShopParams()
  const shipping = useShippingPolicy()
  const all = products ?? []

  const results = useMemo(() => filterProducts(all, { query, category, grade, sort }), [all, query, category, grade, sort])
  // Facet counts respect the other active filters.
  const forCategories = useMemo(() => filterProducts(all, { query, grade }), [all, query, grade])
  const forGrades = useMemo(() => filterProducts(all, { query, category }), [all, query, category])
  const unitsAvailable = results.reduce((sum, p) => sum + p.stock, 0)
  const hasFilters = !!(query || category || grade)
  const resultKey = `${query}|${category}|${grade}|${sort}`

  const scrollToGrid = () => document.getElementById('san-pham')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="pb-20">
      <h1 className="sr-only">Take Ownership, máy đã qua sử dụng</h1>
      {isLoading ? <div className="skeleton h-[clamp(500px,calc(100vh-100px),760px)]" /> : <BannerCarousel products={all} />}

      <div className="container-shop">
        <ScrollWords
          text="Mỗi máy ghi rõ tình trạng, phần trăm pin và số lượng còn lại."
          className="mx-auto mt-28 max-w-[860px] text-center text-[44px] font-semibold leading-[1.15] tracking-[-0.03em]"
        />

        <Reveal className="mt-16">
          <CategoryTiles products={forCategories} catalog={all} current={category} onSelect={(slug) => update({ cat: slug })} />
        </Reveal>

        <ul className="mt-10 flex items-center justify-center gap-10 text-[13px] text-muted">
          {[
            { icon: ShieldCheck, text: 'Đã kiểm tra, tân trang' },
            { icon: BatteryMedium, text: 'Ghi rõ % pin' },
            { icon: Truck, text: shipping ? `Miễn phí giao từ ${formatVnd(shipping.free_from)}` : "Giao hàng toàn quốc" },
            { icon: Boxes, text: 'Không cần trả trước' },
          ].map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon className="size-4 text-midnight/60" strokeWidth={1.7} />
              {text}
            </li>
          ))}
        </ul>

        <section id="san-pham" className="scroll-mt-24">
          <div className="mt-16 flex items-end justify-between gap-6">
            <h2 className="text-[30px] font-semibold leading-tight tracking-[-0.025em]">
              {category ? CATEGORY_LABEL[category] : 'Tất cả sản phẩm'}
            </h2>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <Segmented<GradeCode | 'all'>
              label="Lọc theo tình trạng"
              value={grade ?? 'all'}
              onChange={(v) => update({ grade: v === 'all' ? null : v })}
              options={[
                { value: 'all', label: 'Tất cả', count: forGrades.length },
                ...GRADE_ORDER.map((g) => {
                  const n = forGrades.filter((p) => p.grade === g).length
                  return { value: g, label: GRADE_LABEL[g], count: n, disabled: n === 0 && grade !== g }
                }),
              ]}
            />
            <div className="flex items-center gap-3">
              <span className="text-[13px] text-muted">Sắp xếp</span>
              <Segmented<SortKey>
                label="Sắp xếp"
                value={sort}
                onChange={(v) => update({ sort: v })}
                options={SORT_KEYS.map((k) => ({ value: k, label: SORT_LABEL[k] }))}
              />
            </div>
          </div>

          <div className="mt-5 flex min-h-8 items-center gap-3 text-[14px] text-muted" aria-live="polite">
            <span>
              <span className="num font-semibold text-midnight">{results.length}</span> mẫu
              <span className="mx-1.5 text-faint">/</span>
              <span className="num font-semibold text-midnight">{unitsAvailable}</span> máy sẵn có
            </span>
            {hasFilters && (
              <div className="flex items-center gap-2">
                {query && <ActiveChip label={`“${query}”`} onClear={() => update({ q: null })} />}
                {category && <ActiveChip label={CATEGORY_LABEL[category]} onClear={() => update({ cat: null })} />}
                {grade && <ActiveChip label={GRADE_LABEL[grade]} onClear={() => update({ grade: null })} />}
                <button
                  type="button"
                  onClick={() => update({ q: null, cat: null, grade: null })}
                  className="ml-1 text-[13px] font-medium text-cerulean-ink hover:underline"
                >
                  Xóa bộ lọc
                </button>
              </div>
            )}
          </div>

          {isError ? (
            <div className="mt-4 rounded-[22px] bg-white">
              <EmptyState
                icon={<SearchX className="size-7" />}
                title="Không tải được danh sách sản phẩm"
                description="Vui lòng thử lại."
                action={<Button onClick={() => refetch()}>Thử lại</Button>}
              />
            </div>
          ) : isLoading ? (
            <ul className="mt-4 grid grid-cols-4 gap-5">
              {Array.from({ length: 8 }, (_, i) => (
                <li key={i}>
                  <ProductCardSkeleton />
                </li>
              ))}
            </ul>
          ) : results.length === 0 ? (
            <div className="mt-4 rounded-[22px] bg-white">
              <EmptyState
                icon={<SearchX className="size-7" />}
                title="Không có sản phẩm phù hợp"
                description="Thử bỏ bớt bộ lọc."
                action={
                  <Button variant="dark" onClick={() => update({ q: null, cat: null, grade: null })}>
                    Xem tất cả sản phẩm
                  </Button>
                }
              />
            </div>
          ) : (
            <ul key={resultKey} className="mt-4 grid grid-cols-4 gap-5">
              {results.map((p, i) => (
                <li key={p.id} className="grid-enter" style={{ animationDelay: `${Math.min(i, 7) * 45}ms` }}>
                  <Reveal className="h-full" delay={(i % 4) * 90}>
                    <ProductCard product={p} />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Reveal>
          <GradeGuide
            products={all}
            onPick={(g) => {
              update({ grade: g })
              scrollToGrid()
            }}
          />
        </Reveal>

        <div className="mt-14">
          <Breadcrumb
            items={[{ label: 'Trang chủ', to: '/' }, { label: category ? CATEGORY_LABEL[category] : 'Tất cả sản phẩm' }]}
          />
        </div>
      </div>
    </div>
  )
}

function CategoryTiles({
  products,
  catalog,
  current,
  onSelect,
}: {
  products: Product[]
  catalog: Product[]
  current: CategorySlug | null
  onSelect: (slug: CategorySlug | null) => void
}) {
  const items: { slug: CategorySlug | null; label: string; count: number; image: string | null }[] = [
    { slug: null, label: 'Tất cả', count: products.length, image: null },
    ...CATEGORY_ORDER.map((slug) => ({
      slug,
      label: CATEGORY_LABEL[slug],
      count: products.filter((p) => p.category === slug).length,
      image: catalog.find((p) => p.category === slug && p.image)?.image ?? null,
    })),
  ]
  return (
    <div className="flex justify-center gap-10" role="radiogroup" aria-label="Danh mục">
      {items.map((item) => {
        const active = current === item.slug
        return (
          <button
            key={item.label}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(active && item.slug ? null : item.slug)}
            className="group flex w-[112px] flex-col items-center"
          >
            <span
              className={cx(
                'grid size-[88px] place-items-center overflow-hidden rounded-[22px] bg-white transition-[box-shadow,transform] duration-500 ease-[var(--ease-out)]',
                active ? 'shadow-[0_0_0_2px_var(--color-midnight)]' : 'shadow-card group-hover:-translate-y-1 group-hover:shadow-card-hover',
              )}
            >
              {item.image ? (
                <ProductImage image={item.image} alt="" className="size-[68px]" imgClassName="rounded-[8px]" />
              ) : (
                <LayoutGrid className="size-8 text-midnight" strokeWidth={1.4} />
              )}
            </span>
            <span className={cx('mt-3 text-[14px] transition-colors', active ? 'font-semibold text-midnight' : 'font-medium text-midnight/80 group-hover:text-midnight')}>
              {item.label}
            </span>
            <span className="num mt-0.5 text-[12px] text-faint">{item.count} mẫu</span>
          </button>
        )
      })}
    </div>
  )
}

function ActiveChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex h-8 items-center gap-1 rounded-full bg-white pl-3 pr-1 text-[13px] font-medium text-midnight shadow-card">
      {label}
      <button
        type="button"
        onClick={onClear}
        aria-label={`Bỏ lọc ${label}`}
        className="grid size-6 place-items-center rounded-full text-muted transition hover:bg-canvas hover:text-midnight"
      >
        <X className="size-3.5" />
      </button>
    </span>
  )
}

function GradeGuide({ products, onPick }: { products: Product[]; onPick: (g: GradeCode) => void }) {
  return (
    <section id="phan-loai" className="mt-20 scroll-mt-24">
      <h2 className="text-[30px] font-semibold leading-tight tracking-[-0.025em]">
        Tình trạng máy
      </h2>
      <div className="mt-6 grid grid-cols-4 gap-5">
        {GRADE_ORDER.map((g) => {
          const n = products.filter((p) => p.grade === g).length
          return (
            <button
              key={g}
              type="button"
              onClick={() => onPick(g)}
              className="group flex flex-col items-start rounded-[22px] bg-white p-5 text-left shadow-card transition-shadow duration-500 ease-[var(--ease-out)] hover:shadow-card-hover"
            >
              <GradeBadge grade={g} />
              <p className="mt-2 text-[14px] text-muted">{GRADE_MEANING[g]}</p>
              <span className="mt-auto inline-flex items-center gap-0.5 pt-4 text-[13px] font-medium text-midnight">
                <span className="num mr-1">{n}</span> mẫu
                <ChevronRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
