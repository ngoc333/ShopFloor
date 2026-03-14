import type { PropsWithChildren } from 'react'
import { cn } from '@/shared/utils/cn'

interface StatusBadgeProps extends PropsWithChildren {
  tone: 'info' | 'success' | 'warning' | 'danger'
}

const toneClasses = {
  info: 'bg-sky-100 text-sky-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-rose-100 text-rose-700',
}

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span className={cn('inline-flex rounded-full px-3 py-1 text-xs font-semibold', toneClasses[tone])}>
      {children}
    </span>
  )
}
