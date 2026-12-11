import { Link } from "react-router-dom"
import SafeImage from "../../../../core/components/SafeImage"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { formatPrice } from "../../../../core/utils/formatPrice"
import { ROUTES } from "../../../../app/routes/routes"
import { CATEGORIES } from "../../../products/constants/categories"
import type { Product } from "../../../products/types"
import {
  getCardImage,
  getDefaultPack,
  getStockStatus,
  isProductActive,
} from "../../../products/utils/productHelpers"
import { IMAGE_ASPECT_CLASS } from "../../../../core/constants/images"
interface ProductsTableProps {
  readonly products: readonly Product[]
  readonly onDelete: (product: Product) => void
}

const TH = "px-4 py-3 text-start font-bold"

export default function ProductsTable({ products, onDelete }: ProductsTableProps) {
  const { t, language } = useLanguage()

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[52rem] text-start text-body-sm">
        <thead>
          <tr className="border-b border-line font-label text-caption uppercase tracking-[0.12em] text-muted">
            <th className={TH}>{t("admin.products.table.item")}</th>
            <th className={TH}>{t("admin.products.table.product")}</th>
            <th className={TH}>{t("admin.products.table.category")}</th>
            <th className={TH}>{t("admin.products.table.price")}</th>
            <th className={TH}>{t("admin.products.table.stock")}</th>
            <th className={TH}>{t("admin.products.table.status")}</th>
            <th className={TH}>{t("admin.products.table.actions")}</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {products.map((product) => {
            const name = language === "ar" ? product.nameAr : product.nameEn
            const category = CATEGORIES.find((c) => c.slug === product.category)
            const pack = getDefaultPack(product)
            const stocks = product.packs.map((p) => p.stock)
            const totalStock = stocks.reduce((sum, stock) => sum + stock, 0)
            const stockStatus = getStockStatus(stocks)
            const active = isProductActive(product)

            return (
              <tr key={product.id} className={active ? "" : "bg-panel/60 text-muted"}>
                <td className="px-4 py-3">
                  <SafeImage
                    src={getCardImage(product)}
                    alt={name}
                    className={`${IMAGE_ASPECT_CLASS} w-12 bg-panel object-cover`}
                  />
                </td>
                <td className="px-4 py-3 font-medium text-ink">{name}</td>
                <td className="px-4 py-3">{category ? t(category.labelKey) : "—"}</td>
                <td className="px-4 py-3">
                  <p className="font-label font-bold">{formatPrice(pack.price, language)}</p>
                  <p className="text-caption text-muted">
                    {t("admin.products.packsCount").replace("{{count}}", String(product.packs.length))}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className={stockStatus === "ok" ? "" : "font-bold text-primary"}>
                    {totalStock} {t("admin.products.stockUnit")}
                  </p>
                  {stockStatus === "soldOut" && (
                    <span className="mt-1 inline-block bg-primary/10 px-1.5 py-0.5 font-label text-caption font-bold uppercase text-primary">
                      {t("products.soldOut")}
                    </span>
                  )}
                  {stockStatus === "low" && (
                    <span className="mt-1 inline-block bg-primary/10 px-1.5 py-0.5 font-label text-caption font-bold uppercase text-primary">
                      {t("admin.products.lowStock")}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block px-2 py-1 font-label text-caption font-bold uppercase tracking-wider ${
                      active ? "bg-ink text-white" : "bg-line text-ink"
                    }`}
                  >
                    {active ? t("admin.products.active") : t("admin.products.draft")}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3 font-label text-caption font-bold uppercase tracking-wider">
                    <Link
                      to={ROUTES.adminProductEdit(product.id)}
                      className="text-ink underline-offset-4 hover:text-primary hover:underline"
                    >
                      {t("admin.products.table.edit")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(product)}
                      className="text-muted transition-colors hover:text-primary"
                    >
                      {t("admin.products.table.delete")}
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}