import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { logger } from '@/core/logging/logger'
import { requestCloseBrowser, requestToggleBrowserMode } from '@/core/agent/shopfloor-run-client'
import { useNavigationHistory } from '@/core/navigation/useNavigationHistory'
import { useAppNavigation } from '@/core/navigation/useAppNavigation'

function formatClock(now: Date) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')

  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}:${seconds}`,
  }
}
// test commit
function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

interface AppHeaderProps {
  title: string
  showBack?: boolean
  showLanguage?: boolean
  onBack?: () => void
  onTitleDoubleClick?: () => void
  onClockDoubleClick?: () => void
  rightContent?: ReactNode
  backFallbackPath?: string
}

export function AppHeader({
  title,
  showBack,
  showLanguage = true,
  onBack,
  onTitleDoubleClick,
  onClockDoubleClick,
  rightContent,
  backFallbackPath = '/digital-twin',
}: AppHeaderProps) {
  const { i18n } = useTranslation()
  const [now, setNow] = useState(() => new Date())
  const { canGoBack } = useNavigationHistory()
  const navigation = useAppNavigation()

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const clock = useMemo(() => formatClock(now), [now])

  function handleBack() {
    if (onBack) {
      onBack()
      return
    }

    navigation.goBackFromStack(backFallbackPath, {
      trigger: 'appHeader.back.click',
    })
  }

  async function handleClockDoubleClick() {
    if (onClockDoubleClick) {
      onClockDoubleClick()
      return
    }

    logger.warn({
      message: 'AppHeader close-browser requested from header clock.',
    })

    try {
      await requestCloseBrowser()
    } catch (error) {
      logger.error({
        message: 'AppHeader close-browser request failed.',
        context: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      })
    }
  }

  async function handleTitleDoubleClick() {
    if (onTitleDoubleClick) {
      onTitleDoubleClick()
      return
    }

    logger.warn({
      message: 'AppHeader toggle-browser-mode requested from title.',
    })

    try {
      await requestToggleBrowserMode()
    } catch (error) {
      logger.error({
        message: 'AppHeader toggle-browser-mode request failed.',
        context: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      })
    }
  }

  const shouldShowBack = showBack ?? canGoBack

  return (
    <header className="bg-[#0f005f] px-[10px] pr-[18px] text-white shadow-lg">
      <div className="grid h-[72px] grid-cols-[1fr_auto_auto] items-center gap-4">
        <button
          className="min-w-0 pr-6 text-left"
          onDoubleClick={() => void handleTitleDoubleClick()}
          title="Double click title action"
        >
          <h1 className="truncate text-5xl font-bold tracking-tight text-white">{title}</h1>
        </button>

        <div className="flex items-center gap-4">
          {rightContent}
          {showLanguage ? (
            <div className="rounded-[14px] bg-[#12215E] px-3 py-2">
              <div className="flex items-center gap-2">
                {[
                  { key: 'vi', label: 'VI' },
                  { key: 'en', label: 'EN' },
                ].map((item) => {
                  const active = i18n.language === item.key

                  return (
                    <button
                      key={item.key}
                      className={`h-9 min-w-[54px] rounded-md border-2 px-3 text-sm font-bold transition ${
                        active
                          ? 'border-white bg-white text-[#0f005f]'
                          : 'border-transparent bg-white/10 text-white/80'
                      }`}
                      onClick={() => void i18n.changeLanguage(item.key)}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-[18px]">
          {shouldShowBack ? (
            <button
              className="flex h-[52px] w-[52px] items-center justify-center rounded-full border border-white/25 bg-white/8 text-white transition hover:bg-white/14"
              onClick={handleBack}
              aria-label="Back"
              title="Back"
            >
              <BackIcon />
            </button>
          ) : null}

          <button
            className="min-w-[220px] text-right leading-none text-white"
            onDoubleClick={() => void handleClockDoubleClick()}
            title="Double click clock action"
          >
            <div className="text-[22px] font-bold tracking-tight">{clock.date}</div>
            <div className="mt-1 text-[22px] font-bold tracking-tight">{clock.time}</div>
          </button>
        </div>
      </div>
    </header>
  )
}
