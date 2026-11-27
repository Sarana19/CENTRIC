import { useQuery } from "@tanstack/react-query"
import { getRelatedProducts } from "../api/products.api"
import type { CategorySlug } from "../constants/categories"

export const useRelatedProducts = (
  productId: string | undefined,
  category: CategorySlug | undefined,
  limit = 4
) =>
  useQuery({
    queryKey: ["products", "related", productId, limit],
    queryFn: () => getRelatedProducts(productId ?? "", category as CategorySlug, limit),
    enabled: Boolean(productId && category),
    staleTime: 5 * 60 * 1000,
  })