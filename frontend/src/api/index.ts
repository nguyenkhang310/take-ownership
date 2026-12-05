import { ApiError } from './types'
import type { AdminOverview, CartItem, Meta, Order, OrderRequest, OrderStatus, Product, ProductInput, Quote } from './types'

type ValidationDetail = { loc: (string | number)[]; msg: string }

/** HTTP boundary: paths and snake_case payloads follow API_CONTRACT.md. */
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, {
      ...init,
      headers: { ...(init?.body ? { 'Content-Type': 'application/json' } : {}), ...init?.headers },
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError('Không kết nối được máy chủ. Vui lòng thử lại.')
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as { detail?: string | ValidationDetail[] }
    const fields: Record<string, string> = {}
    if (Array.isArray(body.detail)) {
      for (const error of body.detail) {
        fields[String(error.loc.at(-1))] = error.msg.replace(/^Value error, /, '')
      }
    }
    throw new ApiError(
      typeof body.detail === 'string' ? body.detail : Object.values(fields)[0] ?? 'Không thực hiện được yêu cầu. Vui lòng thử lại.',
      response.status, fields,
    )
  }
  return response.status === 204 ? undefined as T : response.json() as Promise<T>
}
const send = <T>(path: string, body: unknown, method = 'POST') =>
  request<T>(path, { method, body: JSON.stringify(body) })
const meta = () => request<Meta>('/api/meta')
const newestFirst = (orders: Order[]) => [...orders].sort((a, b) =>
  b.created_at.localeCompare(a.created_at) || b.code.localeCompare(a.code))

export const api = {
  getMeta: meta,
  getCategories: async () => (await meta()).categories,
  getGrades: async () => (await meta()).grades,
  listProducts: () => request<Product[]>('/api/products'),
  getProduct: (id: string) => request<Product>('/api/products/' + encodeURIComponent(id)),
  createProduct: (input: ProductInput) => send<Product>('/api/products', input),
  updateProduct: (id: string, input: ProductInput) => send<Product>('/api/products/' + encodeURIComponent(id), input, 'PUT'),
  deleteProduct: (id: string) => request<void>('/api/products/' + encodeURIComponent(id), { method: 'DELETE' }),
  listImages: () => request<string[]>('/api/images'),
  quote: (items: CartItem[], signal?: AbortSignal) =>
    request<Quote>('/api/cart/quote', { method: 'POST', body: JSON.stringify({ items }), signal }),
  placeOrder: (order: OrderRequest) => send<Order>('/api/orders', order),
  listOrders: async () => newestFirst(await request<Order[]>('/api/orders')),
  getOrder: (code: string) => request<Order>('/api/orders/' + encodeURIComponent(code)),
  findOrdersByPhone: async (phone: string) => newestFirst(await request<Order[]>('/api/orders?phone=' + encodeURIComponent(phone))),
  updateOrderStatus: (code: string, status: OrderStatus) => send<Order>('/api/orders/' + encodeURIComponent(code), { status }, 'PATCH'),
  getOverview: () => request<AdminOverview>('/api/admin/overview'),
}
// The backend already supplies usable image URLs.
export const imageUrl = (image: string | null) => image
export * from './types'
