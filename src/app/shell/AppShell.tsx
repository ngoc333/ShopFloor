import { Outlet, useLocation } from 'react-router-dom'
import { useDeviceId } from '@/core/device/useDeviceId'
import { useConnectivity } from '@/core/connectivity/useConnectivity'
import { logger } from '@/core/logging/logger'
import { useEffect, useRef } from 'react'
import { AppHeader } from '@/shared/components/layout/AppHeader'
import { ConnectivityBanner } from '@/core/connectivity/ConnectivityBanner'
import { useTranslation } from 'react-i18next'

export function AppShell() {
  const location = useLocation()
  const identity = useDeviceId()
  const { isOnline } = useConnectivity()
  const { t } = useTranslation()
  const previousOnlineRef = useRef(isOnline)
  const isDigitalTwinRoute = location.pathname.startsWith('/digital-twin')
  const isDsfNosRoute = location.pathname.startsWith('/dsf-nos')
  const isLogsRoute = location.pathname.startsWith('/__logs')
  const hideShellChrome = isDigitalTwinRoute || isDsfNosRoute || isLogsRoute

  useEffect(() => {
    if (previousOnlineRef.current === isOnline) {
      return
    }

    logger.info({
      event: isOnline ? 'network.online' : 'network.offline',
      message: isOnline ? 'Network connection restored.' : 'Network connection lost.',
      route: location.pathname + location.search,
      deviceId: identity?.deviceId,
      context: {
        isOnline,
      },
    })

    previousOnlineRef.current = isOnline
  }, [identity?.deviceId, isOnline, location.pathname, location.search])

  return (
    <div className="min-h-screen bg-[var(--color-app-bg)] text-[var(--color-text-primary)]">
      {!hideShellChrome ? (
        <AppHeader
          title={t('header.title')}
          rightContent={
            <div className="text-right text-sm text-white/80">
              <p className="font-medium text-white">{identity?.deviceId ?? 'UNKNOWN-DEVICE'}</p>
              <p>{location.pathname}</p>
            </div>
          }
        />
      ) : null}
      {!hideShellChrome ? <ConnectivityBanner isOnline={isOnline} /> : null}
      <main className="min-h-screen">
        <Outlet />
      </main>
    </div>
  )
}
