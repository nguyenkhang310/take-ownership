import { normalizeCart, addCartItem, setCartQuantity, cartCount } from './state'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export interface CartItem {
  product_id: string
  quantity: number
}

interface LastAdded {
  product_id: string
  quantity: number
  at: number
}

interface CartValue {
  items: CartItem[]
  count: number
  lastAdded: LastAdded | null
  quantityOf(product_id: string): number
  add(product_id: string, quantity: number): void
  setQuantity(product_id: string, quantity: number): void
  remove(product_id: string): void
  clear(): void
  dismissLastAdded(): void
}

const STORAGE_KEY = 'take-ownership.cart.v1'
const CartContext = createContext<CartValue | null>(null)

function readStored(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return normalizeCart(parsed)
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readStored)
  const [lastAdded, setLastAdded] = useState<LastAdded | null>(null)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch { /* Cart still works without browser storage. */ }
  }, [items])

  const add = useCallback((product_id: string, quantity: number) => {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return
    setItems((prev) => addCartItem(prev, product_id, quantity))
    setLastAdded({ product_id, quantity, at: Date.now() })
  }, [])

  const setQuantity = useCallback((product_id: string, quantity: number) => {
    setItems((prev) => setCartQuantity(prev, product_id, quantity))
  }, [])

  const remove = useCallback((product_id: string) => {
    setItems((prev) => prev.filter((i) => i.product_id !== product_id))
  }, [])

  const clear = useCallback(() => setItems([]), [])
  const dismissLastAdded = useCallback(() => setLastAdded(null), [])
  const value = useMemo<CartValue>(
    () => ({
      items,
      count: cartCount(items),
      lastAdded,
      quantityOf: (id) => items.find((i) => i.product_id === id)?.quantity ?? 0,
      add,
      setQuantity,
      remove,
      clear,
      dismissLastAdded,
    }),
    [items, lastAdded, add, setQuantity, remove, clear, dismissLastAdded],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
