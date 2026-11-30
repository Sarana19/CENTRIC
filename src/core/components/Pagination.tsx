import { ChevronLeft, ChevronRight } from "lucide-react"
import { useLanguage } from "../hooks/useLanguage"

interface PaginationProps {
  readonly page: number
  readonly totalPages: number
  readonly onChange: (page: number) => void
    readonly className?: string
}

function getPageItems(page: number, total: number): (number | null)[] {
  const wanted = [...new Set([1, page - 1, page, page + 1, total])]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b)

  const items: (number | null)[] = []
  wanted.forEach((n, i) => {
    const prev = wanted[i - 1]
    if (prev !== undefined && n - prev > 1) items.push(n - prev === 2 ? n - 1 : null)
    items.push(n)
  })
  return items
}

const BTN = "grid size-10 place-items-center font-label text-label transition-colors"

export default function Pagination({ page, totalPages, onChange, className = "mt-12" }: PaginationProps) {
  const { t } = useLanguage()
  if (totalPages <= 1) return null

  return (
    <nav aria-label={t("common.pagination")} className={` ${className} flex items-center justify-center gap-1`}>
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label={t("common.previous")}
        className={`${BTN} text-ink hover:bg-panel disabled:opacity-30 disabled:hover:bg-transparent`}
      >
        <ChevronLeft size={18} className="rtl:rotate-180" />
      </button>

      {getPageItems(page, totalPages).map((item, i) =>
        item === null ? (
          <span key={`gap-${i}`} className={`${BTN} text-muted`}>
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? "page" : undefined}
            className={`${BTN} ${item === page ? "bg-ink text-white" : "text-ink hover:bg-panel"}`}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        aria-label={t("common.next")}
        className={`${BTN} text-ink hover:bg-panel disabled:opacity-30 disabled:hover:bg-transparent`}
      >
        <ChevronRight size={18} className="rtl:rotate-180" />
      </button>
    </nav>
  )
}