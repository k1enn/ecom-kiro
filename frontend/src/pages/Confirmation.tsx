import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { getOrder } from '../api'
import { formatMoney } from '../money'

export default function Confirmation() {
  const code = useParams().code!
  const { data: order, error } = useQuery({ queryKey: ['order', code], queryFn: () => getOrder(code) })

  if (error) return <main><p>Could not find this order.</p></main>
  if (!order) return <main><p>Loading…</p></main>

  return (
    <main className="panel">
      <h1>Thank you for your order</h1>
      <p>Order code <strong className="price">{order.order_code}</strong></p>
      <p>Total <strong className="price">{formatMoney(order.total)}</strong></p>
      <p>We will call you to confirm delivery. You pay when the order arrives.</p>
      <Link to="/">Back to the store</Link>
    </main>
  )
}
