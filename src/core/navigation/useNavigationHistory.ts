import { useSyncExternalStore } from 'react'
import {
  getNavigationBackStack,
  subscribeNavigationHistory,
} from '@/core/navigation/navigation-history'

export function useNavigationHistory() {
  const stack = useSyncExternalStore(subscribeNavigationHistory, getNavigationBackStack, getNavigationBackStack)

  return {
    stack,
    canGoBack: stack.length > 0,
  }
}
