import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BatteryMedium, BatteryFull, Search, SearchX, ShieldCheck, SlidersHorizontal, Truck, Wallet, X } from 'lucide-react'
import { useProducts } from '../api'
import GradeBadge from '../components/GradeBadge'
import Photo from '../components/Photo'
import { CATEGORIES, GRADES } from '../labels'
import { formatMoney } from '../money'
import { fuzzyScore } from '@/lib/fuzzy'
import { GrowingProgress } from './Product'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'

function PillGroup({ id, label, value, options, onChange }: {
  id: string
  label: string
  value: string
  options: [string, string][]
  onChange: (value: string) => void
}) {
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
      <span id={id} className="w-32 shrink-0 text-xs whitespace-nowrap font-semibold tracking-wider text-muted-foreground uppercase">{label}</span>
      <div className="flex flex-wrap gap-1 rounded-xl bg-muted p-1">
        {options.map(([v, text]) => {
          const active = value === v
          return (
            <Button
              key={v}
              variant="ghost"
              aria-pressed={active}
              onClick={() => onChange(v)}
              className={`h-11 rounded-lg px-4 text-sm font-medium transition-colors ${
                active
                  ? 'bg-foreground text-background hover:bg-foreground hover:text-background'
                  : 'text-muted-foreground hover:bg-background hover:text-foreground'
              }`}
            >
              {text}
            </Button>
          )
        })}
      </div>
    </div>
  )
}

