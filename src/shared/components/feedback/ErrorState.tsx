import { ScreenContainer } from '@/shared/components/layout/ScreenContainer'

interface ErrorStateProps {
  title: string
  description: string
}

export function ErrorState({ title, description }: ErrorStateProps) {
  return (
    <ScreenContainer title={title} subtitle={description}>
      <div className="rounded-3xl border border-[var(--color-danger)]/20 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-[var(--color-danger)]">{description}</p>
      </div>
    </ScreenContainer>
  )
}
