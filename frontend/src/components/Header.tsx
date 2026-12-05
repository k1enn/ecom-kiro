import { Link } from 'react-router-dom'
import { useCartSummary } from './CartProvider'

export default function Header() {
  const { units } = useCartSummary()
  return (
    <header className="header">
      <Link to="/" className="brand">Take Ownership</Link>
      <nav>
        <Link to="/">Store</Link>
        <Link to="/admin/products">Admin</Link>
        <Link to="/cart">Cart ({units})</Link>
      </nav>
    </header>
  )
}
