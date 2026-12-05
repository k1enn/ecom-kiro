import { useQuery } from '@tanstack/react-query'
import { getProducts } from '../api'
import { formatMoney } from '../money'

export default function Home() {
  const { data: products, error } = useQuery({ queryKey: ['products'], queryFn: getProducts })

  if (error) return <p>Could not load products.</p>
  if (!products) return <p>Loading…</p>

  return (
    <main>
      <h1>Take Ownership</h1>
      <ul className="grid">
        {products.map((p) => (
          <li key={p.id} className="card">
            {p.image && <img src={`/${p.image}`} alt={p.name} />}
            <h2>{p.name}</h2>
            <p className="price">{formatMoney(p.price)}</p>
            <p>
              Grade {p.grade}
              {p.battery !== null && <> · Battery {p.battery}%</>}
            </p>
            {p.stock === 0 && <p className="sold-out">Sold out</p>}
          </li>
        ))}
      </ul>
    </main>
  )
}
