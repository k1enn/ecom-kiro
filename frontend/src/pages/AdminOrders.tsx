import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ApiError, getOrders, ORDER_STATUSES, setOrderStatus, type Order, type OrderStatus } from '../api'
import AdminOverview from '../components/AdminOverview'
import { formatMoney } from '../money'

export default function AdminOrders() {
  const { data: orders, error } = useQuery({ queryKey: ['orders'], queryFn: getOrders })
  const queryClient = useQueryClient()
  const [message, setMessage] = useState('')

  async function changeStatus(o: Order, status: OrderStatus) {
    // Cancelled is final and returns stock, so it gets a confirmation.
    if (status === 'Cancelled' && !window.confirm(`Cancel order ${o.order_code}? Its items go back in stock and it can't be reopened.`)) return
    try {
      await setOrderStatus(o.order_code, status)
      setMessage(`Order ${o.order_code} is now ${status}.`)
      // Cancelling changes stock and revenue, so refresh everything that shows them.
      await Promise.all(['orders', 'products', 'overview'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })))
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : 'Could not change the status.')
    }
  }

  if (error) return <main><p>Could not load orders.</p></main>
  if (!orders) return <main><p>Loading…</p></main>

  return (
    <main>
      <h1>Orders</h1>
      <p><Link to="/admin/products">Products</Link></p>
      <AdminOverview />
      <p role="status">{message}</p>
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
                  <td>
                    <select
                      value={o.status}
                      disabled={o.status === 'Cancelled'}
                      aria-label={`Status of ${o.order_code}`}
                      onChange={(e) => changeStatus(o, e.target.value as OrderStatus)}
                    >
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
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
