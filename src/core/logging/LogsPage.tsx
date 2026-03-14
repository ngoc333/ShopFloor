import { clearLogs, readLogs, type LogEntry } from '@/core/logging/log-store'
import { Card } from '@/shared/components/surfaces/Card'
import { ScreenContainer } from '@/shared/components/layout/ScreenContainer'
import { StatusBadge } from '@/shared/components/feedback/StatusBadge'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

function isApiEvent(event?: string) {
  return Boolean(event?.startsWith('api.'))
}

function splitContext(context?: Record<string, unknown>) {
  if (!context) {
    return { statusTone: null as 'success' | 'danger' | null, restContext: null as Record<string, unknown> | null }
  }

  const { isOnline, ...rest } = context
  const statusTone: 'success' | 'danger' | null = typeof isOnline === 'boolean' ? (isOnline ? 'success' : 'danger') : null
  const restContext = Object.keys(rest).length > 0 ? rest : null

  return { statusTone, restContext }
}

function extractDuration(context?: Record<string, unknown>) {
  return typeof context?.durationMs === 'number' ? context.durationMs : null
}

function matchesSearch(log: LogEntry, searchText: string) {
  if (!searchText.trim()) {
    return true
  }

  const search = searchText.trim().toLowerCase()
  const context = log.context ?? {}

  const values = [
    log.message,
    log.event,
    log.screenKey,
    log.route,
    String(context.dbName ?? ''),
    String(context.procedureName ?? ''),
    String(context.method ?? ''),
  ]

  return values.some((value) => String(value ?? '').toLowerCase().includes(search))
}

