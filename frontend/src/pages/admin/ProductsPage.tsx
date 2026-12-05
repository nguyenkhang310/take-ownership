import { Plus, Search } from '../../components/icons'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, type CategorySlug, type Product } from '../../api'
import { useDeleteProduct, useProducts } from '../../api/hooks'
import { AdminCard, BulkBar, BulkButton, Checkbox, PageTitle, Tabs, adminInput } from '../../components/admin/kit'
import { useToast } from '../../components/Toast'
import { ButtonLink, ConfirmDialog, GradeBadge, ProductImage, cx } from '../../components/ui'
import { useQueryClient } from '@tanstack/react-query'
import { CATEGORY_LABEL, CATEGORY_ORDER, LOW_STOCK } from '../../lib/catalog'
import { filterProducts } from '../../lib/filter'
import { formatVnd } from '../../lib/pricing'

type Tab = 'all' | 'in' | 'low' | 'out'
const TAB_TEST: Record<Tab, (p: Product) => boolean> = {
  all: () => true,
  in: (p) => p.stock > LOW_STOCK,
  low: (p) => p.stock > 0 && p.stock <= LOW_STOCK,
  out: (p) => p.stock === 0,
}

export function ProductsPage() {
  const { data: products = [], isLoading, error, refetch } = useProducts()
  const [params, setParams] = useSearchParams()
  const tab = (['all', 'in', 'low', 'out'].includes(params.get('tab') ?? '') ? params.get('tab') : 'all') as Tab
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategorySlug | ''>('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [toDelete, setToDelete] = useState<Product[] | null>(null)
  const [bulkPending, setBulkPending] = useState(false)
  const del = useDeleteProduct()
  const qc = useQueryClient()
  const toast = useToast()

  const base = useMemo(() => filterProducts(products, { query, category: category || null }), [products, query, category])
  const rows = base.filter(TAB_TEST[tab])
  const allChecked = rows.length > 0 && rows.every((r) => selected.has(r.id))
  const someChecked = rows.some((r) => selected.has(r.id))

  const toggle = (id: string, on: boolean) =>
    setSelected((s) => {
      const n = new Set(s)
      if (on) n.add(id)
      else n.delete(id)
      return n
    })

  const confirmDelete = async () => {
    if (!toDelete) return
    if (toDelete.length === 1) {
      del.mutate(toDelete[0].id, {
        onSuccess: () => {
          toast(`Đã xóa ${toDelete[0].name}`)
          toggle(toDelete[0].id, false)
          setToDelete(null)
        },
        onError: (e) => toast(e.message, "error"),
      })
      return
    }
    setBulkPending(true)
    try {
      for (const p of toDelete) await api.deleteProduct(p.id)
      toast(`Đã xóa ${toDelete.length} sản phẩm`)
      setSelected(new Set())
      setToDelete(null)
    } catch (e) { toast((e as Error).message, "error") }
    finally { await qc.invalidateQueries(); setBulkPending(false) }
  }

  return (
    <>
      <PageTitle
        title="Sản phẩm"
        actions={
          <ButtonLink to="/admin/products/new" size="sm" className="h-10 px-4">
            <Plus className="size-4" strokeWidth={2.5} />
            Thêm sản phẩm
          </ButtonLink>
        }
      />

      {error && <p role="alert" className="mb-4 rounded-xl bg-raspberry-soft p-4 text-raspberry-ink">{error.message} <button type="button" onClick={() => void refetch()} className="underline">Thử lại</button></p>}
      <AdminCard>
        <Tabs<Tab>
          value={tab}
          onChange={(v) => {
            setParams(v === 'all' ? {} : { tab: v })
            setSelected(new Set())
          }}
          items={[
            { value: 'all', label: 'Tất cả', count: base.length },
            { value: 'in', label: 'Còn hàng', count: base.filter(TAB_TEST.in).length },
            { value: 'low', label: 'Sắp hết', count: base.filter(TAB_TEST.low).length },
            { value: 'out', label: 'Hết hàng', count: base.filter(TAB_TEST.out).length },
          ]}
        />

        <div className="flex items-center gap-3 px-6 py-4">
          <div className="relative w-[320px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tên sản phẩm" aria-label="Tìm theo tên" className={cx(adminInput, 'w-full pl-10')} />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value as CategorySlug | '')} aria-label="Danh mục" className={cx(adminInput, 'w-[180px] cursor-pointer')}>
            <option value="">Tất cả danh mục</option>
            {CATEGORY_ORDER.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
          {(query || category) && (
            <button type="button" onClick={() => { setQuery(''); setCategory('') }} className="text-[13px] font-medium text-muted hover:text-midnight">
              Đặt lại
            </button>
          )}
          <span className="num ml-auto text-[13px] text-muted">{rows.length} sản phẩm</span>
        </div>

        <table className="w-full text-left text-[14px]">
          <thead>
            <tr className="border-y border-hairline bg-canvas/60 text-[13px] text-muted">
              <th className="w-12 py-3 pl-6">
                <Checkbox
                  label="Chọn tất cả"
                  checked={allChecked}
                  indeterminate={!allChecked && someChecked}
                  onChange={(on) => setSelected(on ? new Set(rows.map((r) => r.id)) : new Set())}
                />
              </th>
              <th className="py-3 pr-3 font-medium">Sản phẩm</th>
              <th className="px-3 py-3 font-medium">Danh mục</th>
              <th className="px-3 py-3 font-medium">Tình trạng</th>
              <th className="px-3 py-3 text-right font-medium">Pin</th>
              <th className="px-3 py-3 text-right font-medium">Giá</th>
              <th className="px-3 py-3 text-right font-medium">Kho</th>
              <th className="py-3 pl-6 pr-6 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>
                  <td colSpan={8} className="px-6 py-3">
                    <div className="skeleton h-12 rounded-lg" />
                  </td>
                </tr>
              ))}
            {rows.map((p) => {
              const checked = selected.has(p.id)
              return (
                <tr
                  key={p.id}
                  onClick={() => toggle(p.id, !checked)}
                  className={cx('cursor-pointer border-b border-hairline transition-colors last:border-b-0', checked ? 'bg-canvas' : 'hover:bg-canvas/50')}
                >
                  <td className="py-3 pl-6">
                    <Checkbox label={`Chọn ${p.name}`} checked={checked} onChange={(on) => toggle(p.id, on)} />
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      <ProductImage image={p.image} alt="" className="size-12 shrink-0 rounded-lg bg-white [&_span]:hidden [&_svg]:size-5" imgClassName="rounded-md" />
                      <div className="min-w-0">
                        <p className="max-w-[260px] truncate font-medium">{p.name}</p>
                        <p className="text-[12px] text-faint">
                          Mã <span className="mono">{p.id}</span>
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-muted">{CATEGORY_LABEL[p.category]}</td>
                  <td className="px-3 py-3">
                    <GradeBadge grade={p.grade} size="sm" />
                  </td>
                  <td className="num px-3 py-3 text-right whitespace-nowrap">{p.battery === null ? <span className="text-faint">—</span> : `${p.battery}%`}</td>
                  <td className="num px-3 py-3 text-right font-medium whitespace-nowrap">{formatVnd(p.price)}</td>
                  <td className="px-3 py-3 text-right">
                    <span className={cx('num font-medium', p.stock === 0 ? 'text-raspberry-ink' : p.stock <= LOW_STOCK && 'text-coral-ink')}>
                      {p.stock === 0 ? 'Hết' : p.stock}
                    </span>
                  </td>
                  <td className="py-3 pl-6 pr-6" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-4 text-[13px] font-medium">
                      <Link to={`/admin/products/${p.id}`} className="text-cerulean-ink hover:underline">
                        Sửa
                      </Link>
                      <button type="button" onClick={() => setToDelete([p])} className="text-muted hover:text-raspberry-ink">
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!isLoading && rows.length === 0 && <p className="py-16 text-center text-[14px] text-muted">Không có sản phẩm</p>}
      </AdminCard>

      <BulkBar count={selected.size} noun="sản phẩm" onClear={() => setSelected(new Set())}>
        <BulkButton tone="danger" onClick={() => setToDelete(products.filter((p) => selected.has(p.id)))}>
          Xóa
        </BulkButton>
      </BulkBar>

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={toDelete && toDelete.length > 1 ? `Xóa ${toDelete.length} sản phẩm?` : 'Xóa sản phẩm?'}
        description={
          toDelete && toDelete.length === 1 ? (
            <>
              <span className="font-semibold text-midnight">{toDelete[0].name}</span> sẽ bị gỡ khỏi cửa hàng. Đơn đã đặt vẫn giữ nguyên.
            </>
          ) : (
            'Đơn đã đặt vẫn giữ nguyên.'
          )
        }
        confirmLabel="Xóa"
        pending={del.isPending || bulkPending}
        onConfirm={confirmDelete}
      />
    </>
  )
}
