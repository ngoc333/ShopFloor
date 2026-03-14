import type { PropsWithChildren, ReactNode } from 'react'
import { Modal } from '@/shared/components/overlays/Modal'

interface DetailModalProps extends PropsWithChildren {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  footer?: ReactNode
}

export function DetailModal({ open, title, description, onClose, footer, children }: DetailModalProps) {
  return (
    <Modal open={open} title={title} description={description} onClose={onClose} actions={footer}>
      {children}
    </Modal>
  )
}
