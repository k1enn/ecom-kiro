import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ApiError, deleteProduct, useProducts, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'
import Photo from '../components/Photo'
import { formatMoney } from '../money'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table'
import AdminNav, { AdminError, AdminLoading, BIG_BUTTON, CARD, Empty, ENTER, Head, Row } from './AdminNav'
import AdminStats from './AdminStats'

export default function AdminProducts() {
  const { t } = useTranslation('admin')
  const { data: products, error, refetch } = useProducts()
  const add = (
    <Button asChild className={BIG_BUTTON}>
      <Link to="/admin/products/new"><Plus aria-hidden="true" className="size-5" />{t('products.add')}</Link>
    </Button>
  )
  const queryClient = useQueryClient()
  const [message, setMessage] = useState('')

  async function remove(p: Product) {
    if (!window.confirm(t('products.deleteConfirm', { name: p.name }))) return
    try {
      await deleteProduct(p.id)
      setMessage(t('products.deleted', { name: p.name }))
      await Promise.all(['products', 'overview'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })))
    } catch (e) {
      // 409: the product is in an order; the backend message says what to do instead.
      setMessage(e instanceof ApiError ? e.message : t('products.deleteError'))
    }
  }

  return (
    <div className={`space-y-10 ${ENTER}`}>
      <AdminNav title={t('products.title')} action={add} />
      <AdminStats />
      <p role="status" aria-live="polite" className="empty:hidden text-sm font-medium">{message}</p>
      {error ? (
        <AdminError retry={refetch} />
      ) : !products ? (
        <AdminLoading />
      ) : products.length === 0 ? (
        <Empty title={t('products.empty')} hint={t('products.emptyHint')} />
      ) : (
        <div className={`${CARD} p-2`}>
          <Table className="text-base">
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <Head><span className="sr-only">{t('products.photo')}</span></Head>
                <Head>{t('products.name')}</Head>
                <Head>{t('products.category')}</Head>
                <Head>{t('products.grade')}</Head>
                <Head>{t('products.battery')}</Head>
                <Head right>{t('products.price')}</Head>
                <Head right>{t('products.stock')}</Head>
                <Head><span className="sr-only">{t('products.actions')}</span></Head>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p, i) => (
                <Row key={p.id} index={i}>
                  <TableCell className="py-2">
                    <div className="size-12 overflow-hidden rounded-xl text-[0.6rem] text-muted-foreground *:flex *:size-full! *:items-center *:justify-center *:rounded-none *:object-cover [&_svg]:size-5">
                      <Photo product={p} />
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold whitespace-normal">{p.name}</TableCell>
                  <TableCell className="text-muted-foreground">{t(`common:category.${p.category}`)}</TableCell>
                  <TableCell><GradeBadge grade={p.grade} /></TableCell>
                  <TableCell className={p.battery === null ? 'text-sm text-muted-foreground' : 'font-mono tabular-nums'}>
                    {p.battery === null ? t('common:battery.none') : t('products.batteryValue', { value: p.battery })}
                  </TableCell>
                  <TableCell className="text-right font-semibold font-mono tabular-nums">{formatMoney(p.price)}</TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center gap-2">
                      {p.stock === 0 && <Badge variant="outline">{t('common:soldOut')}</Badge>}
                      {p.stock > 0 && p.stock <= 3 && <Badge variant="secondary">{t('products.low')}</Badge>}
                      <span className="font-mono tabular-nums">{p.stock}</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="ghost" className="h-11 rounded-full px-4 transition-colors duration-200">
                      <Link to={`/admin/products/${p.id}/edit`} aria-label={t('products.editLabel', { name: p.name })}>
                        {t('products.edit')}
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      className="h-11 rounded-full px-4 text-destructive transition-colors duration-200 hover:text-destructive"
                      onClick={() => remove(p)}
                      aria-label={t('products.deleteLabel', { name: p.name })}
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                      {t('products.delete')}
                    </Button>
                  </TableCell>
                </Row>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
