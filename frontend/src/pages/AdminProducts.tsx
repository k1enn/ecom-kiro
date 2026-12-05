import { Link } from 'react-router-dom'
import { useProducts } from '../api'
import GradeBadge from '../components/GradeBadge'
import { batteryText, CATEGORIES } from '../labels'
import { formatMoney } from '../money'

export default function AdminProducts() {
  const { data: products, error } = useProducts()

  if (error) return <main><p>Could not load products.</p></main>
  if (!products) return <main><p>Loading…</p></main>

  return (
    <main>
      <h1>Products</h1>
      <p><Link to="/admin/products/new">Add product</Link> · <Link to="/admin/orders">Orders</Link></p>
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
                <td><Link to={`/admin/products/${p.id}/edit`} aria-label={`Edit ${p.name}`}>Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
