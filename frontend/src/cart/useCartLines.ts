import { useQuery } from '@tanstack/react-query'
import { api, type Product } from '../api'
import { useProducts } from '../api/hooks'
import { useCart } from './CartContext'

export interface CartLine {
  product_id: string
  quantity: number
  product: Product | undefined
  unit_price?: number
  line_total?: number
  problem: 'missing' | 'sold_out' | 'over_stock' | null
}

export function useCartLines() {
  const cart = useCart()
  const products = useProducts()
  const quote = useQuery({
    queryKey: ['cart-quote', cart.items],
    queryFn: ({ signal }) => api.quote(cart.items, signal),
    staleTime: 0,
    retry: 1,
  })
  const lines: CartLine[] = cart.items.map((item) => {
    const priced = quote.data?.lines.find((line) => line.product_id === item.product_id)
    const product = products.data?.find((p) => p.id === item.product_id)
    const stock = priced?.stock ?? product?.stock
    const missing = quote.data?.missing.includes(item.product_id) || (products.isSuccess && !product)
    const problem = missing ? 'missing' : stock === 0 ? 'sold_out' : stock !== undefined && item.quantity > stock ? 'over_stock' : null
    return {
      ...item,
      product: product && stock !== undefined ? { ...product, stock } : product,
      unit_price: priced?.unit_price,
      line_total: priced?.line_total,
      problem,
    }
  })
  const isError = products.isError || quote.isError
  return {
    lines,
    totals: { subtotal: quote.data?.subtotal ?? 0, shipping: quote.data?.shipping_fee ?? 0, total: quote.data?.total ?? 0 },
    hasProblems: isError || lines.some((line) => line.problem !== null),
    isLoading: products.isLoading || quote.isFetching,
    isError,
    error: quote.error ?? products.error,
    refetch: () => { void products.refetch(); void quote.refetch() },
  }
}
