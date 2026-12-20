import { useShippingText } from "../hooks/useShippingText"

export default function ShippingPrice() {
  const shipping = useShippingText()

  return (
    <span className="inline-flex items-center gap-2">
      <del className="text-muted">{shipping.regularPrice}</del>

      <span className="font-medium text-ink">{shipping.price}</span>

      <span className="bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
        50% OFF
      </span>
    </span>
  )
}