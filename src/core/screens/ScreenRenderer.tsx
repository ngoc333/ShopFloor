import { Suspense, type ComponentType } from 'react'
import { ErrorBoundary } from '@/shared/components/feedback/ErrorBoundary'
import { LoadingState } from '@/shared/components/feedback/LoadingState'
import { ErrorState } from '@/shared/components/feedback/ErrorState'

interface ScreenRendererProps {
  screenKey: string
  title: string
  Component?: ComponentType
}

export function ScreenRenderer({ screenKey, title, Component }: ScreenRendererProps) {
  if (!Component) {
    return <ErrorState title="Screen not registered" description={`No component is registered for ${screenKey}.`} />
  }

  return (
    <ErrorBoundary fallback={<ErrorState title="Screen failed to render" description={`Unable to render ${title}.`} />}>
      <Suspense fallback={<LoadingState title={`Loading ${title}`} description="Preparing screen resources." />}>
        <Component />
      </Suspense>
    </ErrorBoundary>
  )
}
