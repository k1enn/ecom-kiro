import { useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

// The inline script in index.html sets the `dark` class first; this only reads and flips it.
const root = document.documentElement
const subscribe = (cb: () => void) => {
  const o = new MutationObserver(cb)
  o.observe(root, { attributeFilter: ['class'] })
  return () => o.disconnect()
}
const isDark = () => root.classList.contains('dark')

export default function ThemeToggle() {
  const { t } = useTranslation()
  const dark = useSyncExternalStore(subscribe, isDark)
  const toggle = () => {
    localStorage.setItem('theme', dark ? 'light' : 'dark')
    root.classList.toggle('dark', !dark)
  }
  return (
    <Button
      variant="ghost"
      onClick={toggle}
      aria-label={t(dark ? 'theme.toLight' : 'theme.toDark')}
      className="size-11 rounded-full text-hero-foreground transition-colors duration-200 hover:bg-hero-foreground/10 hover:text-hero-foreground active:scale-[0.98] dark:hover:bg-hero-foreground/10"
    >
      {/* key replays the turn each time the icon swaps */}
      <span key={String(dark)} className="animate-in duration-300 fade-in spin-in-90">
        {dark ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
      </span>
    </Button>
  )
}
