import { useQueryClient } from '@tanstack/react-query'
import { CircleAlert, LoaderCircle, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError, createOrder, useProducts, type OrderIn } from '../api'
import { useCart, useCartSummary } from '../components/CartProvider'
import { formatMoney } from '../money'
import { APPEAR, BIG, CARD, ENTER, EmptyCart, H1, LoadFailed, Loading, NUM, RISE, Totals, delay } from './Cart'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type Customer = OrderIn['customer']

const FIELDS = [
  { field: 'name', type: 'text', autoComplete: 'name' },
  { field: 'phone', type: 'tel', autoComplete: 'tel' },
  { field: 'email', type: 'email', autoComplete: 'email' },
  { field: 'address', type: 'text', autoComplete: 'street-address' },
] as const

// Same formats as docs/requirements.md; the server checks them again.
const FORMATS: Partial<Record<keyof Customer, RegExp>> = { phone: /^0\d{9}$/, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }

export default function Checkout() {
  const { t } = useTranslation('buy')
  const { clear } = useCart()
  const { error, refetch } = useProducts()
  const { lines, subtotal, shipping, total, overStock, loaded } = useCartSummary()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [failure, setFailure] = useState('')
  const { register, handleSubmit, formState } = useForm<Customer>()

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
      // 409 and 422 carry a text from the server that the customer can act on.
      setFailure(e instanceof ApiError && e.status < 500 ? e.message : t('checkout.failed'))
    }
    queryClient.invalidateQueries({ queryKey: ['products'] })
  }

  const body = () => {
    if (error) return <LoadFailed retry={refetch} />
    if (!loaded) return <Loading />
    if (lines.length === 0) return <EmptyCart />
    if (overStock)
      return (
        <Alert variant="destructive" className={`rounded-2xl border-0 p-5 text-base ${APPEAR}`}>
          <CircleAlert aria-hidden />
          <AlertTitle>{t('checkout.problem')}</AlertTitle>
          <Button asChild variant="outline" className="col-start-2 mt-3 h-11 w-fit rounded-xl px-5 transition active:scale-[0.98]">
            <Link to="/cart">{t('checkout.backToCart')}</Link>
          </Button>
        </Alert>
      )
    return (
      <div className={`grid grid-cols-[1fr_24rem] items-start gap-6 ${ENTER}`}>
        <Card className={`${CARD} gap-6 p-8`}>
          <div className="grid gap-1">
            <h2 className="text-2xl font-semibold">{t('checkout.details')}</h2>
            <p className="text-sm text-muted-foreground">{t('checkout.requiredNote')}</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FieldGroup className="gap-6">
              {FIELDS.map(({ field, type, autoComplete }, i) => {
                const fieldError = formState.errors[field]
                return (
                  <Field key={field} data-invalid={!!fieldError} className={RISE} style={delay(i)}>
                    <FieldLabel htmlFor={field} className="text-base">
                      {t(`checkout.${field}`)}
                      <span aria-hidden className="text-primary">*</span>
                    </FieldLabel>
                    <Input
                      id={field}
                      type={type}
                      autoComplete={autoComplete}
                      required
                      className="h-11 rounded-xl px-4 text-base"
                      aria-invalid={!!fieldError}
                      aria-describedby={fieldError ? `${field}-error` : undefined}
                      {...register(field, {
                        validate: (v) => {
                          const value = v.trim()
                          if (!value) return t(`checkout.required.${field}`)
                          if (FORMATS[field] && !FORMATS[field].test(value)) return t(`checkout.${field}Invalid` as 'checkout.phoneInvalid')
                          return true
                        },
                      })}
                    />
                    <FieldError id={`${field}-error`} className={APPEAR}>{fieldError?.message}</FieldError>
                  </Field>
                )
              })}
              {failure && (
                <Alert variant="destructive" className={`rounded-xl border-0 bg-muted p-4 text-base ${APPEAR}`}>
                  <CircleAlert aria-hidden />
                  <AlertTitle>{failure}</AlertTitle>
                </Alert>
              )}
              <Button type="submit" disabled={formState.isSubmitting} className={BIG}>
                {formState.isSubmitting && <LoaderCircle aria-hidden className="animate-spin" />}
                {formState.isSubmitting ? t('checkout.sending') : t('checkout.placeOrder')}
              </Button>
            </FieldGroup>
          </form>
        </Card>
        <Card className={`${CARD} sticky top-24 gap-6`}>
          <h2 className="text-xl font-semibold">{t('checkout.summary')}</h2>
          <ul className="grid gap-3">
            {lines.map(({ product: p, quantity }, i) => (
              <li key={p.id} style={delay(i)} className={`${RISE} flex items-baseline justify-between gap-4`}>
                <span>
                  <span className="font-mono text-muted-foreground tabular-nums">{quantity} ×</span> {p.name}
                </span>
                <span className={NUM}>{formatMoney(p.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <Totals subtotal={subtotal} shipping={shipping} total={total} />
          <p className="flex items-start gap-3 rounded-xl bg-muted p-4 text-sm leading-relaxed">
            <Wallet aria-hidden className="size-5 shrink-0 text-primary" />
            {t('checkout.payOnDelivery')}
          </p>
        </Card>
      </div>
    )
  }

  const steps = ['cart', 'details', 'done'] as const
  return (
    <div className="space-y-10">
      <div className="grid gap-4">
        <ol aria-label={t('steps.label')} className="flex items-center gap-2 text-sm font-medium">
          {steps.map((step, i) => {
            const current = step === 'details'
            return (
              <li key={step} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className="h-px w-8 bg-border" />}
                <span
                  aria-current={current ? 'step' : undefined}
                  className={`flex items-center gap-2 rounded-full px-3 py-1 ${current ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground'}`}
                >
                  <span className="font-mono tabular-nums">{i + 1}.</span>
                  {step === 'cart' ? <Link to="/cart" className="transition-colors duration-200 hover:text-primary">{t('steps.cart')}</Link> : t(`steps.${step}`)}
                </span>
              </li>
            )
          })}
        </ol>
        <h1 className={H1}>{t('checkout.title')}</h1>
      </div>
      {body()}
    </div>
  )
}
