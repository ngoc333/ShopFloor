import { apiConfig } from '@/core/api/api-config'
import { logger } from '@/core/logging/logger'

function summarizeResponse(value: unknown) {
  if (Array.isArray(value)) {
    return {
      tableCount: 1,
      rowCount: value.length,
      sampleRows: value.slice(0, 10),
    }
  }

  if (!value || typeof value !== 'object') {
    return {
      value,
    }
  }

  const arrays = Object.values(value).filter(Array.isArray)
  if (arrays.length > 0) {
    const primaryRows = arrays.flatMap((item) => item as unknown[])

    return {
      tableCount: arrays.length,
      rowCount: primaryRows.length,
      sampleRows: primaryRows.slice(0, 10),
    }
  }

  return {
    value,
  }
}

export class ApiRequestError extends Error {
  public readonly status?: number
  public readonly details?: string

  constructor(
    message: string,
    status?: number,
    details?: string,
  ) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.details = details
  }
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number
  logMeta?: {
    eventBase?: string
    screenKey?: string
    context?: Record<string, unknown>
  }
}

export async function requestJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), options.timeoutMs ?? apiConfig.timeoutMs)
  const startedAt = performance.now()
  const url = new URL(path, apiConfig.baseUrl)

  logger.info({
    event: `${options.logMeta?.eventBase ?? 'api.request'}.started`,
    message: `Request started: ${options.method ?? 'GET'} ${path}`,
    route: window.location.pathname + window.location.search,
    screenKey: options.logMeta?.screenKey,
    context: {
      method: options.method ?? 'GET',
      path,
      url: url.toString(),
      ...options.logMeta?.context,
    },
  })

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      const body = await response.text()
      logger.error({
        event: `${options.logMeta?.eventBase ?? 'api.request'}.failed`,
        message: `Request failed: ${options.method ?? 'GET'} ${path}`,
        route: window.location.pathname + window.location.search,
        screenKey: options.logMeta?.screenKey,
        context: {
          method: options.method ?? 'GET',
          path,
          url: url.toString(),
          status: response.status,
          durationMs: Math.round(performance.now() - startedAt),
          responseBody: body,
          ...options.logMeta?.context,
        },
      })
      throw new ApiRequestError(`HTTP ${response.status}: ${body || response.statusText}`, response.status, body)
    }

    const json = (await response.json()) as T

    logger.info({
      event: `${options.logMeta?.eventBase ?? 'api.request'}.succeeded`,
      message: `Request succeeded: ${options.method ?? 'GET'} ${path}`,
      route: window.location.pathname + window.location.search,
      screenKey: options.logMeta?.screenKey,
      context: {
        method: options.method ?? 'GET',
        path,
        url: url.toString(),
        status: response.status,
        durationMs: Math.round(performance.now() - startedAt),
        ...options.logMeta?.context,
      },
      responsePreview: summarizeResponse(json),
    })

    return json
  } catch (error) {
    if (!(error instanceof ApiRequestError)) {
      logger.error({
        event: `${options.logMeta?.eventBase ?? 'api.request'}.failed`,
        message: `Request threw error: ${options.method ?? 'GET'} ${path}`,
        route: window.location.pathname + window.location.search,
        screenKey: options.logMeta?.screenKey,
        context: {
          method: options.method ?? 'GET',
          path,
          url: url.toString(),
          durationMs: Math.round(performance.now() - startedAt),
          error: error instanceof Error ? error.message : 'Unknown error',
          ...options.logMeta?.context,
        },
      })
    }

    throw error
  } finally {
    window.clearTimeout(timeout)
  }
}
