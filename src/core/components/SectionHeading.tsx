import type { ReactNode } from "react"

interface SectionHeadingProps {
  readonly title: string
  readonly subtitle?: string
  readonly action?: ReactNode
}

export default function SectionHeading({ title, subtitle, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="mb-4 block h-0.5 w-10 bg-primary" />
        <h2>{title}</h2>
        {subtitle && <p className="mt-2 text-body text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}