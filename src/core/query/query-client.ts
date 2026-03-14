import { QueryClient } from '@tanstack/react-query'
import { logger } from '@/core/logging/logger'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry(failureCount, error) {
        const shouldRetry = failureCount < 2
        if (!shouldRetry) {
          logger.error({
            message: 'Query failed after retries.',
            context: {
              error: error instanceof Error ? error.message : 'Unknown error',
            },
          })
        }

        return shouldRetry
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      staleTime: 30_000,
    },
  },
})
