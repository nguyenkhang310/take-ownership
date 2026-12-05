import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { Link } from 'react-router-dom'
import type { CategorySlug, Product } from '../api'
import { CATEGORY_LABEL } from '../lib/catalog'
import { formatVnd } from '../lib/pricing'
import { ChevronRight, Pause, Play } from './icons'
import { GradeBadge, cx } from './ui'
import { imageUrl } from '../api'

const DURATION_MS = 7000

type Layout = 'split' | 'split-reverse' | 'photo'
/**
 * Each slide features one real product, laid out like a campaign banner.
 * MacBook and iPad photos have pure white backgrounds, so they sit on white;
 * the iPhone photo is a real-life shot, shown full-bleed on the dark slide.
 */
const PLAN: { id: string; layout: Layout; dark: boolean }[] = [
  { id: 'd01', layout: 'split', dark: false },
  { id: 'd04', layout: 'photo', dark: true },
  { id: 'd07', layout: 'split-reverse', dark: false },
]

/** Writes scroll progress through the hero (0 → 1) into a CSS variable, no re-renders. */
function useHeroScroll(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const update = () => {
      frame = 0
      const h = el.offsetHeight || 1
      const top = el.getBoundingClientRect().top
      const p = Math.min(Math.max(-top / h, 0), 1)
      el.style.setProperty('--p', p.toFixed(4))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ref])
}

