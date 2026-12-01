import type { PackOption, Product } from "../types"

const pack = (
  productId: string,
  pieces: number,
  price: number,
  extra: { oldPrice?: number; stock?: number } = {}
): PackOption => ({
  id: `${productId}-${pieces}`,
  pieces,
  price,
  oldPrice: extra.oldPrice,
  stock: extra.stock ?? 20,
})

const DESC = {
  en: "A soft, structured everyday sock with a clean, minimal look.",
  ar: "جورب يومي ناعم بخطوط نظيفة وشكل بسيط.",
}

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "1", nameEn: "Loafer Ribbed Ankle", nameAr: "لوفر ريب أنكل",
    descriptionEn: "A soft everyday ankle sock. Colors in each pack of 6: 3 black, 3 white.",
    descriptionAr: "جورب أنكل يومي ناعم. الألوان في باقة الـ 6: 3 أسود و3 أبيض.",
    image: "/images/products/p1.jpg",
    extraImages: ["/images/products/p1-2.jpg", "/images/products/p1-3.jpg"],
    category: "ankle", createdAt: "2026-11-01",
    packs: [pack("1", 6, 190), pack("1", 12, 350), pack("1", 18, 500)],
  },
  {
  
    id: "2", nameEn: "Foundation Monochrome", nameAr: "فاونديشن مونوكروم",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    image: "/images/products/p2.jpg", extraImages: ["/images/products/p2-2.jpg"],
    category: "classic", createdAt: "2026-11-02",
    packs: [
      pack("2", 6, 210, { oldPrice: 250 }),
      pack("2", 12, 380, { oldPrice: 450 }),
      pack("2", 24, 700, { oldPrice: 880 }),
    ],
  },
  {
    id: "3", nameEn: "Architectural Spine Crew", nameAr: "أركيتكتشرال سباين كرو",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    image: "/images/products/p3.jpg",
    category: "classic", createdAt: "2026-11-03",
    packs: [pack("3", 6, 160), pack("3", 12, 300)],
  },
  {
    id: "4", nameEn: "Heavy Gauge Raw Crew", nameAr: "هيفي جيج رو كرو",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    image: "/images/products/p4.jpg",
    category: "classic", createdAt: "2026-11-04",
    packs: [pack("4", 6, 180), pack("4", 12, 340), pack("4", 18, 480), pack("4", 24, 620)],
  },
  {
  
    id: "5", nameEn: "Zero-Show Ergonomic Ankle", nameAr: "زيرو شو إرجونوميك",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    image: "/images/products/p5.jpg",
    category: "secret", createdAt: "2026-11-05",
    packs: [pack("5", 6, 150, { stock: 0 }), pack("5", 12, 280, { stock: 0 })],
  },
  {
    
    id: "6", nameEn: "Mid-Quarter Structural Rib", nameAr: "ميد كوارتر ستركتشرال ريب",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    image: "/images/products/p6.jpg",
    category: "half", createdAt: "2026-11-06",
    packs: [pack("6", 6, 170, { stock: 2 }), pack("6", 12, 320)],
  },
  {
    
    id: "7", nameEn: "The Complete Wardrobe", nameAr: "ذا كومبليت واردروب",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    image: "/images/products/p7.jpg",
    category: "classic", createdAt: "2026-11-07",
    packs: [pack("7", 12, 330, { stock: 15 })],
  },
  {
    id: "8", nameEn: "Thermal Merino Dress Crew", nameAr: "ثيرمال ميرينو دريس كرو",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    image: "/images/products/p8.jpg",
    category: "half", createdAt: "2026-11-08",
    packs: [pack("8", 6, 240), pack("8", 12, 450, { stock: 0 })],
  },
    {
  
    id: "9", nameEn: "Merino Heavyweight Boot Sock", nameAr: "ميرينو هيفي ويت بوت",
    descriptionEn: DESC.en, descriptionAr: DESC.ar,
    image: "/images/products/p9.jpg",
    category: "half", createdAt: "2026-11-09", isActive: false,
    packs: [pack("9", 6, 220, { stock: 0 }), pack("9", 12, 410, { stock: 0 })],
  },
]