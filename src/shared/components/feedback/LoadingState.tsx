import { ScreenContainer } from '@/shared/components/layout/ScreenContainer'

interface LoadingStateProps {
  title: string
  description: string
}

export function LoadingState({ title, description }: LoadingStateProps) {
  return (
    <ScreenContainer title={title} subtitle={description}>
      <div className="rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-sm">
        <div className="h-2 w-40 animate-pulse rounded-full bg-[var(--color-brand-primary)]/20" />
      </div>
    </ScreenContainer>
  )
}
