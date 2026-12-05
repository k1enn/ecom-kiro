import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, createOrder, type OrderIn } from '../api'
import { useCart, useCartSummary } from '../components/CartProvider'
import { formatMoney } from '../money'

type Customer = OrderIn['customer']

const FIELDS = [
  ['name', 'Name', 'text'],
  ['phone', 'Phone', 'tel'],
  ['email', 'Email', 'email'],
  ['address', 'Address', 'text'],
] as const

export default function Checkout() {
  const { clear } = useCart()
  const { lines, total, overStock, loaded } = useCartSummary()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [failure, setFailure] = useState('')
  const { register, handleSubmit, formState } = useForm<Customer>()

  if (!loaded) return <main><p>Loading…</p></main>
  if (lines.length === 0 || overStock)
    return <main><p className="panel">Your cart is empty or has a problem. <Link to="/cart">Back to cart</Link></p></main>

  const onSubmit = async (customer: Customer) => {
    setFailure('')
    try {
      const order = await createOrder({
        customer,
        items: lines.map((l) => ({ product_id: l.product.id, quantity: l.quantity })),
      })
      clear()
      navigate(`/orders/${encodeURIComponent(order.order_code)}`)
    } catch (e) {
      setFailure(e instanceof ApiError && e.status === 409 ? e.message : 'Could not place the order. Please try again.')
    }
    queryClient.invalidateQueries({ queryKey: ['products'] })
  }

  return (
    <main>
      <h1>Checkout</h1>
      <form className="panel form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {FIELDS.map(([field, label, type]) => {
          const error = formState.errors[field]
          return (
            <label key={field}>
              {label}
              <input
                type={type}
                aria-invalid={!!error}
                aria-describedby={error ? `${field}-error` : undefined}
                {...register(field, { validate: (v) => v.trim() !== '' || `Enter your ${label.toLowerCase()}.` })}
              />
              {error && <span id={`${field}-error`} className="problem">{error.message}</span>}
            </label>
          )
        })}
        <p>Total <span className="price">{formatMoney(total)}</span>. Pay on delivery.</p>
        {failure && <p className="problem" role="alert">{failure}</p>}
        <button type="submit" disabled={formState.isSubmitting}>Place order</button>
      </form>
    </main>
  )
}
