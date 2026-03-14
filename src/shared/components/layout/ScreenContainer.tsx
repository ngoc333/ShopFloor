import type { PropsWithChildren } from 'react'

interface ScreenContainerProps extends PropsWithChildren {
  title: string
  subtitle?: string
}

export function ScreenContainer({ title, subtitle, children }: ScreenContainerProps) {
  return (
    <section className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-6 py-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-4xl font-semibold tracking-tight text-[var(--color-text-primary)]">{title}</h2>
        {subtitle ? <p className="text-base text-[var(--color-text-secondary)]">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  )
}
