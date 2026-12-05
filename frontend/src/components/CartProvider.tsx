import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useProducts } from '../api'
import { summarize, type Cart } from '../cart'

const KEY = 'cart'

type CartApi = { cart: Cart; setQuantity: (id: string, quantity: number) => void; clear: () => void }
const CartContext = createContext<CartApi | null>(null)

function load(): Cart {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState(load)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(cart)), [cart])

  const setQuantity = (id: string, quantity: number) =>
    setCart(({ [id]: _, ...rest }) => (quantity > 0 ? { ...rest, [id]: quantity } : rest))

  return <CartContext value={{ cart, setQuantity, clear: () => setCart({}) }}>{children}</CartContext>
}

export const useCart = () => useContext(CartContext)!

export function useCartSummary() {
  const { data } = useProducts()
  return { ...summarize(useCart().cart, data ?? []), loaded: !!data }
}
