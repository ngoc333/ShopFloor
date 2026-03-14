interface AlarmOverlayProps {
  open: boolean
  title: string
  message: string
  code?: string
  onAcknowledge?: () => void
}

export function AlarmOverlay({ open, title, message, code, onAcknowledge }: AlarmOverlayProps) {
  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center bg-[rgba(127,29,29,0.72)] px-6">
      <div className="w-full max-w-3xl rounded-[2rem] border border-white/30 bg-[var(--color-brand-primary)] p-8 text-white shadow-2xl">
        <p className="text-sm uppercase tracking-[0.4em] text-white/70">Alarm</p>
        <h2 className="mt-3 text-5xl font-semibold">{title}</h2>
        <p className="mt-4 text-lg text-white/85">{message}</p>
        {code ? <p className="mt-4 font-[var(--font-led)] text-4xl tracking-[0.18em] text-amber-300">{code}</p> : null}
        {onAcknowledge ? (
          <button
            className="mt-8 rounded-2xl bg-white px-5 py-3 text-base font-semibold text-[var(--color-brand-primary)]"
            onClick={onAcknowledge}
          >
            Acknowledge
          </button>
        ) : null}
      </div>
    </div>
  )
}
