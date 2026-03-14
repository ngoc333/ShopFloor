import type { PropsWithChildren, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/utils/cn'

interface ModalProps extends PropsWithChildren {
  open: boolean
  title: string
  description?: string
  actions?: ReactNode
  onClose?: () => void
  className?: string
}

export function Modal({ open, title, description, actions, onClose, className, children }: ModalProps) {
  if (!open) {
    return null
  }

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[rgba(9,5,44,0.58)] p-6">
      <div className={cn('w-full max-w-2xl rounded-[1.5rem] bg-white p-6 shadow-2xl', className)}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-2xl font-semibold text-[var(--color-text-primary)]">{title}</h3>
            {description ? <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{description}</p> : null}
          </div>
          {onClose ? (
            <button
              className="rounded-full border border-[var(--color-border)] px-3 py-1 text-sm font-semibold text-[var(--color-text-secondary)]"
              onClick={onClose}
            >
              x
            </button>
          ) : null}
        </div>

        <div className="mt-6">{children}</div>

        {actions ? <div className="mt-6 flex justify-end gap-3">{actions}</div> : null}
      </div>
    </div>,
    document.body,
  )
}
