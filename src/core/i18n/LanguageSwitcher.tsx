import { useTranslation } from 'react-i18next'

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation()

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="text-white/70">{t('common.language')}</span>
      <div className="rounded-full bg-white/10 p-1">
        {[
          { key: 'vi', label: 'VI' },
          { key: 'en', label: 'EN' },
        ].map((item) => (
          <button
            key={item.key}
            className={`rounded-full px-3 py-1 font-semibold transition ${
              i18n.language === item.key ? 'bg-white text-[var(--color-brand-primary)]' : 'text-white/75'
            }`}
            onClick={() => void i18n.changeLanguage(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}
