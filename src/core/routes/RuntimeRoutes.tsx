import { Route, Routes } from 'react-router-dom'
import { screenRegistry } from '@/core/screens/screen-registry'
import { ScreenRenderer } from '@/core/screens/ScreenRenderer'
import { NotFoundPage } from '@/shared/components/feedback/NotFoundPage'
import { useScreenDefinitionsQuery } from '@/core/screens/useScreenDefinitionsQuery'
import { useEntryRoutesQuery } from '@/core/entries/useEntryRoutesQuery'
import { LoadingState } from '@/shared/components/feedback/LoadingState'
import { ErrorState } from '@/shared/components/feedback/ErrorState'
import { EntryRouteResolver } from '@/core/routes/EntryRouteResolver'

function normalizeRoutePath(path: string) {
  return path.startsWith('/') ? path.slice(1) : path
}

export function RuntimeRoutes() {
  const screensQuery = useScreenDefinitionsQuery()
  const entriesQuery = useEntryRoutesQuery()

  if (screensQuery.isLoading || entriesQuery.isLoading) {
    return <LoadingState title="Loading Routes" description="Preparing ShopFloor route definitions." />
  }

  if (screensQuery.isError || entriesQuery.isError) {
    return <ErrorState title="Route Metadata Error" description="Unable to load ShopFloor route definitions." />
  }

  const screens = screensQuery.data ?? []
  const entries = entriesQuery.data ?? []

  return (
    <Routes>
      {entries.map((entry) => (
        <Route
          key={entry.path}
          path={normalizeRoutePath(entry.path)}
          element={<EntryRouteResolver entry={entry} />}
        />
      ))}

      {screens.map((screen) => {
        const Component = screenRegistry[screen.screenKey as keyof typeof screenRegistry]

        return (
          <Route
            key={screen.screenKey}
            path={normalizeRoutePath(screen.route)}
            element={<ScreenRenderer screenKey={screen.screenKey} title={screen.title} Component={Component} />}
          />
        )
      })}

      <Route path="not-found" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
