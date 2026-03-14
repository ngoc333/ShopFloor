import { useQuery } from '@tanstack/react-query'
import { getDigitalTwinStatus } from '@/features/digital-twin/digitalTwin.api'

export function useDigitalTwinStatusQuery() {
  return useQuery({
    queryKey: ['digitalTwin', 'status', {}],
    queryFn: getDigitalTwinStatus,
    refetchInterval: 60_000,
  })
}
