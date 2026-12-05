import { describe, expect, it } from 'vitest'
import seed from '../../seed/seed-products.json'
import type { Product } from '../src/api/types'
import { filterProducts } from '../src/lib/filter'

const products = seed.products as Product[]

describe('filterProducts', () => {
  it('searches by name ignoring case', () => {
    expect(filterProducts(products, { query: 'MACBOOK' }).map((p) => p.id)).toEqual(['d01'])
    expect(filterProducts(products, { query: 'sạc' }).map((p) => p.id)).toEqual(['d09'])
  })
  it('combines category and grade', () => {
    expect(filterProducts(products, { category: 'laptop', grade: 'B' }).map((p) => p.id)).toEqual(['d02'])
    expect(filterProducts(products, { category: 'phu-kien' })).toHaveLength(2)
  })
  it('sorts by battery with accessories last', () => {
    const ids = filterProducts(products, { sort: 'pin' }).map((p) => p.id)
    expect(ids[0]).toBe('d07')
    expect(ids.slice(-2).sort()).toEqual(['d09', 'd10'])
  })
})
