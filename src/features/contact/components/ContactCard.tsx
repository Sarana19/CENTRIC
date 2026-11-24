import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

interface ContactCardProps {
  readonly icon: LucideIcon
  readonly label: string
  readonly title: string
  readonly value?: string
  readonly valueHref?: string
  readonly valueLtr?: boolean
  readonly description?: string
  readonly hint?: string
  readonly highlight?: boolean
  readonly children?: ReactNode
}

export default function ContactCard({
  icon: Icon,
  label,
  title,
  value,
  valueHref,
  valueLtr = false,
  description,
  hint,
  highlight = false,
  children,
}: ContactCardProps) {
  const valueText = valueLtr ? (
    <span dir="ltr" className="inline-block">
      {value}
    </span>
  ) : (
    value
  )

  return (
    <article className="relative h-full bg-panel p-5">
      <Icon size={22} className="absolute end-5 top-5 text-muted" />

      <p
        className={`font-label text-caption font-bold uppercase tracking-[0.2em] ${
          highlight ? "text-primary" : "text-muted"
        }`}
      >
        {label}
      </p>

      <h2 className="mt-1.5 pe-10 text-body-lg uppercase">{title}</h2>

      {value && (
        <p className="mt-2 font-heading text-body-lg">
          {valueHref ? (
            <a
              href={valueHref}
              target={valueHref.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="transition-colors hover:text-primary"
            >
              {valueText}
            </a>
          ) : (
            valueText
          )}
        </p>
      )}

      {description && <p className="mt-2 text-body-sm text-ink">{description}</p>}
      {hint && <p className="mt-1 text-body-sm text-muted">{hint}</p>}
      {children && <div className="mt-4">{children}</div>}
    </article>
  )
}