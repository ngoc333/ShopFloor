import { useQuery } from '@tanstack/react-query'
import { loadEntryRoutes } from '@/core/entries/entry-route-repository'

export function useEntryRoutesQuery() {
  return useQuery({
    queryKey: ['entry-routes', 'definitions', {}],
    queryFn: loadEntryRoutes,
    staleTime: Number.POSITIVE_INFINITY,
  })
}
