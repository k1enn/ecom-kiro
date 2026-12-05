import { useQuery } from '@tanstack/react-query'
import { CircleCheck, PhoneCall, SearchX, Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ApiError, getOrder } from '../api'
import { formatMoney } from '../money'
import { BIG, CARD, ENTER, LoadFailed, NUM, RISE, Totals, delay } from './Cart'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export default function Confirmation() {
  const { t } = useTranslation('buy')
  const code = useParams().code!
  const { data: order, error, refetch } = useQuery({ queryKey: ['order', code], queryFn: () => getOrder(code), retry: false })

  const backToStore = (
    <Button asChild className={`${BIG} w-fit justify-self-center`}>
      <Link to="/">{t('common:backToStore')}</Link>
    </Button>
  )

  if (error instanceof ApiError && error.status === 404)
    return (
      <Card className={`${CARD} ${ENTER} mx-auto max-w-2xl items-center gap-3 py-14 text-center`}>
        <span className="mb-2 grid size-20 place-items-center rounded-full bg-secondary text-secondary-foreground">
          <SearchX aria-hidden className="size-9" />
        </span>
        <h1 className="text-3xl font-semibold tracking-tight">{t('confirmation.notFound')}</h1>
        <p className="max-w-prose leading-relaxed text-muted-foreground">{t('confirmation.notFoundText', { code })}</p>
        <div className="mt-4">{backToStore}</div>
      </Card>
    )
  if (error) return <LoadFailed retry={refetch} />
  if (!order)
    return (
      <div role="status" aria-label={t('common:loading')} className="mx-auto grid max-w-2xl gap-4">
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    )

  return (
    <Card className={`${CARD} ${ENTER} mx-auto max-w-2xl p-0`}>
      <div className="grid justify-items-center gap-3 bg-hero px-6 py-10 text-center">
        <span className="grid size-18 place-items-center rounded-full bg-hero-accent/20 animate-in zoom-in-50 duration-500">
          <CircleCheck aria-hidden className="size-10 text-hero-accent" />
        </span>
        <h1 className="text-4xl font-semibold tracking-tight text-hero-foreground">{t('confirmation.title')}</h1>
        <p className="text-hero-muted">{t('confirmation.intro')}</p>
      </div>
      <div className="grid gap-8 p-8">
        <div className="grid justify-items-center gap-2">
          <span className="text-sm text-muted-foreground">{t('confirmation.code')}</span>
          <span className="rounded-full bg-muted px-6 py-2 font-mono text-2xl font-semibold tabular-nums">{order.order_code}</span>
        </div>
        <ul className="grid gap-3">
          {order.items.map((item, i) => (
            <li key={item.product_id} style={delay(i)} className={`${RISE} flex items-baseline justify-between gap-4`}>
              <span>
                <span className="font-mono text-muted-foreground tabular-nums">{item.quantity} ×</span> {item.product_name}
              </span>
              <span className={NUM}>{formatMoney(item.unit_price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <Totals subtotal={order.subtotal} shipping={order.shipping_fee} total={order.total} />
        <div className="grid gap-3 rounded-xl bg-muted p-5">
          <h2 className="text-lg font-semibold">{t('confirmation.nextTitle')}</h2>
          <p className="flex items-start gap-3 leading-relaxed">
            <PhoneCall aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
            {t('confirmation.next')}
          </p>
          <p className="flex items-start gap-3 leading-relaxed">
            <Wallet aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
            {t('confirmation.pay')}
          </p>
        </div>
        {backToStore}
      </div>
    </Card>
  )
}
