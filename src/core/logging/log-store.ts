import { logDb } from '@/core/logging/log-db'

export type LogLevel = 'info' | 'warn' | 'error'

export interface LogResponsePreview {
  tableCount?: number
  rowCount?: number
  sampleRows?: unknown[]
  value?: unknown
}

export interface LogEntry {
  id: string
  timestampUtc: string
  timestampLocal: string
  level: LogLevel
  appName: 'ShopFloor'
  event?: string
  message: string
  route: string
  deviceId: string
  screenKey?: string
  queryKey?: readonly unknown[]
  context?: Record<string, unknown>
  responsePreview?: LogResponsePreview
}

const MAX_LOGS = 5000

export async function readLogs(): Promise<LogEntry[]> {
  return logDb.logs.orderBy('timestampUtc').reverse().toArray()
}

function formatLocalTimestamp(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

export async function writeLog(entry: Omit<LogEntry, 'id' | 'timestampUtc' | 'timestampLocal' | 'appName'>) {
  const now = new Date()
  const nextEntry: LogEntry = {
    id: crypto.randomUUID(),
    timestampUtc: now.toISOString(),
    timestampLocal: formatLocalTimestamp(now),
    appName: 'ShopFloor',
    ...entry,
  }

  await logDb.transaction('rw', logDb.logs, async () => {
    await logDb.logs.add(nextEntry)

    const total = await logDb.logs.count()
    if (total > MAX_LOGS) {
      const overflow = total - MAX_LOGS
      const oldest = await logDb.logs.orderBy('timestampUtc').limit(overflow).primaryKeys()
      await logDb.logs.bulkDelete(oldest)
    }
  })
}

export async function clearLogs() {
  await logDb.logs.clear()
}
