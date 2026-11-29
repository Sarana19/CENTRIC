import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { useLanguage } from "../hooks/useLanguage"

export interface Crumb {
  label: string
  to?: string
}

export default function Breadcrumbs({ items }: Readonly<{ items: readonly Crumb[] }>) {
  const { t } = useLanguage()

  return (
    <nav aria-label={t("common.breadcrumb")}>
      <ol className="flex flex-wrap items-center gap-2 font-label text-caption uppercase tracking-[0.15em] text-muted">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-2">
            {i > 0 && <ChevronRight size={12} className="rtl:rotate-180" />}
            {item.to ? (
              <Link to={item.to} className="transition-colors hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}