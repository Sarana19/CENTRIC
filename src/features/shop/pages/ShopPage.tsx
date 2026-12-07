import { useEffect, useMemo, useState } from "react"
import Container from "../../../core/components/Container"
import ErrorState from "../../../core/components/ErrorState"
import Pagination from "../../../core/components/Pagination"
import Reveal from "../../../core/components/Reveal"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { CATEGORIES } from "../../products/constants/categories"
import ProductGrid from "../../products/components/ProductGrid"
import ProductGridSkeleton from "../../products/components/ProductGridSkeleton"
import { useCategoryCounts } from "../../products/hooks/useCategoryCounts"
import { useProductsPage } from "../../products/hooks/useProductsPage"
import type { ProductsQuery } from "../../products/types"
import CategoryFilter from "../components/CategoryFilter"
import NoResults from "../components/NoResults"
import ShopSearch from "../components/ShopSearch"
import SortSelect from "../components/SortSelect"
import { PAGE_SIZE } from "../constants/pagination"
import { useShopFilters } from "../hooks/useShopFilters"
import { useQuickAdd } from "../../cart/hooks/useQuickAdd"
import { useDocumentMeta } from "../../../core/hooks/useDocumentMeta"

export default function ShopPage() {
  const { t } = useLanguage()
  const { category, query, sort, page, setCategory, setQuery, setSort, setPage, reset } =
    useShopFilters()
  const [searchKey, setSearchKey] = useState(0)

  const productsQuery = useMemo<ProductsQuery>(
    () => ({ category, query, sort, page, pageSize: PAGE_SIZE }),
    [category, query, sort, page]
  )

  const { data, isLoading, isError, error, refetch, isPlaceholderData } =
    useProductsPage(productsQuery)
  const { data: counts } = useCategoryCounts()

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0
  const totalProducts = Object.values(counts ?? {}).reduce((sum, n) => sum + n, 0)
  const quickAdd = useQuickAdd()

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages)
  }, [page, totalPages, setPage])

  const activeCategory = CATEGORIES.find((c) => c.slug === category)
  const title = activeCategory ? t(activeCategory.labelKey) : t("shop.title")
  useDocumentMeta({ title })
  function handlePageChange(next: number) {
    setPage(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function handleReset() {
    reset()
    setSearchKey((key) => key + 1) 
  }

  function renderContent() {
    if (isLoading) return <ProductGridSkeleton count={8} />
    if (isError) return <ErrorState error={error} onRetry={() => refetch()} />
    if (!data || data.items.length === 0) return <NoResults onReset={handleReset} />

    return (
      <>
        <div className={`transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
          <ProductGrid products={data.items} onQuickAdd={quickAdd} />
        </div>
        <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
      </>
    )
  }

  return (
    <>
      <header className="border-b border-line">
        <Container className="py-8 lg:py-10">
          <Reveal direction="top">
            <p className="flex items-center gap-3 font-label text-caption uppercase tracking-[0.2em] text-muted">
              <span className="h-0.5 w-10 bg-primary" />
              {t("shop.eyebrow")}
            </p>
            <h1 className="mt-3 text-h1 uppercase">{title}</h1>
          </Reveal>

          <Reveal
            direction="top"
            delay={100}
            className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <CategoryFilter
              active={category}
              counts={counts ?? {}}
              total={totalProducts}
              onChange={setCategory}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <ShopSearch key={searchKey} initialValue={query} onChange={setQuery} />
              <SortSelect value={sort} onChange={setSort} />
            </div>
          </Reveal>
        </Container>
      </header>

      <section className="py-8 lg:py-12">
        <Container>{renderContent()}</Container>
      </section>
    </>
  )
}