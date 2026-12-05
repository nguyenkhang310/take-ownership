import { describe, expect, it } from 'vitest'
import { formatVnd } from '../src/lib/pricing'

describe('VND display', () => {
  it.each([[190000, '190.000 ₫'], [14900000, '14.900.000 ₫'], [0, '0 ₫']])('formats %s', (value, formatted) => {
    expect(formatVnd(Number(value))).toBe(formatted)
  })
})