export function LogsPage() {
  const [version, setVersion] = useState(0)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [expandedLogIds, setExpandedLogIds] = useState<Record<string, boolean>>({})
  const [eventFilter, setEventFilter] = useState('all')
  const [screenFilter, setScreenFilter] = useState('all')
  const [searchText, setSearchText] = useState('')
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(false)
  const [refreshIntervalSeconds, setRefreshIntervalSeconds] = useState('5')
  const { t } = useTranslation()

  useEffect(() => {
    let mounted = true

    async function load() {
      const nextLogs = await readLogs()
      if (mounted) {
        setLogs(nextLogs)
      }
    }

    void load()

    return () => {
      mounted = false
    }
  }, [version])

  useEffect(() => {
    if (!autoRefreshEnabled) {
      return
    }

    const seconds = Math.max(1, Math.min(300, Number.parseInt(refreshIntervalSeconds, 10) || 5))
    const timer = window.setInterval(() => {
      setVersion((value) => value + 1)
    }, seconds * 1000)

    return () => {
      window.clearInterval(timer)
    }
  }, [autoRefreshEnabled, refreshIntervalSeconds])

  const eventOptions = useMemo(() => ['all', ...new Set(logs.map((log) => log.event).filter(Boolean))], [logs])
  const screenOptions = useMemo(() => ['all', ...new Set(logs.map((log) => log.screenKey).filter(Boolean))], [logs])
  const filteredLogs = useMemo(
    () =>
      logs.filter((log) => {
        const eventMatch =
          eventFilter === 'all' ||
          (eventFilter === 'api.*' ? isApiEvent(log.event) : log.event === eventFilter)
        const screenMatch = screenFilter === 'all' || log.screenKey === screenFilter
        const searchMatch = matchesSearch(log, searchText)
        return eventMatch && screenMatch && searchMatch
      }),
    [eventFilter, logs, screenFilter, searchText],
  )

  function handleExport() {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'shopfloor-logs.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  function toggleExpanded(logId: string) {
    setExpandedLogIds((current) => ({
      ...current,
      [logId]: !current[logId],
    }))
  }

  return (
    <ScreenContainer title={t('logs.title')} subtitle={t('logs.subtitle')}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge tone="info">{t('logs.entries', { count: filteredLogs.length })}</StatusBadge>
          <input
            className="min-w-[240px] rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-[var(--color-text-primary)]"
            placeholder="Search logs"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
          <select
            className="rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-[var(--color-text-primary)]"
            value={eventFilter}
            onChange={(event) => setEventFilter(event.target.value)}
          >
            {['all', 'api.*', ...eventOptions.filter((item) => item !== 'all')].filter((item, index, array) => array.indexOf(item) === index).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            className="rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-[var(--color-text-primary)]"
            value={screenFilter}
            onChange={(event) => setScreenFilter(event.target.value)}
          >
            {screenOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-[var(--color-text-primary)]">
            <input
              type="checkbox"
              checked={autoRefreshEnabled}
              onChange={(event) => setAutoRefreshEnabled(event.target.checked)}
            />
            Auto refresh
          </label>
          <input
            type="number"
            min={1}
            max={300}
            className="w-[96px] rounded-xl border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-[var(--color-text-primary)]"
            value={refreshIntervalSeconds}
            onChange={(event) => setRefreshIntervalSeconds(event.target.value)}
          />
          <span className="text-sm text-[var(--color-text-secondary)]">seconds</span>
        </div>
        <div className="flex gap-3">
          <button
            className="rounded-xl border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-text-primary)]"
            onClick={handleExport}
          >
            {t('common.exportLogs')}
          </button>
          <button
            className="rounded-xl bg-[var(--color-brand-primary)] px-4 py-2 text-sm font-semibold text-white"
            onClick={async () => {
              await clearLogs()
              setVersion((value) => value + 1)
            }}
          >
            {t('common.clearLogs')}
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredLogs.length === 0 ? <Card>{t('logs.empty')}</Card> : null}
        {filteredLogs.map((log) => {
          const { statusTone, restContext } = splitContext(log.context)
          const durationMs = extractDuration(log.context)
          const apiEvent = isApiEvent(log.event)
          const isExpanded = Boolean(expandedLogIds[log.id])

          return (
            <Card key={`${log.id}-${version}`}>
              <div className="flex items-start justify-between gap-4 text-sm">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-[var(--color-text-primary)]">{log.message}</p>
                    {log.event ? <StatusBadge tone="info">{log.event}</StatusBadge> : null}
                    {log.screenKey ? <StatusBadge tone="warning">{log.screenKey}</StatusBadge> : null}
                    {statusTone ? <StatusBadge tone={statusTone}>&nbsp;</StatusBadge> : null}
                    {durationMs !== null ? <StatusBadge tone={durationMs > 3000 ? 'danger' : durationMs > 1000 ? 'warning' : 'success'}>{durationMs} ms</StatusBadge> : null}
                  </div>
                  <p className="mt-1 text-[var(--color-text-secondary)]">{log.timestampLocal}</p>
                  <p className="mt-1 text-[var(--color-text-secondary)]">{log.route}</p>
                  {apiEvent ? (
                    <div className="mt-3 grid gap-2 md:grid-cols-4">
                      <div className="rounded-2xl bg-[var(--color-surface-muted)] p-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-text-secondary)]">Method</p>
                        <p className="mt-1 font-semibold text-[var(--color-text-primary)]">{String(log.context?.method ?? '-')}</p>
                      </div>
                      <div className="rounded-2xl bg-[var(--color-surface-muted)] p-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-text-secondary)]">Procedure</p>
                        <p className="mt-1 font-semibold text-[var(--color-text-primary)]">{String(log.context?.procedureName ?? '-')}</p>
                      </div>
                      <div className="rounded-2xl bg-[var(--color-surface-muted)] p-3">
                        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-text-secondary)]">DB</p>
                        <p className="mt-1 font-semibold text-[var(--color-text-primary)]">{String(log.context?.dbName ?? '-')}</p>
                      </div>
                      <button
                        className="rounded-2xl border border-[var(--color-border)] bg-white p-3 text-left"
                        onClick={() => toggleExpanded(log.id)}
                      >
                        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-text-secondary)]">Detail</p>
                        <p className="mt-1 font-semibold text-[var(--color-text-primary)]">{isExpanded ? 'Hide detail' : 'View detail'}</p>
                      </button>
                    </div>
                  ) : null}
                  {log.queryKey ? (
                    <pre className="mt-3 overflow-auto rounded-2xl bg-[var(--color-surface-muted)] p-3 text-xs text-[var(--color-text-secondary)]">
                      {JSON.stringify(log.queryKey, null, 2)}
                    </pre>
                  ) : null}
                  {isExpanded && log.responsePreview ? (
                    <pre className="mt-3 overflow-auto rounded-2xl bg-[var(--color-surface-muted)] p-3 text-xs text-[var(--color-text-secondary)]">
                      {JSON.stringify(log.responsePreview, null, 2)}
                    </pre>
                  ) : null}
                  {restContext ? (
                    <pre className="mt-3 overflow-auto rounded-2xl bg-[var(--color-surface-muted)] p-3 text-xs text-[var(--color-text-secondary)]">
                      {JSON.stringify(restContext, null, 2)}
                    </pre>
                  ) : null}
                </div>
                <StatusBadge tone={log.level === 'error' ? 'danger' : log.level === 'warn' ? 'warning' : 'info'}>
                  {log.level}
                </StatusBadge>
              </div>
            </Card>
          )
        })}
      </div>
    </ScreenContainer>
  )
}
