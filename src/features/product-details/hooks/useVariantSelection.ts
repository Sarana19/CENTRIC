import { useMemo, useState } from "react"
import type { ColorKey } from "../../products/constants/colors"
import type { Product } from "../../products/types"

export interface ColorOption {
  color: ColorKey
  soldOut: boolean
}

export interface SizeOption {
  size: string
  stock: number
}

export function useVariantSelection(product: Product) {
  const colors = useMemo<ColorOption[]>(() => {
    const map = new Map<ColorKey, ColorOption>()
    for (const variant of product.variants) {
      const previous = map.get(variant.color)
      map.set(variant.color, {
        color: variant.color,
        soldOut: (previous?.soldOut ?? true) && variant.stock === 0,
      })
    }
    return [...map.values()]
  }, [product])

  const [color, setColor] = useState<ColorKey | null>(
    () => (colors.find((option) => !option.soldOut) ?? colors[0])?.color ?? null
  )
  const [pickedSize, setPickedSize] = useState<string | null>(null)

  const sizes = useMemo<SizeOption[]>(
    () =>
      product.variants
        .filter((variant) => variant.color === color)
        .map((variant) => ({ size: variant.size, stock: variant.stock })),
    [product, color]
  )

  const pickedIsValid = sizes.some((option) => option.size === pickedSize && option.stock > 0)
  const autoSize = sizes.length === 1 && sizes[0].stock > 0 ? sizes[0].size : null
  const selectedSize = pickedIsValid ? pickedSize : autoSize

  const variant =
    product.variants.find((v) => v.color === color && v.size === selectedSize) ?? null

  return {
    colors,
    sizes,
    color,
    selectedSize,
    variant,
    selectColor: setColor,
    selectSize: setPickedSize,
  }
}