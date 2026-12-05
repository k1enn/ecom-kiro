import { useEffect, useState, type ComponentProps } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, BatteryMedium, Check, Info, ShieldCheck, ShoppingCart, Truck, Wallet } from 'lucide-react'
import { useProducts } from '../api'
import { useCart } from '../components/CartProvider'
import GradeBadge from '../components/GradeBadge'
import Photo from '../components/Photo'
import QuantitySelect from '../components/QuantitySelect'
import { formatMoney } from '../money'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'

// Starts at 0 and grows to its value after mount, so the bar fills in.
export function GrowingProgress({ value, ...props }: ComponentProps<typeof Progress>) {
  const [shown, setShown] = useState(0)
  useEffect(() => setShown(value ?? 0), [value])
  return <Progress value={shown} {...props} />
}

const card = 'rounded-2xl ring-0'

export default function Product() {
  const { t } = useTranslation('store')
  const { id } = useParams()
  const { data: products, error, refetch } = useProducts()
  const { cart, setQuantity } = useCart()
  const [quantity, setPicked] = useState(1)
  const [added, setAdded] = useState(false)
  const p = products?.find((x) => x.id === id)

  const back = (
    <Link to="/" className="inline-flex min-h-11 w-fit items-center gap-2 text-base text-muted-foreground transition-colors duration-200 hover:text-foreground">
      <ArrowLeft aria-hidden="true" className="size-5" />
      {t('common:backToStore')}
    </Link>
  )

  if (error || !products || !p)
    return (
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
        {back}
        {error ? (
          <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-1 duration-200">
            <AlertDescription className="flex items-center justify-between gap-4 text-base">
              {t('common:loadError')}
              <Button variant="outline" onClick={() => refetch()} className="h-11 rounded-full px-5">{t('common:retry')}</Button>
            </AlertDescription>
          </Alert>
        ) : !products ? (
          <div role="status" className="grid grid-cols-2 gap-8">
            <span className="sr-only">{t('common:loading')}</span>
            <Skeleton className="aspect-[4/3] rounded-2xl" />
            <Skeleton className="h-[30rem] rounded-2xl" />
          </div>
        ) : (
          <h1 className="text-3xl font-semibold tracking-tight">{t('notFound')}</h1>
        )}
      </div>
    )

  const trust = [
    [Truck, t('trust.shipping', { amount: formatMoney(500000) })],
    [Wallet, t('trust.cod')],
    [ShieldCheck, t('trust.checked')],
  ] as const

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {back}
      <div className="grid grid-cols-[3fr_2fr] items-start gap-8">
        <Card className={`${card} sticky top-24 p-6`}>
          <Photo product={p} className="rounded-none bg-transparent" />
        </Card>

        <Card className={card}>
          <CardContent className="flex flex-col gap-6 p-6">
            <div className="flex flex-col gap-3">
              <h1 className="text-4xl font-semibold tracking-tight">{p.name}</h1>
              <p className="text-3xl font-semibold font-mono tabular-nums">{formatMoney(p.price)}</p>
            </div>

            <div className="flex flex-col items-start gap-2 rounded-xl bg-muted p-4">
              <GradeBadge grade={p.grade} />
              <p className="text-base leading-relaxed">{t(`common:grade.${p.grade}.meaning`)}</p>
            </div>

            {p.battery === null ? (
              <p className="flex items-center gap-2 text-base text-muted-foreground">
                <BatteryMedium aria-hidden="true" className="size-5" />
                {t('common:battery.none')}
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <BatteryMedium aria-hidden="true" className="size-5 text-muted-foreground" />
                    {t('common:battery.label')}
                  </span>
                  <span className="font-semibold font-mono tabular-nums">{p.battery}%</span>
                </p>
                <GrowingProgress value={p.battery} aria-label={t('common:battery.label')} className="h-2" />
              </div>
            )}

            <p className="max-w-prose text-base leading-relaxed">{p.description}</p>

            <div className="flex flex-col gap-1">
              <p className="text-base font-medium font-mono tabular-nums">{t('stock', { count: p.stock })}</p>
              {p.stock > 0 && p.stock <= 3 && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Info aria-hidden="true" className="size-4" />
                  {t('lowStock', { count: p.stock })}
                </p>
              )}
            </div>

            {p.stock === 0 ? (
              <div className="flex flex-col items-start gap-2">
                <Badge className="px-2.5 py-1 font-semibold">{t('common:soldOut')}</Badge>
                <p className="text-base text-muted-foreground">{t('soldOutNote')}</p>
              </div>
            ) : (
              <div className="flex items-end gap-3">
                <Label className="flex-col items-start gap-2 text-sm">
                  {t('quantity')}
                  <QuantitySelect label={t('quantity')} max={p.stock} value={quantity} onChange={setPicked} className="w-24 font-mono" />
                </Label>
                <Button
                  onClick={() => {
                    setQuantity(p.id, (cart[p.id] ?? 0) + quantity)
                    setAdded(true)
                  }}
                  className="h-12 flex-1 rounded-full px-6 text-base transition active:scale-[0.98]"
                >
                  <ShoppingCart aria-hidden="true" className="size-5" />
                  {t('addToCart')}
                </Button>
              </div>
            )}

            <div role="status" aria-live="polite">
              {added && (
                <p className="flex items-center gap-2 text-base animate-in fade-in slide-in-from-top-1 duration-200">
                  <Check aria-hidden="true" className="size-5" />
                  {t('added')}
                  <Link to="/cart" className="font-semibold text-primary underline underline-offset-4 transition-colors duration-200 hover:text-foreground">
                    {t('viewCart')}
                  </Link>
                </p>
              )}
            </div>

            <ul className="flex flex-col gap-3 border-t border-border/50 pt-5 text-sm text-muted-foreground">
              {trust.map(([Icon, text]) => (
                <li key={text} className="flex items-center gap-3">
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  {text}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
