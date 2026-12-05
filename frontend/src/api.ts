import { useQuery } from '@tanstack/react-query'

export type Category = 'laptop' | 'dien-thoai' | 'may-tinh-bang' | 'phu-kien'
export type Grade = 'A' | 'B' | 'C' | 'Parts'

export type Product = {
  id: string
  name: string
  category: Category
  grade: Grade
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
}

export type ProductIn = Omit<Product, 'id'>

export const ORDER_STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type Order = {
  order_code: string
  customer_name: string
  phone: string
  email: string
  address: string
  items: { product_id: string; product_name: string; quantity: number; unit_price: number }[]
  subtotal: number
  shipping_fee: number
  total: number
  status: OrderStatus
  created_at: string
}

export type OrderIn = {
  customer: { name: string; phone: string; email: string; address: string }
  items: { product_id: string; quantity: number }[]
}

export class ApiError extends Error {
  status: number
  constructor(status: number, detail: unknown) {
    // 422 detail is a list of {loc, msg}; 404 and 409 detail is plain text.
    super(
      Array.isArray(detail)
        ? detail.map((d) => `${d.loc?.at(-1) ?? 'Field'}: ${d.msg}`).join('. ')
        : typeof detail === 'string'
          ? detail
          : `Request failed with ${status}`,
    )
    this.status = status
  }
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.detail)
  return data
}

export const getProducts = () => request<Product[]>('/api/products')
export const useProducts = () => useQuery({ queryKey: ['products'], queryFn: getProducts })
export const saveProduct = (product: ProductIn, id?: string) =>
  id ? request<Product>(`/api/products/${id}`, 'PUT', product) : request<Product>('/api/products', 'POST', product)
export const getImages = () => request<string[]>('/api/images')
export const createOrder = (order: OrderIn) => request<Order>('/api/orders', 'POST', order)
export const getOrders = () => request<Order[]>('/api/orders')
export const getOrder = (code: string) => request<Order>(`/api/orders/${encodeURIComponent(code)}`)
export const deleteProduct = (id: string) => request<null>(`/api/products/${encodeURIComponent(id)}`, 'DELETE')
export const setOrderStatus = (code: string, status: OrderStatus) =>
  request<Order>(`/api/orders/${encodeURIComponent(code)}/status`, 'PATCH', { status })
export const lookupOrders = (phone: string) =>
  request<Order[]>(`/api/orders/lookup?phone=${encodeURIComponent(phone)}`)

export type Overview = {
  revenue: number
  order_count: number
  low_stock: { id: string; name: string; stock: number }[]
}
export const getOverview = () => request<Overview>('/api/overview')
