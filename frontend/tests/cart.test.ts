import { expect, test } from 'vitest'
import type { Product } from '../src/api'
import { shippingFee, summarize } from '../src/cart'

const product = (id: string, price: number, stock = 10): Product => ({
  id, name: id, category: 'phu-kien', grade: 'A', battery: null, price, stock, description: '', image: null,
})
const products = [product('a', 190000), product('b', 100000, 1)]

test('counts every unit and prices come from the product list', () => {
  const s = summarize({ a: 2, b: 1, gone: 5 }, products)
  expect(s.units).toBe(3)
  expect(s.subtotal).toBe(480000)
  expect(s.shipping).toBe(30000)
  expect(s.total).toBe(510000)
  expect(s.lines.map((l) => l.product.id)).toEqual(['a', 'b'])
})

test('shipping is free from 500000', () => {
  expect(shippingFee(499999)).toBe(30000)
  expect(shippingFee(500000)).toBe(0)
  expect(shippingFee(500001)).toBe(0)
  expect(summarize({ a: 3 }, products).total).toBe(570000)
})

test('quantity above stock is flagged', () => {
  expect(summarize({ b: 1 }, products).overStock).toBe(false)
  expect(summarize({ b: 2 }, products).overStock).toBe(true)
})
