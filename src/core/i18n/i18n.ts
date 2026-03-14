import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '@/core/i18n/locales/en.json'
import vi from '@/core/i18n/locales/vi.json'

const STORAGE_KEY = 'shopfloor.language'
const savedLanguage = localStorage.getItem(STORAGE_KEY) ?? 'vi'

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    vi: { translation: vi },
  },
  lng: savedLanguage,
  fallbackLng: 'vi',
  interpolation: {
    escapeValue: false,
  },
})

i18n.on('languageChanged', (language) => {
  localStorage.setItem(STORAGE_KEY, language)
})

export { i18n }
