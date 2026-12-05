import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../api'
import GradeBadge from '../components/GradeBadge'
import Photo from '../components/Photo'
import { batteryText, CATEGORIES, GRADES } from '../labels'
import { formatMoney } from '../money'

export default function Home() {
  const { data: products, error } = useProducts()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')

  if (error) return <main><p>Could not load products.</p></main>
  if (!products) return <main><p>Loading…</p></main>

  const shown = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!category || p.category === category) &&
      (!grade || p.grade === grade),
  )

  return (
    <main>
      <h1>Store</h1>
      <div className="filters panel">
        <label>
          Search
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            {Object.entries(CATEGORIES).map(([slug, label]) => <option key={slug} value={slug}>{label}</option>)}
          </select>
        </label>
        <label>
          Grade
          <select value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option value="">All</option>
            {Object.entries(GRADES).map(([g, { label }]) => <option key={g} value={g}>{g} · {label}</option>)}
          </select>
        </label>
      </div>
      {shown.length === 0 && <p className="panel">No products match your search.</p>}
      <ul className="grid">
        {shown.map((p) => (
          <li key={p.id} className="panel">
            <Photo product={p} />
            <h2><Link to={`/products/${p.id}`}>{p.name}</Link></h2>
            <p className="price">{formatMoney(p.price)}</p>
            <p><GradeBadge grade={p.grade} /> Battery {batteryText(p.battery)}</p>
            {p.stock === 0 && <p className="sold-out">Sold out</p>}
          </li>
        ))}
      </ul>
    </main>
  )
}
