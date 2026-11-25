import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"
import { CATEGORIES, type CategorySlug } from "../../products/constants/categories"
import { DEFAULT_SORT, SORT_OPTIONS, type SortOption } from "../../products/constants/sortOptions"

export function useShopFilters() {
  const [params, setParams] = useSearchParams()

  const categoryParam = params.get("category")
  const sortParam = params.get("sort")
  const pageParam = Number(params.get("page"))

  const category = CATEGORIES.find((c) => c.slug === categoryParam)?.slug ?? null
  const sort = SORT_OPTIONS.find((s) => s === sortParam) ?? DEFAULT_SORT
  const query = params.get("q") ?? ""
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1

  const update = useCallback(
    (key: string, value: string | null) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value) next.set(key, value)
          else next.delete(key)
          if (key !== "page") next.delete("page") 
          return next
        },
        { replace: true }
      )
    },
    [setParams]
  )

  const setPage = useCallback(
    (value: number) => update("page", value > 1 ? String(value) : null),
    [update]
  )

  return {
    category,
    sort,
    query,
    page,
    setCategory: (value: CategorySlug | null) => update("category", value),
    setSort: (value: SortOption) => update("sort", value === DEFAULT_SORT ? null : value),
    setQuery: (value: string) => update("q", value),
    setPage,
    reset: () => setParams({}, { replace: true }),
  }
}