import type { ReactNode } from "react"

interface AdminPageHeaderProps {
  readonly eyebrow: string
  readonly title: string
  readonly subtitle?: string
  readonly actions?: ReactNode
}

export default function AdminPageHeader({ eyebrow, title, subtitle, actions }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="flex items-center gap-2 font-label text-caption uppercase tracking-[0.2em] text-muted">
          <span className="size-2 bg-primary" />
          {eyebrow}
        </p>
        <h1 className="mt-2 text-h2">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-body-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  )
}