import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ApiError, lookupOrders } from '../api'
import { formatMoney } from '../money'
import { CARD, ENTER, H1, NUM, RISE, delay } from './Cart'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'

const STATUS_VARIANT = { New: 'default', Shipping: 'secondary', Completed: 'outline', Cancelled: 'destructive' } as const

// Customers find their orders by the phone number they used at checkout.
export default function OrderLookup() {
  const { t, i18n } = useTranslation('buy')
  const [input, setInput] = useState('')
  const [phone, setPhone] = useState('')
  const { data: orders, error, isFetching } = useQuery({
    queryKey: ['lookup', phone],
    queryFn: () => lookupOrders(phone),
    enabled: phone !== '',
    retry: false,
  })
  const date = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' })
  // 422 means the backend rejected the phone format.
  const invalid = error instanceof ApiError && error.status === 422

  function submit(e: FormEvent) {
    e.preventDefault()
    setPhone(input.trim())
  }

  return (
    <div className={`mx-auto grid max-w-2xl gap-8 ${ENTER}`}>
      <h1 className={H1}>{t('lookup.title')}</h1>
      <Card className={CARD}>
        <form onSubmit={submit} className="flex items-end gap-3">
          <Field data-invalid={invalid} className="flex-1">
            <FieldLabel htmlFor="lookup-phone" className="text-base">{t('checkout.phone')}</FieldLabel>
            <Input
              id="lookup-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="0901234567"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-invalid={invalid}
              aria-describedby={invalid ? 'lookup-error' : undefined}
              className="h-12 text-base"
            />
            {invalid && <FieldError id="lookup-error">{t('checkout.phoneInvalid')}</FieldError>}
          </Field>
          <Button type="submit" className="h-12 rounded-xl px-6 text-base" disabled={!input.trim()}>
            <Search aria-hidden className="size-5" />
            {t('lookup.search')}
          </Button>
        </form>
      </Card>

      {phone && isFetching && <Skeleton role="status" aria-label={t('common:loading')} className="h-32 rounded-2xl" />}
      {phone && error && !invalid && <p role="alert">{t('common:loadError')}</p>}
      {phone && orders && orders.length === 0 && (
        <p role="status" className="text-center text-muted-foreground">{t('lookup.none')}</p>
      )}
      {orders && orders.length > 0 && (
        <ul className="grid gap-4">
          {orders.map((o, i) => (
            <li key={o.order_code} style={delay(i)} className={RISE}>
              <Card className={`${CARD} gap-2`}>
                <div className="flex items-center justify-between gap-4">
                  <Link to={`/orders/${o.order_code}`} className="font-mono text-lg font-semibold tabular-nums underline-offset-4 hover:underline">
                    {o.order_code}
                  </Link>
                  <Badge variant={STATUS_VARIANT[o.status]}>{t(`admin:orders.statusName.${o.status}`)}</Badge>
                </div>
                <div className="flex items-baseline justify-between gap-4 text-muted-foreground">
                  <span className="text-sm">{date.format(new Date(o.created_at))}</span>
                  <span className={`${NUM} text-foreground`}>{formatMoney(o.total)}</span>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
