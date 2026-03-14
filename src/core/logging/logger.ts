import { type LogResponsePreview, writeLog } from '@/core/logging/log-store'
import { getStoredDeviceId } from '@/core/device/device-service'

interface BasePayload {
  event?: string
  message: string
  route?: string
  deviceId?: string
  screenKey?: string
  queryKey?: readonly unknown[]
  context?: Record<string, unknown>
  responsePreview?: LogResponsePreview
}

function createLogger(level: 'info' | 'warn' | 'error') {
  return ({
    event,
    message,
    route = window.location.pathname + window.location.search,
    deviceId = getStoredDeviceId(),
    screenKey,
    queryKey,
    context,
    responsePreview,
  }: BasePayload) => {
    const payload = {
      level,
      event,
      message,
      route,
      deviceId,
      screenKey,
      queryKey,
      context,
      responsePreview,
    }

    if (level === 'error') {
      console.error('[ShopFloor]', payload)
    } else if (level === 'warn') {
      console.warn('[ShopFloor]', payload)
    } else {
      console.info('[ShopFloor]', payload)
    }

    void writeLog({
      ...payload,
    })
  }
}

export const logger = {
  info: createLogger('info'),
  warn: createLogger('warn'),
  error: createLogger('error'),
}
