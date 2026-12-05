import type { CategorySlug, GradeCode, Product } from '../api/types'

export type SortKey = 'moi-nhat' | 'gia-tang' | 'gia-giam' | 'pin'

export const SORT_LABEL: Record<SortKey, string> = {
  'moi-nhat': 'Mặc định',
  'gia-tang': 'Giá tăng',
  'gia-giam': 'Giá giảm',
  pin: 'Pin cao',
}

export interface ProductFilter {
  query?: string
  category?: CategorySlug | null
  grade?: GradeCode | null
  sort?: SortKey
}

export const normalize = (s: string) => s.toLocaleLowerCase('vi').trim()

export function filterProducts(products: Product[], { query, category, grade, sort = 'moi-nhat' }: ProductFilter) {
  const q = query ? normalize(query) : ''
  const result = products.filter(
    (p) =>
      (!q || normalize(p.name).includes(q)) &&
      (!category || p.category === category) &&
      (!grade || p.grade === grade),
  )
  switch (sort) {
    case 'gia-tang':
      return result.sort((a, b) => a.price - b.price)
    case 'gia-giam':
      return result.sort((a, b) => b.price - a.price)
    case 'pin':
      return result.sort((a, b) => (b.battery ?? -1) - (a.battery ?? -1))
    default:
      return result
  }
}
