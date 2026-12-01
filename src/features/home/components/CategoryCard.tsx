import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"
import SafeImage from "../../../core/components/SafeImage"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { ROUTES } from "../../../app/routes/routes"
import type { Category } from "../../products/constants/categories"
import { IMAGE_ASPECT_CLASS } from "../../../core/constants/images"
interface CategoryCardProps {
  readonly category: Category
  readonly index: number
}

export default function CategoryCard({ category, index }: CategoryCardProps) {
  const { t } = useLanguage()
  const label = t(category.labelKey)

  return (
    <Link
      to={`${ROUTES.shop}?category=${category.slug}`}
    className={`group relative block ${IMAGE_ASPECT_CLASS} overflow-hidden bg-line`}
    >
      <SafeImage
        src={category.image}
        alt={label}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />

      <span className="absolute start-4 top-4 font-label text-caption text-white/80">
        {String(index).padStart(2, "0")}
      </span>

      <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-white">
        <h3 className="text-h4">{label}</h3>
        <ArrowUpRight
          size={22}
          className="transition-transform duration-300 group-hover:-translate-y-1 rtl:-scale-x-100"
        />
      </div>
    </Link>
  )
}