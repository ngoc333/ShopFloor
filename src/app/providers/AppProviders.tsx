import type { PropsWithChildren } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { queryClient } from '@/core/query/query-client'
import { ErrorBoundary } from '@/shared/components/feedback/ErrorBoundary'
import { ErrorState } from '@/shared/components/feedback/ErrorState'

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <ErrorBoundary fallback={<ErrorState title="Application Error" description="ShopFloor encountered an unexpected runtime error." />}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>{children}</BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
