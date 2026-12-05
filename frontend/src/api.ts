export type Product = {
  id: string
  name: string
  category: string
  grade: 'A' | 'B' | 'C' | 'Parts'
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
}

export async function getProducts(): Promise<Product[]> {
  const res = await fetch('/api/products')
  if (!res.ok) throw new Error(`GET /api/products failed with ${res.status}`)
  return res.json()
}
