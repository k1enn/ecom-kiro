import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enAdmin from './locales/en/admin.json'
import enBuy from './locales/en/buy.json'
import enCommon from './locales/en/common.json'
import enStore from './locales/en/store.json'
import viAdmin from './locales/vi/admin.json'
import viBuy from './locales/vi/buy.json'
import viCommon from './locales/vi/common.json'
import viStore from './locales/vi/store.json'

export const LANGUAGES = ['en', 'vi'] as const
const stored = localStorage.getItem('lang')

i18n.use(initReactI18next).init({
  resources: {
    en: { common: enCommon, store: enStore, buy: enBuy, admin: enAdmin },
    vi: { common: viCommon, store: viStore, buy: viBuy, admin: viAdmin },
  },
  // English unless the visitor chose Vietnamese, so tests and first visits are always the same.
  lng: stored === 'vi' ? 'vi' : 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: { escapeValue: false },
})

const apply = (lng: string) => {
  document.documentElement.lang = lng
  localStorage.setItem('lang', lng)
}
apply(i18n.language)
i18n.on('languageChanged', apply)

export default i18n
