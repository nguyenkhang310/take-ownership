import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, imageUrl, request } from '../src/api'

afterEach(() => vi.unstubAllGlobals())
describe('API contract', () => {
  it('uses a relative quote endpoint and displays server amounts unchanged', async () => {
    const quote = { lines: [], missing: [], subtotal: 190000, shipping_fee: 12345, total: 202345 }
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(quote)))
    vi.stubGlobal('fetch', fetcher)
    expect(await api.quote([{ product_id: 'd09', quantity: 1 }])).toEqual(quote)
    expect(fetcher.mock.calls[0][0]).toBe('/api/cart/quote')
    expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual({ items: [{ product_id: 'd09', quantity: 1 }] })
    expect(imageUrl('/images/a.jpg')).toBe('/images/a.jpg')
  })
  it('sends orders in snake_case and preserves server validation fields', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      detail: [{ loc: ['body', 'customer', 'phone'], msg: 'Value error, Số điện thoại không hợp lệ', type: 'value_error' }],
    }), { status: 422 }))
    vi.stubGlobal('fetch', fetcher)
    const customer = { name: 'An', phone: 'bad', email: 'a@b.com', address: 'HCM' }
    await expect(api.placeOrder({ customer, items: [{ product_id: 'd01', quantity: 1 }] })).rejects.toMatchObject({
      status: 422, fields: { phone: 'Số điện thoại không hợp lệ' },
    })
    expect(JSON.parse(fetcher.mock.calls[0][1].body)).toEqual({ customer, items: [{ product_id: 'd01', quantity: 1 }] })
  })
  it('surfaces stock conflicts and handles successful deletion without parsing JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ detail: 'Chỉ còn 0 sản phẩm' }), { status: 409 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 })))
    await expect(request('/api/orders')).rejects.toMatchObject({ status: 409, message: 'Chỉ còn 0 sản phẩm' })
    await expect(api.deleteProduct('d01')).resolves.toBeUndefined()
  })
})
