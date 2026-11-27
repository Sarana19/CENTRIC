import Reveal from "../../../core/components/Reveal"
import type { Product } from "../types"
import ProductCard from "./ProductCard"

export const PRODUCT_GRID_CLASS =
  "grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-10"
interface ProductGridProps {
  readonly products: readonly Product[]
  readonly onQuickAdd?: (product: Product) => void
}
export default function ProductGrid({ products, onQuickAdd }: ProductGridProps) {
  return (
    <div className={PRODUCT_GRID_CLASS}>
      {products.map((product, i) => (
        <Reveal key={product.id} direction="bottom" delay={(i % 4) * 100}>
          <ProductCard product={product} onQuickAdd={onQuickAdd}/>
        </Reveal>
      ))}
    </div>
  )
}