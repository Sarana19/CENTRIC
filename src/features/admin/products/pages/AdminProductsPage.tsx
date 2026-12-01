import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import DebouncedSearchInput from "../../../../core/components/DebouncedSearchInput"
import ErrorState from "../../../../core/components/ErrorState"
import Pagination from "../../../../core/components/Pagination"
import { BTN_OUTLINE, BTN_PRIMARY } from "../../../../core/constants/styles"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { ROUTES } from "../../../../app/routes/routes"
import type { Product } from "../../../products/types"
import { isProductActive } from "../../../products/utils/productHelpers"
import AdminPageHeader from "../../shared/components/AdminPageHeader"
import AdminTableSkeleton from "../../shared/components/AdminTableSkeleton"
import ProductsTable from "../components/ProductsTable"
import { useAdminProducts } from "../hooks/useAdminProducts"
import { useDeleteProduct } from "../hooks/useDeleteProduct"

type Tab = "all" | "active" | "draft"
const TABS: Tab[] = ["all", "active", "draft"]
const PAGE_SIZE = 8

export default function AdminProductsPage() {
  const { t, language } = useLanguage()
  const { data, isLoading, isError, error, refetch } = useAdminProducts()
  const remove = useDeleteProduct()

  const [tab, setTab] = useState<Tab>("all")
  const [search, setSearch] = useState("")
  const [searchKey, setSearchKey] = useState(0)
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState<Product | null>(null)

  const all = useMemo(() => data ?? [], [data])

  const counts = useMemo(
    () => ({
      all: all.length,
      active: all.filter(isProductActive).length,
      draft: all.filter((product) => !isProductActive(product)).length,
    }),
    [all]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return all.filter((product) => {
      if (tab === "active" && !isProductActive(product)) return false
      if (tab === "draft" && isProductActive(product)) return false
      if (!q) return true
      return product.nameEn.toLowerCase().includes(q) || product.nameAr.includes(q)
    })
  }, [all, tab, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const visible = filtered.slice(start, start + PAGE_SIZE)

  function handleReset() {
    setTab("all")
    setSearch("")
    setSearchKey((key) => key + 1)
    setPage(1)
  }

  function renderContent() {
    if (isLoading) return <AdminTableSkeleton rows={8} />
    if (isError) return <div className="p-6"><ErrorState error={error} onRetry={() => refetch()} /></div>

    if (visible.length === 0) {
      return (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
          <p className="text-body text-muted">{t("admin.products.empty")}</p>
          <button type="button" onClick={handleReset} className={BTN_OUTLINE}>
            {t("admin.products.clearFilters")}
          </button>
        </div>
      )
    }

    return <ProductsTable products={visible} onDelete={setToDelete} />
  }

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow={t("admin.products.eyebrow")}
        title={t("admin.products.title")}
        subtitle={t("admin.products.subtitle")}
        actions={
          <Link to={ROUTES.adminProductNew} className={`${BTN_PRIMARY} gap-2`}>
            <Plus size={16} />
            {t("admin.products.add")}
          </Link>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav className="flex gap-1">
          {TABS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={tab === item}
              onClick={() => {
                setTab(item)
                setPage(1)
              }}
              className={`px-4 py-2.5 font-label text-caption font-bold uppercase tracking-[0.12em] transition-colors ${
                tab === item ? "bg-ink text-white" : "bg-panel text-muted hover:text-ink"
              }`}
            >
              {t(`admin.products.tabs.${item}`)} ({counts[item]})
            </button>
          ))}
        </nav>

        <DebouncedSearchInput
          key={searchKey}
          initialValue={search}
          onChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          placeholder={t("admin.products.searchPlaceholder")}
          label={t("admin.products.search")}
          className="lg:w-80"
        />
      </div>

      {remove.isError && (
        <p role="alert" className="border border-primary bg-primary/5 p-3 text-body-sm text-primary">
          {t("errors.unknown")}
        </p>
      )}

      <div className="border border-line bg-card">{renderContent()}</div>

      {filtered.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-body-sm text-muted">
            {t("admin.products.showing")
              .replace("{{from}}", String(start + 1))
              .replace("{{to}}", String(Math.min(start + PAGE_SIZE, filtered.length)))
              .replace("{{total}}", String(filtered.length))}
          </p>
          <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} className="" />
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={t("admin.products.deleteDialog.title")}
        message={t("admin.products.deleteDialog.message").replace(
          "{{name}}",
          toDelete ? (language === "ar" ? toDelete.nameAr : toDelete.nameEn) : ""
        )}
        confirmLabel={t("admin.products.deleteDialog.confirm")}
        cancelLabel={t("admin.products.deleteDialog.cancel")}
        pending={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (!toDelete) return
          remove.mutate(toDelete.id, { onSettled: () => setToDelete(null) })
        }}
      />
    </div>
  )
}