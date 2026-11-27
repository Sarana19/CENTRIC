import type { Product, ProductVariant } from "../types"
import { COLORS, type ColorKey } from "../constants/colors"
import type { Language } from "../../../core/l10n"

export const getColorName = (color: ColorKey, language: Language) =>
  language === "ar" ? COLORS[color].ar : COLORS[color].en


// TEMP: 
const SIZES = ["S/M (38–41)", "L/XL (42–46)"]





function makeVariants(
  productId: string,
  colors: readonly ColorKey[],
  stockOf: (color: ColorKey, size: string) => number = () => 20
): ProductVariant[] {
  return colors.flatMap((color, ci) =>
    SIZES.map((size, si) => ({
      id: `${productId}-${ci}-${si}`,
      size,
      color,
      stock: stockOf(color, size),
    }))
  )
}


const DESC = {
  en: "A soft, structured everyday sock with a clean, minimal look.",
  ar: "جورب يومي ناعم بخطوط نظيفة وشكل بسيط.",
}


export const MOCK_PRODUCTS: Product[] = [
  {
    id: "1", nameEn: "Loafer Ribbed Ankle", nameAr: "لوفر ريب أنكل",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    price: 190, image: "/images/products/p1.jpg",
    extraImages: ["/images/products/p1-2.jpg", "/images/products/p1-3.jpg"],
    category: "ankle", createdAt: "2026-11-01",
    variants: makeVariants("1", ["black", "white"]),  },
  {
    id: "2", nameEn: "Foundation Monochrome 3-Pack", nameAr: "فاونديشن مونوكروم (3 قطع)",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    price: 420, oldPrice: 495, image: "/images/products/p2.jpg",
    extraImages: ["/images/products/p2-2.jpg"],
    category: "classic", createdAt: "2026-11-02",
variants: makeVariants("2", ["black", "grey"]),
  },
  {
    id: "3", nameEn: "Architectural Spine Crew", nameAr: "أركيتكتشرال سباين كرو",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    price: 160, image: "/images/products/p3.jpg",
    category: "classic", createdAt: "2026-11-03",
    variants: makeVariants("3", ["black", "white", "grey"]),
  },
  {
    id: "4", nameEn: "Heavy Gauge Raw Crew", nameAr: "هيفي جيج رو كرو",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    price: 180, image: "/images/products/p4.jpg",
    category: "classic", createdAt: "2026-11-04",
    variants: makeVariants("4", ["grey", "beige"]),
  },
  {

    id: "5", nameEn: "Zero-Show Ergonomic Ankle", nameAr: "زيرو شو إرجونوميك",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    price: 150, image: "/images/products/p5.jpg",
    category: "secret", createdAt: "2026-11-05",
    variants: makeVariants("5", ["beige"], () => 0),
  },
  {

    id: "6", nameEn: "Mid-Quarter Structural Rib", nameAr: "ميد كوارتر ستركتشرال ريب",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    price: 170, image: "/images/products/p6.jpg",
    category: "half", createdAt: "2026-11-06",
    variants: makeVariants("6", ["black", "white"], (color) => (color === "black" ? 2 : 20)),
  },
  {
    
    id: "7", nameEn: "The Complete Wardrobe 5-Pack", nameAr: "الباقة الكاملة (5 قطع)",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    price: 690, image: "/images/products/p7.jpg",
    category: "classic", createdAt: "2026-11-07",
    variants: [{ id: "7-0-0", size: "One size", color: "mixed", stock: 15 }],

  },
  {
  
    id: "8", nameEn: "Thermal Merino Dress Crew", nameAr: "ثيرمال ميرينو دريس كرو",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    price: 240, image: "/images/products/p8.jpg",
    category: "half", createdAt: "2026-11-08",
    variants: makeVariants("8", ["black", "grey"], (color) => (color === "grey" ? 0 : 20)),
  },
]