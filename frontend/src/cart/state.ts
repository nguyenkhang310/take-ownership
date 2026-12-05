import type { CartItem } from '../api/types'

export function normalizeCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return []
  const quantities = new Map<string, number>()
  for (const item of value) {
    if (!item || typeof item.product_id !== 'string' || !item.product_id.trim() ||
      !Number.isSafeInteger(item.quantity) || item.quantity <= 0) continue
    const quantity = (quantities.get(item.product_id) ?? 0) + item.quantity
    if (Number.isSafeInteger(quantity)) quantities.set(item.product_id, quantity)
  }
  return [...quantities].map(([product_id, quantity]) => ({ product_id, quantity }))
}
export function addCartItem(items: CartItem[], product_id: string, quantity: number): CartItem[] {
  return normalizeCart([...items, { product_id, quantity }])
}
export function setCartQuantity(items: CartItem[], product_id: string, quantity: number): CartItem[] {
  if (!Number.isSafeInteger(quantity) || quantity < 0) return items
  return normalizeCart(items.map((item) => item.product_id === product_id ? { ...item, quantity } : item))
}
export const cartCount = (items: CartItem[]) => items.reduce((sum, item) => sum + item.quantity, 0)
