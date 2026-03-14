import { lazy } from 'react'

export const screenRegistry = {
  'digitalTwin.overview': lazy(() => import('@/features/digital-twin/pages/OverviewPage')),
  'dsfNos.main4Line': lazy(() => import('@/features/dsf-nos/pages/Main4LinePage')),
} as const

export type RegisteredScreenKey = keyof typeof screenRegistry
