import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './index'
import type { OrderRequest, OrderStatus, ProductInput } from './types'

export const keys = {
  categories: ['categories'] as const,
  grades: ['grades'] as const,
  products: ['products'] as const,
  product: (id: string) => ['products', id] as const,
  images: ['images'] as const,
  orders: ['orders'] as const,
  order: (code: string) => ['orders', code] as const,
  ordersByPhone: (phone: string) => ['orders', 'phone', phone] as const,
  overview: ['overview'] as const,
}

export const useCategories = () =>
  useQuery({ queryKey: keys.categories, queryFn: api.getCategories, staleTime: Infinity })
export const useGrades = () => useQuery({ queryKey: keys.grades, queryFn: api.getGrades, staleTime: Infinity })
export const useProducts = () => useQuery({ queryKey: keys.products, queryFn: api.listProducts })
export const useProduct = (id: string) =>
  useQuery({ queryKey: keys.product(id), queryFn: () => api.getProduct(id), retry: false, enabled: !!id })
export const useImages = () => useQuery({ queryKey: keys.images, queryFn: api.listImages, staleTime: Infinity })
export const useOrders = () => useQuery({ queryKey: keys.orders, queryFn: api.listOrders })
export const useOrder = (code: string) =>
  useQuery({ queryKey: keys.order(code), queryFn: () => api.getOrder(code), retry: false })
export const useOrdersByPhone = (phone: string | null) =>
  useQuery({
    queryKey: keys.ordersByPhone(phone ?? ''),
    queryFn: () => api.findOrdersByPhone(phone ?? ''),
    enabled: !!phone,
  })
export const useOverview = () => useQuery({ queryKey: keys.overview, queryFn: api.getOverview })

function useInvalidateAll() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: keys.products }),
      qc.invalidateQueries({ queryKey: keys.orders }),
      qc.invalidateQueries({ queryKey: keys.overview }),
      qc.invalidateQueries({ queryKey: ['cart-quote'] }),
    ])
}

export function useSaveProduct() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: ProductInput }) =>
      id ? api.updateProduct(id, input) : api.createProduct(input),
    onSuccess: invalidate,
  })
}

export function useDeleteProduct() {
  const invalidate = useInvalidateAll()
  return useMutation({ mutationFn: api.deleteProduct, onSuccess: invalidate })
}

export function usePlaceOrder() {
  const invalidate = useInvalidateAll()
  return useMutation({ mutationFn: (req: OrderRequest) => api.placeOrder(req), onSuccess: invalidate })
}

export function useUpdateOrderStatus() {
  const invalidate = useInvalidateAll()
  return useMutation({
    mutationFn: ({ code, status }: { code: string; status: OrderStatus }) => api.updateOrderStatus(code, status),
    onSuccess: invalidate,
  })
}

