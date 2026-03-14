import { useLocation, useNavigate } from 'react-router-dom'
import { buildRoute } from '@/core/navigation/build-route'
import type { EntryRouteDefinition } from '@/core/entries/entry-route.types'
import { getCachedScreenByKey } from '@/core/screens/screen-repository'
import { logger } from '@/core/logging/logger'
import { getNavigationBackStack, popNavigationHistory, pushNavigationHistory } from '@/core/navigation/navigation-history'

interface NavigationMeta {
  trigger?: string
  sourceScreenKey?: string
  sourceLabel?: string
}

export function useAppNavigation() {
  const navigate = useNavigate()
  const location = useLocation()

  function buildCurrentHistoryItem(label?: string, screenKey?: string, params?: Record<string, unknown>) {
    return {
      screenKey,
      path: location.pathname + location.search,
      label,
      params,
    }
  }

  function logNavigation(args: {
    action: 'launch' | 'navigate' | 'back'
    trigger?: string
    from: { screenKey?: string; path: string; params?: Record<string, unknown> }
    to: { screenKey?: string; path: string; params?: Record<string, unknown> }
    stackDepth: number
    popped?: { screenKey?: string; path: string; params?: Record<string, unknown> } | null
  }) {
    logger.info({
      event: 'route.changed',
      message: `${args.action} ${args.from.path} -> ${args.to.path}`,
      route: args.to.path,
      screenKey: args.to.screenKey,
      context: args,
    })
  }

  return {
    navigateToEntry(entry: EntryRouteDefinition, meta: NavigationMeta = {}) {
      const screen = getCachedScreenByKey(entry.screenKey)
      if (!screen) {
        logger.warn({
          event: 'route.navigate.invalid-screen',
          message: 'Attempted to navigate to unknown screen from entry route.',
          screenKey: entry.screenKey,
          context: {
            entryPath: entry.path,
          },
        })
        navigate('/not-found')
        return
      }

      const targetPath = buildRoute({
        routeTemplate: screen.route,
        routeParams: entry.routeParams,
        queryParams: entry.queryParams,
      })

      logNavigation({
        action: 'launch',
        trigger: meta.trigger ?? 'entry.route.resolve',
        from: {
          screenKey: meta.sourceScreenKey,
          path: location.pathname + location.search,
        },
        to: {
          screenKey: entry.screenKey,
          path: targetPath,
          params: { ...entry.routeParams, ...entry.queryParams },
        },
        stackDepth: 0,
      })

      navigate(
        targetPath,
        { replace: true },
      )
    },
    navigateToScreen(
      screenKey: string,
      params: { routeParams?: Record<string, string>; queryParams?: Record<string, string> } = {},
      meta: NavigationMeta = {},
    ) {
      const screen = getCachedScreenByKey(screenKey)
      if (!screen) {
        logger.warn({
          event: 'route.navigate.invalid-screen',
          message: 'Attempted to navigate to unknown screen.',
          screenKey,
        })
        navigate('/not-found')
        return
      }

      const targetPath = buildRoute({
        routeTemplate: screen.route,
        routeParams: params.routeParams,
        queryParams: params.queryParams,
      })

      logNavigation({
        action: 'navigate',
        trigger: meta.trigger ?? 'app.navigate',
        from: {
          screenKey: meta.sourceScreenKey,
          path: location.pathname + location.search,
        },
        to: {
          screenKey,
          path: targetPath,
          params: { ...params.routeParams, ...params.queryParams },
        },
        stackDepth: 0,
      })

      navigate(
        targetPath,
      )
    },
    navigateToScreenWithBack(
      screenKey: string,
      params: { routeParams?: Record<string, string>; queryParams?: Record<string, string>; label?: string } = {},
      meta: NavigationMeta = {},
    ) {
      const screen = getCachedScreenByKey(screenKey)
      if (!screen) {
        logger.warn({
          event: 'route.navigate.invalid-screen',
          message: 'Attempted to navigate with back stack to unknown screen.',
          screenKey,
        })
        navigate('/not-found')
        return
      }

      pushNavigationHistory(
        buildCurrentHistoryItem(meta.sourceLabel ?? params.label, meta.sourceScreenKey, {
          path: location.pathname + location.search,
        }),
      )

      const targetPath = buildRoute({
        routeTemplate: screen.route,
        routeParams: params.routeParams,
        queryParams: params.queryParams,
      })

      logNavigation({
        action: 'navigate',
        trigger: meta.trigger ?? 'app.navigate.with-back',
        from: {
          screenKey: meta.sourceScreenKey,
          path: location.pathname + location.search,
        },
        to: {
          screenKey,
          path: targetPath,
          params: { ...params.routeParams, ...params.queryParams },
        },
        stackDepth: getNavigationBackStack().length,
      })

      navigate(
        targetPath,
      )
    },
    goBackFromStack(fallbackPath = '/digital-twin', meta: NavigationMeta = {}) {
      const previous = popNavigationHistory()
      if (!previous) {
        return
      }

      logNavigation({
        action: 'back',
        trigger: meta.trigger ?? 'appHeader.back.click',
        from: {
          screenKey: meta.sourceScreenKey,
          path: location.pathname + location.search,
        },
        to: {
          screenKey: previous.screenKey,
          path: previous.path || fallbackPath,
          params: previous.params,
        },
        popped: previous,
        stackDepth: getNavigationBackStack().length,
      })

      navigate(previous.path || fallbackPath)
    },
  }
}
