import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCartSummary } from './CartProvider'
import LanguageSelect from './LanguageSelect'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  const { t } = useTranslation()
  const { units } = useCartSummary()
  const { pathname } = useLocation()
  const links = [
    { to: '/', label: t('nav.store'), current: pathname === '/' || pathname.startsWith('/products') },
    { to: '/orders/lookup', label: t('nav.lookup'), current: pathname === '/orders/lookup' },
    { to: '/admin/products', label: t('nav.admin'), current: pathname.startsWith('/admin') },
  ]
  return (
    <header className="sticky top-0 z-40 bg-hero text-hero-foreground">
      <a
        href="#main"
        className="sr-only rounded-full bg-hero-accent px-4 py-2 font-medium text-hero focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
      >
        {t('skipToContent')}
      </a>
      <div className="mx-auto flex h-20 w-full max-w-6xl items-center gap-10 px-6">
        <Link to="/" className="flex flex-col rounded-lg leading-tight">
          <span className="text-2xl font-semibold tracking-tight">Take Ownership</span>
          <span className="font-serif text-base text-hero-accent italic">{t('tagline')}</span>
        </Link>
        <nav aria-label={t('nav.label')} className="flex gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              aria-current={l.current ? 'page' : undefined}
              className={cn(
                'inline-flex h-11 items-center rounded-full px-5 text-base font-medium transition-colors duration-200',
                l.current
                  ? 'bg-hero-foreground text-hero'
                  : 'text-hero-muted hover:bg-hero-foreground/10 hover:text-hero-foreground',
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LanguageSelect />
          <ThemeToggle />
          <Link
            to="/cart"
            className="ml-2 inline-flex h-11 items-center gap-2 rounded-full bg-hero-accent px-5 text-base font-semibold text-hero transition duration-200 hover:bg-hero-accent/90 active:scale-[0.98]"
          >
            <ShoppingCart aria-hidden className="size-5" />
            {/* key restarts the pop each time the count changes */}
            <span key={units} className="animate-in font-mono tabular-nums duration-200 zoom-in-75">
              {t('cart', { units })}
            </span>
          </Link>
        </div>
      </div>
    </header>
  )
}
