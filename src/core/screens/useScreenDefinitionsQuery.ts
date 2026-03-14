import { useQuery } from '@tanstack/react-query'
import { loadScreens } from '@/core/screens/screen-repository'

export function useScreenDefinitionsQuery() {
  return useQuery({
    queryKey: ['screen', 'definitions', {}],
    queryFn: loadScreens,
    staleTime: Number.POSITIVE_INFINITY,
  })
}
