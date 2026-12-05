import { useQuery } from '@tanstack/react-query'
import { Banknote, PackageOpen, ReceiptText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getOrders, useProducts } from '../api'
import { formatMoney } from '../money'
import { Skeleton } from '@/components/ui/skeleton'
import { CARD } from './AdminNav'

// Revenue, order count and low stock, computed in the browser from the lists the pages already load.
export default function AdminStats() {
  const { t } = useTranslation('admin')
  const { data: products } = useProducts()
  const { data: orders } = useQuery({ queryKey: ['orders'], queryFn: getOrders })
  const ready = products && orders
  const stats = ready
    ? [
        { label: t('stats.revenue'), value: formatMoney(orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0)), Icon: Banknote },
        { label: t('stats.orders'), value: orders.length, Icon: ReceiptText },
        { label: t('stats.lowStock'), value: products.filter((p) => p.stock <= 3).length, Icon: PackageOpen },
      ]
    : []

  return (
    <div className="grid grid-cols-3 gap-6">
      {ready
        ? stats.map(({ label, value, Icon }, i) => (
            <div
              key={label}
              className={`${CARD} flex items-start justify-between gap-4 p-6 animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-500`}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight font-mono tabular-nums">{value}</p>
              </div>
              <span className="rounded-full bg-secondary p-2.5 text-secondary-foreground">
                <Icon aria-hidden="true" className="size-5" />
              </span>
            </div>
          ))
        : [0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
    </div>
  )
}
