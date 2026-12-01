import type { Product } from "../../../products/types"
import { getGallery } from "../../../products/utils/productHelpers"
import type { PackFormRow, ProductFormValues } from "../types"

export const createPackRow = (pieces?: number): PackFormRow => ({
  key: crypto.randomUUID(),
  pieces: pieces ? String(pieces) : "",
  price: "",
  oldPrice: "",
  stock: "",
})

export const createEmptyForm = (): ProductFormValues => ({
  nameEn: "",
  nameAr: "",
  descriptionEn: "",
  descriptionAr: "",
  category: "",
  packs: [createPackRow(6)],
  images: [],
  isActive: true,
})

export const productToFormValues = (product: Product): ProductFormValues => ({
  nameEn: product.nameEn,
  nameAr: product.nameAr,
  descriptionEn: product.descriptionEn,
  descriptionAr: product.descriptionAr,
  category: product.category,
  packs: product.packs.map((pack) => ({
    key: crypto.randomUUID(),
    id: pack.id,
    pieces: String(pack.pieces),
    price: String(pack.price),
    oldPrice: pack.oldPrice ? String(pack.oldPrice) : "",
    stock: String(pack.stock),
  })),
  images: getGallery(product).map((url) => ({ key: crypto.randomUUID(), url })),
  isActive: product.isActive !== false,
})