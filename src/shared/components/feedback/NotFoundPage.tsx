import { ErrorState } from '@/shared/components/feedback/ErrorState'
import { useTranslation } from 'react-i18next'

export function NotFoundPage() {
  const { t } = useTranslation()

  return <ErrorState title={t('feedback.notFoundTitle')} description={t('feedback.notFoundDescription')} />
}