export function BannerCarousel({ products }: { products: Product[] }) {
  const slides = PLAN.map((s) => ({ ...s, product: products.find((p) => p.id === s.id) })).filter(
    (s): s is typeof s & { product: Product } => !!s.product,
  )
  const count = slides.length
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const heroRef = useRef<HTMLElement>(null)
  const swipe = useRef<{ x: number; moved: boolean } | null>(null)
  const paused = hovered || userPaused || reducedMotion
  useHeroScroll(heroRef)

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(document.activeElement as HTMLElement | null)?.closest('[data-hero]')) return
      if (e.key === 'ArrowRight') go(index + 1)
      if (e.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index])

  if (count === 0) return null
  const dark = slides[index].dark

  const onDown = (e: ReactPointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    swipe.current = { x: e.clientX, moved: false }
  }
  const onUp = (e: ReactPointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 60) go(index + (dx < 0 ? 1 : -1))
  }

  return (
    <section
      ref={heroRef}
      data-hero
      aria-roledescription="carousel"
      aria-label="Sản phẩm nổi bật"
      className="hero relative h-[clamp(500px,calc(100vh-100px),760px)]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="hero-frame absolute inset-0 overflow-hidden bg-white">
        <div
          className="flex h-full touch-pan-y transition-transform duration-[1100ms] ease-[cubic-bezier(0.77,0,0.175,1)]"
          style={{ transform: `translateX(-${index * 100}%)` }}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={() => (swipe.current = null)}
        >
          {slides.map((s, i) => (
            <Slide key={s.id} product={s.product} layout={s.layout} dark={s.dark} active={i === index} position={`${i + 1} / ${count}`} />
          ))}
        </div>
      </div>

      {count > 1 && (
        <div className="hero-controls absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2.5">
          <div
            className={cx(
              'flex items-center gap-2 rounded-full px-4 py-3 backdrop-blur-xl transition-colors duration-700',
              dark ? 'bg-white/12' : 'bg-midnight/[0.06]',
            )}
          >
            {slides.map((s, i) => {
              const active = i === index
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Xem ${s.product.name}`}
                  aria-current={active}
                  className={cx(
                    'relative h-2 overflow-hidden rounded-full transition-[width,background-color] duration-500 ease-[var(--ease-out)]',
                    active ? 'w-12' : 'w-2',
                    dark ? (active ? 'bg-white/25' : 'bg-white/45 hover:bg-white/70') : active ? 'bg-midnight/15' : 'bg-midnight/30 hover:bg-midnight/50',
                  )}
                >
                  {active && (
                    <span
                      key={`${index}-${userPaused}`}
                      className={cx('absolute inset-y-0 left-0 rounded-full', dark ? 'bg-white' : 'bg-midnight')}
                      style={
                        reducedMotion
                          ? { width: '100%' }
                          : ({ animation: `banner-progress ${DURATION_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' } as CSSProperties)
                      }
                      onAnimationEnd={() => go(index + 1)}
                    />
                  )}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? 'Tiếp tục chạy banner' : 'Tạm dừng banner'}
            className={cx(
              'grid size-10 place-items-center rounded-full backdrop-blur-xl transition-colors duration-700',
              dark ? 'bg-white/12 text-white hover:bg-white/25' : 'bg-midnight/[0.06] text-midnight hover:bg-midnight/12',
            )}
          >
            {userPaused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {slides[index].product.name}
      </span>
    </section>
  )
}

function Slide({ product, layout, dark, active, position }: { product: Product; layout: Layout; dark: boolean; active: boolean; position: string }) {
  const enter = (step: number): CSSProperties => ({
    opacity: active ? 1 : 0,
    transform: active ? 'translateY(0)' : 'translateY(24px)',
    transition: 'opacity 900ms var(--ease-out), transform 900ms var(--ease-out)',
    transitionDelay: active ? `${380 + step * 80}ms` : '0ms',
  })
  const imageStyle: CSSProperties = {
    opacity: active ? 1 : 0,
    transform: active ? 'scale(1)' : 'scale(1.08)',
    transition: 'opacity 1200ms var(--ease-out), transform 2200ms var(--ease-out)',
    transitionDelay: active ? '150ms' : '0ms',
  }
  const category = product.category as CategorySlug
  const ink = dark ? 'text-white' : 'text-midnight'
  const sub = dark ? 'text-mist' : 'text-muted'
  const src = imageUrl(product.image)

  const copy = (align: 'center' | 'left') => (
    <div className={cx('hero-copy', align === 'center' ? 'text-center' : 'text-left')}>
      <p style={enter(0)} className={cx('text-[15px] font-semibold', dark ? 'text-sea' : 'text-sea-ink')}>
        {CATEGORY_LABEL[category]}
      </p>
      <h2 style={enter(1)} className={cx('mt-2 text-[60px] font-semibold leading-[1.02] tracking-[-0.035em]', ink)}>
        {product.name}
      </h2>
      <p style={enter(2)} className={cx('mt-4 text-[19px] leading-[1.45]', sub, align === 'center' ? 'mx-auto max-w-[560px]' : 'max-w-[460px]')}>
        {product.description}
      </p>
      <div style={enter(3)} className={cx('mt-5 flex items-center gap-3 text-[15px]', align === 'center' && 'justify-center', ink)}>
        <span className={dark ? '[&>span]:text-white' : ''}>
          <GradeBadge grade={product.grade} />
        </span>
        {product.battery !== null && (
          <>
            <span className="opacity-30">·</span>
            <span className="num">Pin {product.battery}%</span>
          </>
        )}
        <span className="opacity-30">·</span>
        <span className="num font-semibold">{formatVnd(product.price)}</span>
      </div>
      <div style={enter(4)} className={cx('mt-8 flex items-center gap-7', align === 'center' && 'justify-center')}>
        <Link
          to={`/products/${product.id}`}
          tabIndex={active ? 0 : -1}
          draggable={false}
          className={cx(
            'inline-flex h-12 items-center rounded-full px-7 text-[16px] font-semibold transition-[background-color,transform] duration-200 active:scale-[0.97]',
            dark ? 'bg-white text-midnight hover:bg-mist' : 'bg-midnight text-white hover:bg-midnight-deep',
          )}
        >
          {product.stock === 0 ? 'Xem chi tiết' : 'Mua ngay'}
        </Link>
        <Link
          to={`/?cat=${category}`}
          tabIndex={active ? 0 : -1}
          draggable={false}
          className={cx('group/link inline-flex items-center gap-0.5 text-[16px] font-medium', dark ? 'text-white' : 'text-cerulean-ink')}
        >
          Tất cả {CATEGORY_LABEL[category].toLowerCase()}
          <ChevronRight className="size-4 transition-transform duration-300 group-hover/link:translate-x-1" />
        </Link>
      </div>
    </div>
  )

  return (
    <div
      className={cx('relative h-full w-full shrink-0 select-none overflow-hidden', dark ? 'bg-midnight' : 'bg-white')}
      role="group"
      aria-roledescription="slide"
      aria-label={position}
      aria-hidden={!active}
    >
      {(layout === 'split' || layout === 'split-reverse') && (
        <div className="container-shop grid h-full grid-cols-[1fr_1.1fr] items-center gap-12">
          <div className={layout === 'split-reverse' ? 'order-2' : undefined}>{copy('left')}</div>
          <div className="hero-media flex h-full items-center justify-center pb-24 pt-12">
            {src && <img src={src} alt={product.name} draggable={false} style={imageStyle} className="max-h-full max-w-full object-contain" />}
          </div>
        </div>
      )}

      {layout === 'photo' && (
        <>
          <div className="hero-media absolute inset-y-0 right-0 w-[56%] [mask-image:linear-gradient(to_right,transparent,black_38%)]">
            {src && <img src={src} alt={product.name} draggable={false} style={imageStyle} className="h-full w-full object-cover object-center" />}
          </div>
          <div className="container-shop relative flex h-full items-center pb-10">{copy('left')}</div>
        </>
      )}
    </div>
  )
}
