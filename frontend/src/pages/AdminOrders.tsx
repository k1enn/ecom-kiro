import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getOrders } from '../api'
import { formatMoney } from '../money'

export default function AdminOrders() {
  const { data: orders, error } = useQuery({ queryKey: ['orders'], queryFn: getOrders })

  if (error) return <main><p>Could not load orders.</p></main>
  if (!orders) return <main><p>Loading…</p></main>

  return (
    <main>
      <h1>Orders</h1>
      <p><Link to="/admin/products">Products</Link></p>
      <div className="panel">
        {orders.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Order code</th><th>Customer</th><th>Total</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.order_code}>
                  <td className="price">{o.order_code}</td>
                  <td>{o.customer_name}</td>
                  <td className="price">{formatMoney(o.total)}</td>
                  <td>{o.status}</td>
                  <td>{new Date(o.created_at).toLocaleString('en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  )
}
