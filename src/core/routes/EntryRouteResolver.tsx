import { useEffect } from 'react'
import type { EntryRouteDefinition } from '@/core/entries/entry-route.types'
import { useAppNavigation } from '@/core/navigation/useAppNavigation'
import { LoadingState } from '@/shared/components/feedback/LoadingState'
import { logger } from '@/core/logging/logger'

interface EntryRouteResolverProps {
  entry: EntryRouteDefinition
}

export function EntryRouteResolver({ entry }: EntryRouteResolverProps) {
  const navigation = useAppNavigation()

  useEffect(() => {
    logger.info({
      event: 'entry.resolve',
      message: `Entry route resolved for ${entry.path}`,
      route: entry.path,
      screenKey: entry.screenKey,
      context: {
        entryPath: entry.path,
        routeParams: entry.routeParams,
        queryParams: entry.queryParams,
      },
    })

    navigation.navigateToEntry(entry, {
      trigger: 'entry.route.resolve',
      sourceLabel: 'Entry Route',
    })
  }, [entry, navigation])

  return <LoadingState title="Loading Screen" description="Resolving configured entry route." />
}
