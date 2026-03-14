interface BuildRouteInput {
  routeTemplate: string
  routeParams?: Record<string, string>
  queryParams?: Record<string, string>
}

export function buildRoute({ routeTemplate, routeParams = {}, queryParams = {} }: BuildRouteInput) {
  let pathname = routeTemplate

  for (const [key, value] of Object.entries(routeParams)) {
    pathname = pathname.replace(`:${key}`, encodeURIComponent(value))
  }

  const searchParams = new URLSearchParams(queryParams)
  const queryString = searchParams.toString()

  return queryString ? `${pathname}?${queryString}` : pathname
}
