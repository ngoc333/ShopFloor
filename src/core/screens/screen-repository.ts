import screenConfig from '@/core/config/screens.json'
import type { ScreenDefinition, ScreensConfig } from '@/core/screens/screen.types'

const screens = (screenConfig as ScreensConfig).screens.filter((screen) => screen.isActive)

let screenCache: ScreenDefinition[] | null = null

export async function loadScreens() {
  if (screenCache) {
    return screenCache
  }

  screenCache = screens
  return screenCache
}

export function getCachedScreens() {
  return screenCache ?? screens
}

export async function findScreenByKey(screenKey: string) {
  const resolvedScreens = await loadScreens()
  return resolvedScreens.find((screen) => screen.screenKey === screenKey)
}

export function getCachedScreenByKey(screenKey: string) {
  return getCachedScreens().find((screen) => screen.screenKey === screenKey)
}
