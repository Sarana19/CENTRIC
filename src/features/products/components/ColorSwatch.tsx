import { COLORS, type ColorKey } from "../constants/colors"

interface ColorSwatchProps {
  readonly color: ColorKey
  readonly className?: string
}

export default function ColorSwatch({ color, className = "" }: ColorSwatchProps) {
  const { hexes } = COLORS[color]
  const step = 100 / hexes.length

  const background =
    hexes.length === 1
      ? hexes[0]
      : `conic-gradient(${hexes
          .map((hex, i) => `${hex} ${i * step}% ${(i + 1) * step}%`)
          .join(", ")})`

  return (
    <span
      className={`block rounded-full border border-black/10 ${className}`}
      style={{ background }}
    />
  )
}