import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { TableHead, TableRow } from '@/components/ui/table'

// Shared admin surfaces, so every admin card, table and button looks the same.
export const CARD = 'rounded-2xl bg-card text-card-foreground   '
export const BIG_BUTTON = 'h-11 rounded-full px-6 text-base transition active:scale-[0.98]'
export const ENTER = 'animate-in fade-in slide-in-from-bottom-2 duration-300'

const LINKS = [
  { to: '/admin/products', key: 'nav.products' },
  { to: '/admin/orders', key: 'nav.orders' },
] as const

// Admin section pills plus the page h1 and its main action, shared by all admin pages.
export default function AdminNav({ title, action }: { title: string; action?: ReactNode }) {
  const { t } = useTranslation('admin')
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label={t('nav.label')} className="flex w-fit gap-1 rounded-full bg-muted p-1">
        {LINKS.map(({ to, key }) => (
          <Button key={to} asChild variant="ghost" className="h-11 rounded-full px-5 text-base transition-colors duration-200">
            {/* NavLink sets aria-current="page"; bold plus fill so the state is not color only */}
            <NavLink to={to} className="aria-[current=page]:bg-card aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]: aria-[current=page]:">
              {t(key)}
            </NavLink>
          </Button>
        ))}
      </nav>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {action}
      </div>
    </div>
  )
}

export function AdminLoading() {
  const { t } = useTranslation()
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">{t('loading')}</span>
      {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}
    </div>
  )
}

export function AdminError({ retry }: { retry: () => void }) {
  const { t } = useTranslation()
  return (
    <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-1 rounded-2xl border-0 p-5 text-base duration-200">
      <CircleAlert aria-hidden="true" />
      <AlertDescription className="flex items-center justify-between gap-4 text-base">
        {t('loadError')}
        <Button variant="outline" className="h-11 rounded-full px-5" onClick={retry}>{t('retry')}</Button>
      </AlertDescription>
    </Alert>
  )
}

export function Head({ children, right }: { children: ReactNode; right?: boolean }) {
  return <TableHead scope="col" className={`h-12 px-4 text-sm font-medium text-muted-foreground ${right ? 'text-right' : ''}`}>{children}</TableHead>
}

export function Row({ index, children }: { index: number; children: ReactNode }) {
  return (
    <TableRow
      className="h-14 animate-in border-border/50 fade-in slide-in-from-bottom-4 fill-mode-both duration-500 *:px-4"
      style={{ animationDelay: `${Math.min(index * 40, 400)}ms` }}
    >
      {children}
    </TableRow>
  )
}

export function Empty({ title, hint }: { title: string; hint: string }) {
  return (
    <div className={`${CARD} p-6`}>
      <p className="text-lg font-semibold">{title}</p>
      <p className="max-w-prose leading-relaxed text-muted-foreground">{hint}</p>
    </div>
  )
}
