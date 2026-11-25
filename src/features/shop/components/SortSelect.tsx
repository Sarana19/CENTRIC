import { ArrowUpDown, ChevronDown } from "lucide-react"
import { useLanguage } from "../../../core/hooks/useLanguage"
import {
  SORT_LABEL_KEYS,
  SORT_OPTIONS,
  type SortOption,
} from "../../products/constants/sortOptions"
interface SortSelectProps {
  readonly value: SortOption
  readonly onChange: (value: SortOption) => void
}

export default function SortSelect({ value, onChange }: SortSelectProps) {
  const { t } = useLanguage()

  return (
    <label className="relative flex shrink-0 items-center rounded-lg bg-panel">
      <ArrowUpDown size={14} className="pointer-events-none absolute start-3 text-muted" />
      <span className="ps-9 font-label text-caption uppercase tracking-wider text-muted">
        {t("shop.sort.label")}
      </span>
      <select
        value={value}
        onChange={(e) => {
          const next = SORT_OPTIONS.find((option) => option === e.target.value)
          if (next) onChange(next)
        }}
        className="appearance-none bg-transparent py-2.5 pe-8 ps-2 font-label text-caption font-bold uppercase tracking-wider text-ink outline-none"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {t(SORT_LABEL_KEYS[option])}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute end-3 text-muted" />
    </label>
  )
}