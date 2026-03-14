import { useQuery } from '@tanstack/react-query'
import { getDsfNosBoard } from '@/features/dsf-nos/dsfNos.api'

export function useDsfNosBoardQuery(lineCode: string, lineName: string) {
  return useQuery({
    queryKey: ['dsfNos', 'board', { lineCode, lineName }],
    queryFn: () => getDsfNosBoard(lineCode, lineName),
    enabled: Boolean(lineCode),
    refetchInterval: 30_000,
  })
}
