import type { Product } from '../api'

export default function Photo({ product }: { product: Product }) {
  return product.image ? (
    <img className="photo" src={`/${product.image}`} alt={product.name} />
  ) : (
    <div className="photo placeholder">No photo</div>
  )
}
