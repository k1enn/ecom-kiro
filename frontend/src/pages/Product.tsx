import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useProducts } from '../api'
import { useCart } from '../components/CartProvider'
import GradeBadge from '../components/GradeBadge'
import Photo from '../components/Photo'
import QuantitySelect from '../components/QuantitySelect'
import { batteryText, GRADES } from '../labels'
import { formatMoney } from '../money'

export default function Product() {
  const { id } = useParams()
  const { data: products, error } = useProducts()
  const { cart, setQuantity } = useCart()
  const [quantity, setPicked] = useState(1)
  const [added, setAdded] = useState(false)

  if (error) return <main><p>Could not load the product.</p></main>
  if (!products) return <main><p>Loading…</p></main>
  const p = products.find((x) => x.id === id)
  if (!p) return <main><p>Product not found.</p></main>

  return (
    <main className="product panel">
      <Photo product={p} />
      <div>
        <h1>{p.name}</h1>
        <p className="price">{formatMoney(p.price)}</p>
        <p><GradeBadge grade={p.grade} /> {GRADES[p.grade].meaning}</p>
        <p>
          Battery {batteryText(p.battery)}
          {p.battery !== null && <meter min={0} max={100} value={p.battery} aria-label="Battery" />}
        </p>
        <p>{p.description}</p>
        <p>Stock: {p.stock}</p>
        {p.stock === 0 ? (
          <p className="sold-out">Sold out</p>
        ) : (
          <p>
            <label>
              Quantity <QuantitySelect label="Quantity" max={p.stock} value={quantity} onChange={setPicked} />
            </label>{' '}
            <button
              onClick={() => {
                setQuantity(p.id, (cart[p.id] ?? 0) + quantity)
                setAdded(true)
              }}
            >
              Add to cart
            </button>
          </p>
        )}
        <p role="status">{added && 'Added to cart.'}</p>
      </div>
    </main>
  )
}
