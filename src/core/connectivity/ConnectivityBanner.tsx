import { useTranslation } from 'react-i18next'

interface ConnectivityBannerProps {
  isOnline: boolean
}

export function ConnectivityBanner({ isOnline }: ConnectivityBannerProps) {
  const { t } = useTranslation()

  return (
    <div
      className={`border-b px-6 py-2 text-sm font-medium ${
        isOnline
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-amber-200 bg-amber-50 text-amber-700'
      }`}
    >
      {isOnline ? t('common.online') : t('common.offline')}
    </div>
  )
}
