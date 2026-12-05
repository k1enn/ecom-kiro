import { useQuery } from '@tanstack/react-query'
import { Banknote, PackageOpen, ReceiptText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getOverview } from '../api'
import { formatMoney } from '../money'
import { Skeleton } from '@/components/ui/skeleton'
import { CARD } from './AdminNav'

// Revenue, order count and low stock come from the backend, which owns those rules.
export default function AdminStats() {
  const { t } = useTranslation('admin')
  const { data: ready } = useQuery({ queryKey: ['overview'], queryFn: getOverview })
  const stats = ready
    ? [
        { label: t('stats.revenue'), value: formatMoney(ready.revenue), Icon: Banknote },
        { label: t('stats.orders'), value: ready.order_count, Icon: ReceiptText },
        { label: t('stats.lowStock'), value: ready.low_stock.length, Icon: PackageOpen },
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
