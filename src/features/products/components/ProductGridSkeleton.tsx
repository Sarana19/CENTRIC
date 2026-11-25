import { PRODUCT_GRID_CLASS } from "./ProductGrid"

export default function ProductGridSkeleton({ count = 4 }: Readonly<{ count?: number }>) {
  return (
    <div className={PRODUCT_GRID_CLASS} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={`skeleton-${i}`} className="animate-pulse">
          <div className="aspect-[3/4] bg-line" />
          <div className="mt-3 h-4 w-2/3 bg-line" />
        </div>
      ))}
    </div>
  )
}