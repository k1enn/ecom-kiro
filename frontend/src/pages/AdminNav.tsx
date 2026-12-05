import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'

const LINKS = [
  { to: '/admin/products', key: 'nav.products' },
  { to: '/admin/orders', key: 'nav.orders' },
] as const

// Admin section tabs plus the page h1 and its main action, shared by all admin pages.
export default function AdminNav({ title, action }: { title: string; action?: ReactNode }) {
  const { t } = useTranslation('admin')
  return (
    <div className="mb-6 flex flex-col gap-4">
      <nav aria-label={t('nav.label')} className="flex gap-1">
        {LINKS.map(({ to, key }) => (
          <Button key={to} asChild variant="ghost" size="sm">
            {/* NavLink sets aria-current="page"; bold plus fill so the state is not color only */}
            <NavLink to={to} className="aria-[current=page]:bg-secondary aria-[current=page]:font-semibold aria-[current=page]:text-secondary-foreground">
              {t(key)}
            </NavLink>
          </Button>
        ))}
      </nav>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {action}
      </div>
    </div>
  )
}

export function AdminLoading() {
  const { t } = useTranslation()
  return (
    <div role="status" className="flex flex-col gap-2">
      <span className="sr-only">{t('loading')}</span>
      {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
    </div>
  )
}

export function AdminError({ retry }: { retry: () => void }) {
  const { t } = useTranslation()
  return (
    <Alert variant="destructive">
      <CircleAlert aria-hidden="true" />
      <AlertDescription className="flex items-center justify-between gap-4">
        {t('loadError')}
        <Button variant="outline" size="sm" onClick={retry}>{t('retry')}</Button>
      </AlertDescription>
    </Alert>
  )
}
