import { useTranslation } from 'react-i18next'
import { Languages } from 'lucide-react'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { LANGUAGES } from '../i18n'

export default function LanguageSelect() {
  const { t, i18n } = useTranslation()
  return (
    <label className="flex items-center gap-2">
      <Languages aria-hidden className="size-5 text-hero-muted" />
      <span className="sr-only">{t('language.label')}</span>
      {/* Styled for the dark header block; NativeSelect only takes classes on its wrapper. */}
      <NativeSelect
        className="[&_select]:h-11 [&_select]:cursor-pointer [&_select]:rounded-full [&_select]:border-hero-foreground/25 [&_select]:pl-4 [&_select]:text-base [&_select]:text-hero-foreground [&_select]:transition-colors [&_select]:hover:border-hero-foreground/60 [&_svg]:text-hero-muted"
        value={i18n.language}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
      >
        {LANGUAGES.map((l) => (
          <NativeSelectOption key={l} value={l} lang={l}>
            {t(`language.${l}`)}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </label>
  )
}
