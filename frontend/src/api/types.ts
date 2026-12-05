export type CategorySlug = 'laptop' | 'dien-thoai' | 'may-tinh-bang' | 'phu-kien'
export type GradeCode = 'A' | 'B' | 'C' | 'Parts'
export type OrderStatus = 'New' | 'Shipping' | 'Completed' | 'Cancelled'
export interface Category { slug: CategorySlug; name: string }
export interface Grade { code: GradeCode; name: string }
export interface Product {
  id: string
  name: string
  category: CategorySlug
  grade: GradeCode
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
}
export type ProductInput = Omit<Product, 'id'>
export interface CartItem { product_id: string; quantity: number }
export interface QuoteLine {
  product_id: string
  name: string
  image: string | null
  unit_price: number
  quantity: number
  line_total: number
  stock: number
}
export interface Quote {
  lines: QuoteLine[]
  missing: string[]
  subtotal: number
  shipping_fee: number
  total: number
}
export interface Customer { name: string; phone: string; email: string; address: string }
export interface OrderLine {
  product_id: string
  name: string
  quantity: number
  unit_price: number
  line_total: number
}
export interface Order {
  code: string
  customer: Customer
  lines: OrderLine[]
  subtotal: number
  shipping_fee: number
  total: number
  status: OrderStatus
  created_at: string
}
export interface OrderRequest { customer: Customer; items: CartItem[] }
export interface AdminOverview { revenue: number; order_count: number; low_stock: Product[] }
export interface Meta {
  categories: Category[]
  grades: Grade[]
  statuses: OrderStatus[]
  shipping: { fee: number; free_from: number }
}
export class ApiError extends Error {
  status: number
  fields: Record<string, string>
  constructor(message: string, status = 0, fields: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}
