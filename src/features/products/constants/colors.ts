export interface ColorDef {
  readonly en: string
  readonly ar: string
  readonly hexes: readonly string[] 
}

export const COLORS = {
  black: { en: "Black", ar: "أسود", hexes: ["#111111"] },
  white: { en: "White", ar: "أبيض", hexes: ["#F2F2F2"] },
  grey: { en: "Grey", ar: "رمادي", hexes: ["#9CA3AF"] },
  navy: { en: "Navy", ar: "كحلي", hexes: ["#1F2A44"] },
  beige: { en: "Beige", ar: "بيج", hexes: ["#D6C7A8"] },
  brown: { en: "Brown", ar: "بني", hexes: ["#6B4F3A"] },
  red: { en: "Red", ar: "أحمر", hexes: ["#BA0035"] },
  green: { en: "Green", ar: "أخضر", hexes: ["#3F6B4F"] },
  blue: { en: "Blue", ar: "أزرق", hexes: ["#3B6EA8"] },
  pink: { en: "Pink", ar: "وردي", hexes: ["#E8B4C0"] },
  mixed: { en: "Mixed", ar: "متعدد", hexes: ["#111111", "#F2F2F2", "#9CA3AF"] },
} as const satisfies Record<string, ColorDef>

export type ColorKey = keyof typeof COLORS

export const isColorKey = (value: string): value is ColorKey =>
  Object.prototype.hasOwnProperty.call(COLORS, value)