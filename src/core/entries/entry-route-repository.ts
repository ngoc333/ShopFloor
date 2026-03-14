import entryConfig from '@/core/config/entries.json'
import type { EntryRouteDefinition, EntryRoutesConfig } from '@/core/entries/entry-route.types'

const entries = (entryConfig as EntryRoutesConfig).entries

let entryCache: EntryRouteDefinition[] | null = null

export async function loadEntryRoutes() {
  if (entryCache) {
    return entryCache
  }

  entryCache = entries
  return entryCache
}

export function getCachedEntryRoutes() {
  return entryCache ?? entries
}

export async function findEntryRouteByPath(path: string) {
  const resolvedEntries = await loadEntryRoutes()
  return resolvedEntries.find((entry) => entry.path === path)
}

export function getCachedEntryRouteByPath(path: string) {
  return getCachedEntryRoutes().find((entry) => entry.path === path)
}
