import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ApiError, deleteProduct, useProducts, type Product } from '../api'
import AdminOverview from '../components/AdminOverview'
import GradeBadge from '../components/GradeBadge'
import { batteryText, CATEGORIES } from '../labels'
import { formatMoney } from '../money'

export default function AdminProducts() {
  const { data: products, error } = useProducts()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState('')

  async function remove(p: Product) {
    if (!window.confirm(`Delete "${p.name}"? This can't be undone.`)) return
    try {
      await deleteProduct(p.id)
      setMessage(`Deleted ${p.name}.`)
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      await queryClient.invalidateQueries({ queryKey: ['overview'] })
    } catch (e) {
      setMessage(e instanceof ApiError ? e.message : 'Could not delete the product.')
    }
  }

  if (error) return <main><p>Could not load products.</p></main>
  if (!products) return <main><p>Loading…</p></main>

  return (
    <main>
      <h1>Products</h1>
      <p><Link to="/admin/products/new">Add product</Link> · <Link to="/admin/orders">Orders</Link></p>
      <AdminOverview />
      <p role="status">{message}</p>
      <div className="panel">
        <table>
          <thead>
            <tr><th>Name</th><th>Category</th><th>Grade</th><th>Battery</th><th>Price</th><th>Stock</th><th></th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{CATEGORIES[p.category]}</td>
                <td><GradeBadge grade={p.grade} /></td>
                <td>{batteryText(p.battery)}</td>
                <td className="price">{formatMoney(p.price)}</td>
                <td>{p.stock}</td>
                <td>
                  <Link to={`/admin/products/${p.id}/edit`} aria-label={`Edit ${p.name}`}>Edit</Link>{' '}
                  <button type="button" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
