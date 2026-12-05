import { useTranslation } from 'react-i18next'
import { Languages } from 'lucide-react'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { LANGUAGES } from '../i18n'

export default function LanguageSelect() {
  const { t, i18n } = useTranslation()
  return (
    <label className="flex items-center gap-2 text-sm">
      <Languages aria-hidden className="size-4 text-muted-foreground" />
      <span className="sr-only">{t('language.label')}</span>
      <NativeSelect value={i18n.language} onChange={(e) => i18n.changeLanguage(e.target.value)}>
        {LANGUAGES.map((l) => (
          <NativeSelectOption key={l} value={l} lang={l}>
            {t(`language.${l}`)}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </label>
  )
}