export default function Home() {
  const { t } = useTranslation('store')
  const { data: products, error, refetch } = useProducts()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const sentinel = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const [stuck, setStuck] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [reserve, setReserve] = useState<number>()
  const compact = stuck && !hovered && !focused

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    // The sticky header is h-20 (80px); once the sentinel scrolls above it, the filter bar is pinned.
    const io = new IntersectionObserver(
      ([e]) => {
        const pinned = !e.isIntersecting && e.boundingClientRect.top < 80
        // Keep the full height in the flow so the grid below does not jump when the bar shrinks.
        setReserve(pinned ? panel.current?.offsetHeight : undefined)
        setStuck(pinned)
      },
      { rootMargin: '-80px 0px 0px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const shown = (products ?? [])
    .filter((p) => (!category || p.category === category) && (!grade || p.grade === grade))
    .map((p) => ({ p, score: fuzzyScore(search, p.name) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ p }) => p)
  const clearButton = (search.trim() || category || grade) && (
    <Button
      variant="ghost"
      onClick={() => { setSearch(''); setCategory(''); setGrade('') }}
      className="h-11 gap-1.5 rounded-lg px-3 text-sm font-medium text-muted-foreground animate-in fade-in duration-200 hover:text-foreground"
    >
      <X aria-hidden="true" className="size-4" />
      {t('clear')}
    </Button>
  )
  const trust = [
    [ShieldCheck, t('trust.graded')],
    [BatteryFull, t('trust.battery')],
    [Truck, t('trust.shipping', { amount: formatMoney(500000) })],
    [Wallet, t('trust.cod')],
  ] as const

  return (
    <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <section className="relative overflow-hidden rounded-3xl bg-hero px-12 py-14">
        <div className="relative z-10 flex max-w-3xl flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="text-5xl font-semibold tracking-tight text-hero-foreground">{t('heroTitle')}</h1>
            <p className="font-serif text-2xl text-hero-accent italic">{t('heroTagline')}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="search" className="text-base text-hero-foreground">{t('search')}</Label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-hero/50" />
              <Input
                id="search"
                type="search"
                value={search}
                placeholder={t('searchPlaceholder')}
                onChange={(e) => setSearch(e.target.value)}
                className="h-14 rounded-xl border-transparent bg-hero-foreground pr-5 pl-12 text-base text-hero shadow-none placeholder:text-hero/50 focus-visible:border-hero-accent focus-visible:ring-0 dark:bg-hero-foreground"
              />
            </div>
          </div>
        </div>
        <ul className="relative z-10 mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-hero-muted">
          {trust.map(([Icon, text]) => (
            <li key={text} className="flex items-center gap-2 whitespace-nowrap">
              <Icon aria-hidden="true" className="size-5 shrink-0" />
              {text}
            </li>
          ))}
        </ul>
      </section>

      <div ref={sentinel} aria-hidden="true" className="-mb-10 h-0" />
      {/* Pointer events pass through the reserved space so cards under it stay clickable. */}
      <div style={{ minHeight: reserve }} className="pointer-events-none sticky top-20 z-30">
        <section
          ref={panel}
          data-stuck={stuck}
          data-compact={compact}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false) }}
          className="group pointer-events-auto mx-auto flex max-w-full flex-col rounded-2xl border bg-background p-5 transition-[max-width,padding,border-radius] duration-300 ease-out motion-reduce:transition-none data-[stuck=true]:rounded-t-none data-[stuck=true]:border-t-0 data-[compact=true]:max-w-sm data-[compact=true]:rounded-b-3xl data-[compact=true]:px-3 data-[compact=true]:py-1"
        >
          <div aria-hidden={!compact} className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none group-data-[compact=true]:grid-rows-[1fr] group-data-[compact=true]:opacity-100">
            <div className="min-h-0 overflow-hidden">
            <button
              type="button"
              tabIndex={compact ? 0 : -1}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">
                {[
                  search.trim() && `“${search.trim()}”`,
                  category ? t(`common:category.${category}`) : !grade && t('all'),
                  grade && `${t('grade')} ${grade}`,
                  products && t('count', { count: shown.length }),
                ].filter(Boolean).join(' · ')}
              </span>
            </button>
            </div>
          </div>
          <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none group-data-[compact=true]:grid-rows-[0fr] group-data-[compact=true]:opacity-0">
            <div className="-m-1 flex min-h-0 flex-col gap-4 overflow-hidden p-1">
              <PillGroup
                id="filter-category"
                label={t('category')}
                value={category}
                options={[['', t('all')], ...CATEGORIES.map((c): [string, string] => [c, t(`common:category.${c}`)])]}
                onChange={setCategory}
              />
              <PillGroup
                id="filter-grade"
                label={t('grade')}
                value={grade}
                options={[['', t('all')], ...GRADES.map((g): [string, string] => [g, `${g} · ${t(`common:grade.${g}.label`)}`])]}
                onChange={setGrade}
              />
              <div className="flex min-h-11 items-center justify-between gap-4 border-t pt-4">
                <p aria-live="polite" className="text-sm font-medium text-muted-foreground">
                  {products && t('count', { count: shown.length })}
                </p>
                {clearButton}
              </div>
            </div>
          </div>
        </section>
      </div>

      {error ? (
        <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-1 duration-200">
          <AlertDescription className="flex items-center justify-between gap-4 text-base">
            {t('common:loadError')}
            <Button variant="outline" onClick={() => refetch()} className="h-11 rounded-full px-5">{t('common:retry')}</Button>
          </AlertDescription>
        </Alert>
      ) : !products ? (
        <div role="status" className="grid grid-cols-3 gap-6 lg:grid-cols-4">
          <span className="sr-only">{t('common:loading')}</span>
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-96 rounded-2xl" />)}
        </div>
      ) : shown.length === 0 ? (
        <Card className="rounded-2xl ring-0">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <SearchX aria-hidden="true" className="size-10 text-muted-foreground" />
            <p className="text-lg">{t('empty')}</p>
            {clearButton}
          </CardContent>
        </Card>
      ) : (
        <ul className="grid grid-cols-3 gap-6 lg:grid-cols-4">
          {shown.map((p, i) => {
            const soldOut = p.stock === 0
            return (
              <li
                key={p.id}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both"
                style={{ animationDelay: `${Math.min(i * 40, 400)}ms` }}
              >
                {/* The link's ::after covers the whole card, so the card is one click target. */}
                <Card className="group relative h-full gap-0 rounded-2xl py-0 ring-0 transition duration-200 ease-out focus-within:ring-3 focus-within:ring-ring hover:-translate-y-1 hover:ring-2 hover:ring-ring">
                  <div className="relative">
                    <Photo product={p} className={`rounded-none bg-transparent [&_img]:object-cover ${soldOut ? 'opacity-60 grayscale' : ''}`} />
                    {soldOut && (
                      <Badge className="absolute top-3 left-3 px-2.5 py-1 font-semibold">{t('common:soldOut')}</Badge>
                    )}
                  </div>
                  <CardContent className="flex flex-1 flex-col gap-3 p-5">
                    <h2 className="line-clamp-2 min-h-12 text-base leading-6 font-semibold">
                      <Link to={`/products/${p.id}`} className="outline-none after:absolute after:inset-0">
                        {p.name}
                      </Link>
                    </h2>
                    <p className="mt-auto text-xl font-semibold font-mono tabular-nums">{formatMoney(p.price)}</p>
                    <div className="flex items-center justify-between gap-3">
                      <GradeBadge grade={p.grade} />
                      {p.battery === null ? (
                        <span className="text-sm text-muted-foreground">{t('common:battery.none')}</span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-sm font-medium font-mono tabular-nums">
                          <BatteryMedium aria-hidden="true" className="size-4 text-muted-foreground" />
                          <span className="sr-only">{t('common:battery.label')}</span>
                          {p.battery}%
                          <GrowingProgress value={p.battery} aria-hidden="true" className="w-12" />
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
