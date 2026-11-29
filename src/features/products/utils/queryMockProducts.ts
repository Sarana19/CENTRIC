import type { Product, ProductsPage, ProductsQuery } from "../types"
  import { getDefaultPack } from "./productHelpers"

export function queryMockProducts(
  all: readonly Product[],
  { category, query, sort, page, pageSize }: ProductsQuery
): ProductsPage {
  const q = query.trim().toLowerCase()

  const filtered = all.filter((product) => {
    if (category && product.category !== category) return false
    if (!q) return true
    return product.nameEn.toLowerCase().includes(q) || product.nameAr.includes(q)
  })


const sorted = filtered.sort((a, b) => {
  const priceA = getDefaultPack(a).price
  const priceB = getDefaultPack(b).price
  if (sort === "priceAsc") return priceA - priceB
  if (sort === "priceDesc") return priceB - priceA
  return b.createdAt.localeCompare(a.createdAt)
})
  const start = (page - 1) * pageSize
  return { items: sorted.slice(start, start + pageSize), total: sorted.length }
}

export function countMockByCategory(all: readonly Product[]) {
  return all.reduce<Record<string, number>>((acc, product) => {
    acc[product.category] = (acc[product.category] ?? 0) + 1
    return acc
  }, {})
}