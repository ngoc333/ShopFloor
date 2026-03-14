export interface EntryRouteDefinition {
  path: string
  screenKey: string
  routeParams: Record<string, string>
  queryParams: Record<string, string>
}

export interface EntryRoutesConfig {
  entries: EntryRouteDefinition[]
}
