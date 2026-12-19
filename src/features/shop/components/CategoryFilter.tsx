import { useLanguage } from "../../../core/hooks/useLanguage";
import {
  VISIBLE_CATEGORIES,
  type CategorySlug,
} from "../../products/constants/categories";

interface CategoryFilterProps {
  readonly active: CategorySlug | null;
  readonly counts: Readonly<Record<string, number>>;
  readonly total: number;
  readonly onChange: (category: CategorySlug | null) => void;
}

export default function CategoryFilter({
  active,
  counts,
  total,
  onChange,
}: CategoryFilterProps) {
  const { t } = useLanguage();

  const items: { slug: CategorySlug | null; label: string; count: number }[] = [
    { slug: null, label: t("shop.all"), count: total },
    ...VISIBLE_CATEGORIES.map((c) => ({
      slug: c.slug as CategorySlug,
      label: t(c.labelKey),
      count: counts[c.slug] ?? 0,
    })),
  ];

  return (
    <nav className="flex min-w-0 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {items.map((item) => {
        const isActive = item.slug === active;
        return (
          <button
            key={item.slug ?? "all"}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(item.slug)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 font-label text-caption font-bold uppercase tracking-[0.12em] transition-colors ${
              isActive
                ? "bg-ink text-white"
                : "bg-panel text-muted hover:text-ink"
            }`}
          >
            {isActive && <span className="size-1.5 rounded-full bg-primary" />}
            {item.label}
            <span
              className={`grid min-w-5 place-items-center rounded-full px-1.5 text-[10px] ${
                isActive ? "bg-white/20" : "bg-white"
              }`}
            >
              {item.count}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
