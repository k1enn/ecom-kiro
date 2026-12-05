import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { getOrders, type Order } from '../api'
import { formatMoney } from '../money'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table'
import AdminNav, { AdminError, AdminLoading, CARD, Empty, ENTER, Head, Row } from './AdminNav'
import AdminStats from './AdminStats'

const STATUS_VARIANT = { New: 'default', Shipping: 'secondary', Completed: 'outline', Cancelled: 'destructive' } as const satisfies Record<Order['status'], string>

export default function AdminOrders() {
  const { t, i18n } = useTranslation('admin')
  const { data, error, refetch } = useQuery({ queryKey: ['orders'], queryFn: getOrders })
  // ISO timestamps sort as strings; newest first.
  const orders = data && [...data].sort((a, b) => b.created_at.localeCompare(a.created_at))
  const date = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <div className={`space-y-10 ${ENTER}`}>
      <AdminNav title={t('orders.title')} />
      <AdminStats />
      {error ? (
        <AdminError retry={refetch} />
      ) : !orders ? (
        <AdminLoading />
      ) : orders.length === 0 ? (
        <Empty title={t('orders.empty')} hint={t('orders.emptyHint')} />
      ) : (
        <div className={`${CARD} p-2`}>
          <Table className="text-base">
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <Head>{t('orders.code')}</Head>
                <Head>{t('orders.customer')}</Head>
                <Head>{t('orders.items')}</Head>
                <Head right>{t('orders.total')}</Head>
                <Head>{t('orders.status')}</Head>
                <Head>{t('orders.created')}</Head>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o, i) => (
                <Row key={o.order_code} index={i}>
                  <TableCell className="font-semibold tracking-wide font-mono tabular-nums">{o.order_code}</TableCell>
                  <TableCell className="py-3">
                    <div className="font-medium">{o.customer_name}</div>
                    <div className="text-sm text-muted-foreground font-mono tabular-nums">{o.phone}</div>
                  </TableCell>
                  <TableCell className="py-3 whitespace-normal">
                    <ul className="text-sm">
                      {o.items.map((it) => (
                        <li key={it.product_id}>{t('orders.item', { quantity: it.quantity, name: it.product_name })}</li>
                      ))}
                    </ul>
                  </TableCell>
                  <TableCell className="text-right font-semibold font-mono tabular-nums">{formatMoney(o.total)}</TableCell>
                  <TableCell><Badge variant={STATUS_VARIANT[o.status]}>{t(`orders.statusName.${o.status}`)}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground">{date.format(new Date(o.created_at))}</TableCell>
                </Row>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
