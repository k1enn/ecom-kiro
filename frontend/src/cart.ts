import type { Product } from './api'

export type Cart = Record<string, number>

export const shippingFee = (subtotal: number) => (subtotal >= 500000 ? 0 : 30000)

// Prices and stock always come from the product list; lines for products that no longer exist are dropped.
export function summarize(cart: Cart, products: Product[]) {
  const lines = products.filter((p) => cart[p.id] > 0).map((product) => ({ product, quantity: cart[product.id] }))
  const units = lines.reduce((n, l) => n + l.quantity, 0)
  const subtotal = lines.reduce((n, l) => n + l.quantity * l.product.price, 0)
  const shipping = shippingFee(subtotal)
  const overStock = lines.some((l) => l.quantity > l.product.stock)
  return { lines, units, subtotal, shipping, total: subtotal + shipping, overStock }
}
