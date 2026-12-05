import { Search, X } from './icons'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useProducts } from '../api/hooks'
import { GRADE_LABEL } from '../lib/catalog'
import { formatVnd } from '../lib/pricing'
import { ProductImage, cx } from './ui'

export function HeaderSearch() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const urlQuery = location.pathname === '/' ? (params.get('q') ?? '') : ''
  const [value, setValue] = useState(urlQuery)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const wrapRef = useRef<HTMLDivElement>(null)
  const { data: products = [] } = useProducts()

  useEffect(() => setValue(urlQuery), [urlQuery])

  const matches = useMemo(() => {
    const q = value.trim().toLocaleLowerCase('vi')
    if (!q) return []
    return products.filter((p) => p.name.toLocaleLowerCase('vi').includes(q)).slice(0, 5)
  }, [value, products])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const submit = (q: string) => {
    setOpen(false)
    const next = new URLSearchParams(location.pathname === '/' ? params : undefined)
    if (q.trim()) next.set('q', q.trim())
    else next.delete('q')
    navigate({ pathname: '/', search: next.toString() })
  }

  const showPanel = open && value.trim().length > 0

  return (
    <div ref={wrapRef} className="relative w-full min-w-[160px] max-w-[240px]">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (active >= 0 && matches[active]) {
            setOpen(false)
            navigate(`/products/${matches[active].id}`)
          } else submit(value)
        }}
      >
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" strokeWidth={2} />
        <input
          type="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((i) => Math.min(matches.length - 1, i + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((i) => Math.max(-1, i - 1))
            } else if (e.key === 'Escape') setOpen(false)
          }}
          placeholder="Tìm sản phẩm"
          aria-label="Tìm sản phẩm theo tên"
          aria-expanded={showPanel}
          aria-controls="search-suggestions"
          className="h-10 w-full rounded-full bg-canvas pl-10 pr-9 text-[13px] text-midnight outline-none transition placeholder:text-faint hover:bg-rail/70 focus:bg-white focus:ring-2 focus:ring-cerulean [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue('')
              if (urlQuery) submit('')
            }}
            className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:bg-rail hover:text-midnight"
            aria-label="Xóa từ khóa"
          >
            <X className="size-4" />
          </button>
        )}
      </form>

      {showPanel && (
        <div
          id="search-suggestions"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-[380px] animate-pop-in overflow-hidden rounded-2xl bg-white p-2 shadow-pop"
        >
          {matches.length === 0 ? (
            <p className="px-3 py-4 text-[14px] text-muted">
              Không có sản phẩm nào khớp với “<span className="font-medium text-midnight">{value.trim()}</span>”.
            </p>
          ) : (
            <>
              <ul role="listbox">
                {matches.map((p, i) => (
                  <li key={p.id} role="option" aria-selected={i === active}>
                    <Link
                      to={`/products/${p.id}`}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => setActive(i)}
                      className={cx('flex items-center gap-3 rounded-xl p-2 transition', i === active && 'bg-canvas')}
                    >
                      <ProductImage image={p.image} alt="" className="size-12 shrink-0 rounded-lg bg-white" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium">{p.name}</span>
                        <span className="text-[12px] text-muted">
                          Grade {p.grade} · {GRADE_LABEL[p.grade]}
                          {p.stock === 0 && <span className="text-raspberry-ink"> · Hết hàng</span>}
                        </span>
                      </span>
                      <span className="num text-[13px] font-semibold">{formatVnd(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => submit(value)}
                className="mt-1 w-full rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-cerulean-ink transition hover:bg-canvas"
              >
                Xem tất cả kết quả cho “{value.trim()}”
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
