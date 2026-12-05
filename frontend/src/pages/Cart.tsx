import { CircleAlert, ShoppingCart, Trash2, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useProducts } from '../api'
import { FREE_SHIPPING_FROM } from '../cart'
import { useCart, useCartSummary } from '../components/CartProvider'
import Photo from '../components/Photo'
import QuantitySelect from '../components/QuantitySelect'
import { formatMoney } from '../money'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

// Shared look of the 3 buying pages.
export const CARD = 'gap-0 rounded-2xl p-6 ring-0'
export const ENTER = 'animate-in fade-in slide-in-from-bottom-2 duration-300'
export const APPEAR = 'animate-in fade-in slide-in-from-top-1 duration-200'
export const RISE = 'animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both'
export const BIG = 'h-12 w-full rounded-xl px-6 text-base transition active:scale-[0.98]'
export const H1 = 'text-4xl font-semibold tracking-tight'
export const NUM = 'font-mono font-semibold tabular-nums'
export const delay = (i: number) => ({ animationDelay: `${Math.min(i * 40, 400)}ms` })

export function Totals({ subtotal, shipping, total }: { subtotal: number; shipping: number; total: number }) {
  const { t } = useTranslation('buy')
  const row = 'flex items-baseline justify-between gap-4'
  return (
    <div className="grid gap-3">
      <div className={row}>
        <span className="text-muted-foreground">{t('subtotal')}</span>
        <span className={NUM}>{formatMoney(subtotal)}</span>
      </div>
      <div className={row}>
        <span className="text-muted-foreground">{t('shipping')}</span>
        <span className={shipping === 0 ? 'font-semibold' : NUM}>{shipping === 0 ? t('free') : formatMoney(shipping)}</span>
      </div>
      <Separator className="my-1 bg-border/50" />
      <div className={row}>
        <span className="text-lg font-semibold">{t('total')}</span>
        <span key={total} className={`text-2xl ${NUM} animate-in zoom-in-75 duration-200`}>
          {formatMoney(total)}
        </span>
      </div>
    </div>
  )
}

export function Loading() {
  const { t } = useTranslation()
  return (
    <div role="status" aria-label={t('common:loading')} className="grid grid-cols-[1fr_24rem] items-start gap-6">
      <Skeleton className="h-72 rounded-2xl" />
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  )
}

export function LoadFailed({ retry }: { retry: () => void }) {
  const { t } = useTranslation()
  return (
    <Alert variant="destructive" className={`rounded-2xl border-0 p-5 text-base ${APPEAR}`}>
      <CircleAlert aria-hidden />
      <AlertTitle>{t('common:loadError')}</AlertTitle>
      <Button variant="outline" className="col-start-2 mt-3 h-11 w-fit rounded-xl px-5 transition active:scale-[0.98]" onClick={retry}>
        {t('common:retry')}
      </Button>
    </Alert>
  )
}

export function EmptyCart() {
  const { t } = useTranslation('buy')
  return (
    <Card className={`${CARD} ${ENTER} mx-auto w-full max-w-xl items-center gap-3 py-14 text-center`}>
      <span className="mb-2 grid size-20 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <ShoppingCart aria-hidden className="size-9" />
      </span>
      <p className="text-xl font-semibold">{t('cart.empty')}</p>
      <p className="text-muted-foreground">{t('cart.emptyHint')}</p>
      <Button asChild className={`${BIG} mt-4 w-fit`}>
        <Link to="/">{t('common:backToStore')}</Link>
      </Button>
    </Card>
  )
}

// Fills from 0 on first show; the indicator already has a transition.
function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const value = Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value))
    return () => cancelAnimationFrame(id)
  }, [value])
  return <Progress value={shown} aria-hidden className="h-2 bg-background [&>*]:duration-500" />
}

export default function Cart() {
  const { t } = useTranslation('buy')
  const { setQuantity } = useCart()
  const { error, refetch } = useProducts()
  const { lines, subtotal, shipping, total, overStock, loaded } = useCartSummary()

  return (
    <div className="space-y-10">
      <h1 className={H1}>{t('cart.title')}</h1>
      {error ? (
        <LoadFailed retry={refetch} />
      ) : !loaded ? (
        <Loading />
      ) : lines.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className={`grid grid-cols-[1fr_24rem] items-start gap-6 ${ENTER}`}>
          <Card className={`${CARD} py-2`}>
            <ul className="divide-y divide-border/50">
              {lines.map(({ product: p, quantity }, i) => (
                <li
                  key={p.id}
                  style={delay(i)}
                  className={`${RISE} grid grid-cols-[5.5rem_1fr_auto_8.5rem_auto] items-center gap-5 py-5`}
                >
                  <Photo product={p} className="aspect-square size-22 rounded-xl" />
                  <div className="grid gap-1">
                    <Link
                      to={`/products/${p.id}`}
                      className="text-base font-semibold transition-colors duration-200 hover:text-primary"
                    >
                      {p.name}
                    </Link>
                    <span className="font-mono text-sm text-muted-foreground tabular-nums">
                      {t('cart.each', { price: formatMoney(p.price) })}
                    </span>
                    {quantity > p.stock && (
                      <p className={`flex items-center gap-1.5 text-sm font-medium text-destructive ${APPEAR}`}>
                        <CircleAlert aria-hidden className="size-4 shrink-0" />
                        {p.stock === 0 ? t('cart.soldOut') : t('cart.onlyLeft', { count: p.stock })}
                      </p>
                    )}
                  </div>
                  <QuantitySelect
                    label={t('cart.quantity', { name: p.name })}
                    max={Math.max(p.stock, quantity)}
                    value={quantity}
                    onChange={(q) => setQuantity(p.id, q)}
                  />
                  <span key={quantity} className={`text-right text-lg ${NUM} animate-in zoom-in-75 duration-200`}>
                    {formatMoney(p.price * quantity)}
                  </span>
                  <Button
                    variant="ghost"
                    className="size-11 rounded-full text-muted-foreground transition hover:text-destructive active:scale-95"
                    aria-label={t('cart.removeLabel', { name: p.name })}
                    title={t('cart.remove')}
                    onClick={() => setQuantity(p.id, 0)}
                  >
                    <Trash2 aria-hidden className="size-5" />
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
          <Card className={`${CARD} sticky top-24 gap-6`}>
            <h2 className="text-xl font-semibold">{t('cart.summary')}</h2>
            <Totals subtotal={subtotal} shipping={shipping} total={total} />
            <div className="grid gap-3 rounded-xl bg-muted p-4">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Truck aria-hidden className="size-5 shrink-0 text-primary" />
                {shipping === 0
                  ? t('cart.freeShipping')
                  : t('cart.freeShippingAway', { amount: formatMoney(FREE_SHIPPING_FROM - subtotal) })}
              </p>
              <FreeShippingBar subtotal={subtotal} />
            </div>
            {overStock ? (
              <p className={`flex items-start gap-2 font-medium text-destructive ${APPEAR}`}>
                <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
                {t('cart.fixFirst')}
              </p>
            ) : (
              <Button asChild className={BIG}>
                <Link to="/checkout">{t('cart.checkout')}</Link>
              </Button>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
