import { Link } from 'react-router-dom'
import { useCart, useCartSummary } from '../components/CartProvider'
import QuantitySelect from '../components/QuantitySelect'
import { formatMoney } from '../money'

export default function Cart() {
  const { setQuantity } = useCart()
  const { lines, subtotal, shipping, total, overStock, loaded } = useCartSummary()

  if (!loaded) return <main><p>Loading…</p></main>
  if (lines.length === 0)
    return (
      <main>
        <h1>Cart</h1>
        <p className="panel">Your cart is empty. <Link to="/">Go to the store</Link></p>
      </main>
    )

  return (
    <main>
      <h1>Cart</h1>
      <div className="panel">
        <table>
          <thead>
            <tr><th>Product</th><th>Unit price</th><th>Quantity</th><th>Line total</th><th></th></tr>
          </thead>
          <tbody>
            {lines.map(({ product: p, quantity }) => (
              <tr key={p.id}>
                <td>
                  <Link to={`/products/${p.id}`}>{p.name}</Link>
                  {quantity > p.stock && (
                    <p className="problem">{p.stock === 0 ? 'Sold out.' : `Only ${p.stock} in stock.`}</p>
                  )}
                </td>
                <td className="price">{formatMoney(p.price)}</td>
                <td>
                  <QuantitySelect
                    label={`Quantity of ${p.name}`}
                    max={Math.max(p.stock, quantity)}
                    value={quantity}
                    onChange={(q) => setQuantity(p.id, q)}
                  />
                </td>
                <td className="price">{formatMoney(p.price * quantity)}</td>
                <td><button onClick={() => setQuantity(p.id, 0)}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="totals">
          <dt>Subtotal</dt><dd className="price">{formatMoney(subtotal)}</dd>
          <dt>Shipping</dt><dd className="price">{formatMoney(shipping)}</dd>
          <dt>Total</dt><dd className="price">{formatMoney(total)}</dd>
        </dl>
        {overStock ? (
          <p className="problem">Lower the quantities above stock before checkout.</p>
        ) : (
          <Link to="/checkout" className="button">Checkout</Link>
        )}
      </div>
    </main>
  )
}
