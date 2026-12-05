import type { CategorySlug, GradeCode, OrderStatus } from '../api/types'

export const CATEGORY_ORDER: CategorySlug[] = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien']

export const CATEGORY_LABEL: Record<CategorySlug, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Điện thoại',
  'may-tinh-bang': 'Máy tính bảng',
  'phu-kien': 'Phụ kiện',
}

export const GRADE_ORDER: GradeCode[] = ['A', 'B', 'C', 'Parts']

export const GRADE_LABEL: Record<GradeCode, string> = {
  A: 'Như mới',
  B: 'Trầy nhẹ',
  C: 'Trầy rõ',
  Parts: 'Lấy linh kiện',
}

export const GRADE_MEANING: Record<GradeCode, string> = {
  A: 'Gần như không có vết xước.',
  B: 'Vài vết xước nhỏ, nhìn gần mới thấy.',
  C: 'Trầy, cấn rõ trên vỏ.',
  Parts: 'Có bộ phận hỏng, bán lấy linh kiện.',
}

/** Each grade has its own colour: text ink and a dot. */
export const GRADE_TEXT: Record<GradeCode, string> = {
  A: 'text-sea-ink',
  B: 'text-marigold-ink',
  C: 'text-coral-ink',
  Parts: 'text-cerulean-ink',
}
export const GRADE_DOT: Record<GradeCode, string> = {
  A: 'bg-sea',
  B: 'bg-marigold',
  C: 'bg-coral',
  Parts: 'bg-cerulean',
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  New: 'Mới',
  Shipping: 'Đang giao',
  Completed: 'Hoàn tất',
  Cancelled: 'Đã hủy',
}

export const STATUS_ORDER: OrderStatus[] = ['New', 'Shipping', 'Completed', 'Cancelled']

export const STATUS_BADGE: Record<OrderStatus, string> = {
  New: 'bg-cerulean-soft text-cerulean-ink',
  Shipping: 'bg-marigold-soft text-marigold-ink',
  Completed: 'bg-sea-soft text-sea-ink',
  Cancelled: 'bg-raspberry-soft text-raspberry-ink',
}

export function batteryTone(level: number): { bar: string; text: string } {
  if (level >= 80) return { bar: 'bg-sea', text: 'text-sea-ink' }
  if (level >= 60) return { bar: 'bg-marigold', text: 'text-marigold-ink' }
  return { bar: 'bg-coral', text: 'text-coral-ink' }
}

export const LOW_STOCK = 3

export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}
