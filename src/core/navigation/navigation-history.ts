export interface NavigationHistoryItem {
  screenKey?: string
  path: string
  label?: string
  params?: Record<string, unknown>
}

const STORAGE_KEY = 'shopfloor.navigation.backstack'

const listeners = new Set<() => void>()
let cachedStack: NavigationHistoryItem[] | null = null

function readRaw(): NavigationHistoryItem[] {
  if (cachedStack) {
    return cachedStack
  }

  const raw = sessionStorage.getItem(STORAGE_KEY)
  if (!raw) {
    cachedStack = []
    return cachedStack
  }

  try {
    const parsed = JSON.parse(raw) as NavigationHistoryItem[]
    cachedStack = Array.isArray(parsed) ? parsed : []
    return cachedStack
  } catch {
    cachedStack = []
    return cachedStack
  }
}

function writeRaw(items: NavigationHistoryItem[]) {
  cachedStack = items
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  listeners.forEach((listener) => listener())
}

export function getNavigationBackStack() {
  return readRaw()
}

export function canGoBackFromStack() {
  return getNavigationBackStack().length > 0
}

export function pushNavigationHistory(item: NavigationHistoryItem) {
  const current = readRaw()
  const last = current.at(-1)

  if (last?.path === item.path) {
    return
  }

  writeRaw([...current, item])
}

export function popNavigationHistory() {
  const current = readRaw()
  const item = current.at(-1)

  if (!item) {
    return null
  }

  writeRaw(current.slice(0, -1))
  return item
}

export function clearNavigationHistory() {
  cachedStack = []
  sessionStorage.removeItem(STORAGE_KEY)
  listeners.forEach((listener) => listener())
}

export function subscribeNavigationHistory(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
