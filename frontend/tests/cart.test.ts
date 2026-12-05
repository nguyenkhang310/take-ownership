import { describe, expect, it } from 'vitest'
import { addCartItem, cartCount, normalizeCart, setCartQuantity } from '../src/cart/state'

describe('cart quantities', () => {
  it('counts every unit and merges additions of the same product', () => {
    const cart = addCartItem(addCartItem([], 'd07', 2), 'd07', 1)
    expect(cart).toEqual([{ product_id: 'd07', quantity: 3 }])
    expect(cartCount(addCartItem(cart, 'd09', 2))).toBe(5)
  })
  it('updates and removes items without mutating the previous cart', () => {
    const cart = [{ product_id: 'd07', quantity: 2 }]
    expect(setCartQuantity(cart, 'd07', 3)[0].quantity).toBe(3)
    expect(setCartQuantity(cart, 'd07', 0)).toEqual([])
    expect(cart[0].quantity).toBe(2)
  })
  it('ignores invalid persisted data and merges duplicate IDs', () => {
    expect(normalizeCart({})).toEqual([])
    expect(normalizeCart([null, { product_id: 'd01', quantity: -1 }, { product_id: 'd02', quantity: 1.5 },
      { product_id: 'd07', quantity: 2 }, { product_id: 'd07', quantity: 1 }])).toEqual([{ product_id: 'd07', quantity: 3 }])
    expect(setCartQuantity([{ product_id: 'd07', quantity: 1 }], 'd07', NaN)[0].quantity).toBe(1)
  })
})
