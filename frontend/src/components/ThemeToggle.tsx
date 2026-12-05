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
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={t(dark ? 'theme.toLight' : 'theme.toDark')}>
      {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  )
}
