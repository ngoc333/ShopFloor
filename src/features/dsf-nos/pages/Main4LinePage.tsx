import { useParams, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { AppHeader } from '@/shared/components/layout/AppHeader'
import { ScreenContainer } from '@/shared/components/layout/ScreenContainer'
import { Card } from '@/shared/components/surfaces/Card'
import { StatusBadge } from '@/shared/components/feedback/StatusBadge'
import { useDsfNosBoardQuery } from '@/features/dsf-nos/dsfNos.hooks'
import { LoadingState } from '@/shared/components/feedback/LoadingState'
import { useTranslation } from 'react-i18next'
import { ErrorState } from '@/shared/components/feedback/ErrorState'
import { DetailModal } from '@/shared/components/overlays/DetailModal'

export default function Main4LinePage() {
  const { lineCode = '000' } = useParams()
  const [searchParams] = useSearchParams()
  const [isModelModalOpen, setIsModelModalOpen] = useState(false)
  const lineName = searchParams.get('lineName') ?? lineCode
  const boardQuery = useDsfNosBoardQuery(lineCode, lineName)
  const { t } = useTranslation()

  if (boardQuery.isLoading) {
    return <LoadingState title={t('dsfNos.title', { lineName })} description={t('dsfNos.subtitle', { lineCode })} />
  }

  if (boardQuery.isError) {
    return <ErrorState title={t('dsfNos.title', { lineName })} description={boardQuery.error.message} />
  }

  const data = boardQuery.data
  if (!data) {
    return null
  }

  return (
    <>
      <AppHeader
        title={t('dsfNos.title', { lineName })}
        backFallbackPath="/digital-twin"
      />
      <ScreenContainer title={t('dsfNos.title', { lineName })} subtitle={t('dsfNos.subtitle', { lineCode })}>
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--color-text-secondary)]">{t('dsfNos.models')}</p>
              <h3 className="text-xl font-semibold text-[var(--color-text-primary)]">{data.models.length} active mini lines</h3>
            </div>
            <button
              className="rounded-xl border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-text-primary)]"
              onClick={() => setIsModelModalOpen(true)}
            >
              {t('dsfNos.viewModels')}
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {data.models.map((model) => (
              <div key={model.miniLineCode} className="rounded-2xl bg-[var(--color-surface-muted)] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-text-secondary)]">
                  {t('dsfNos.miniLine', { line: model.miniLineCode })}
                </p>
                <p className="mt-2 text-base font-semibold text-[var(--color-text-primary)]">{model.modelName}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <p className="text-sm text-[var(--color-text-secondary)]">Line Snapshot</p>
          <p className="font-[var(--font-kpi)] text-5xl font-semibold text-[var(--color-brand-primary)]">{data.metrics[3]?.value ?? '0%'}</p>
          <p className="text-sm text-[var(--color-text-secondary)]">{data.metrics[3]?.label ?? 'Rate'}</p>
          <StatusBadge tone={data.metrics[3]?.tone ?? 'info'}>
            {data.metrics[3]?.tone === 'warning' ? t('dsfNos.alert') : t('dsfNos.live')}
          </StatusBadge>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {data.metrics.map((item) => (
          <Card key={item.key} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">{item.label}</h3>
              <StatusBadge tone={item.tone}>{item.tone === 'warning' ? t('dsfNos.alert') : t('dsfNos.live')}</StatusBadge>
            </div>
            <p className="font-[var(--font-led)] text-5xl tracking-[0.12em] text-[var(--color-brand-primary)]">
              {item.value}
            </p>
          </Card>
        ))}
      </div>

      <DetailModal
        open={isModelModalOpen}
        title={t('dsfNos.models')}
        description={`${lineCode} / ${lineName}`}
        onClose={() => setIsModelModalOpen(false)}
        footer={
          <button
            className="rounded-xl bg-[var(--color-brand-primary)] px-4 py-2 text-sm font-semibold text-white"
            onClick={() => setIsModelModalOpen(false)}
          >
            {t('dsfNos.close')}
          </button>
        }
      >
        <div className="grid gap-3">
          {data.models.map((model) => (
            <div key={model.miniLineCode} className="rounded-2xl border border-[var(--color-border)] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-text-secondary)]">
                {t('dsfNos.miniLine', { line: model.miniLineCode })}
              </p>
              <p className="mt-2 text-base font-semibold text-[var(--color-text-primary)]">{model.modelName}</p>
            </div>
          ))}
        </div>
      </DetailModal>
      </ScreenContainer>
    </>
  )
}
