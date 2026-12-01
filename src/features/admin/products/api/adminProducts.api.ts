import { AppError } from "../../../../core/errors/AppError"
import { fakeNetwork } from "../../../../core/utils/fakeNetwork"
import { MOCK_PRODUCTS } from "../../../products/data/products"
import type { Product } from "../../../products/types"
import type { SaveProductInput } from "../types"

// The admin views all products (active and draft). 
export const getAdminProducts = (): Promise<Product[]> =>
  fakeNetwork([...MOCK_PRODUCTS].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))

export async function getAdminProduct(id: string): Promise<Product> {
  const product = MOCK_PRODUCTS.find((item) => item.id === id)
  if (!product) throw new AppError("notFound")
  return fakeNetwork(product)
}

export async function saveProduct(input: SaveProductInput): Promise<Product> {
  const now = new Date().toISOString()
  const index = input.id ? MOCK_PRODUCTS.findIndex((item) => item.id === input.id) : -1
  const existing = index >= 0 ? MOCK_PRODUCTS[index] : undefined
  const [image, ...extraImages] = input.images

  const product: Product = {
    id: existing?.id ?? crypto.randomUUID(),
    nameEn: input.nameEn,
    nameAr: input.nameAr,
    descriptionEn: input.descriptionEn,
    descriptionAr: input.descriptionAr,
    image,
    extraImages,
    category: input.category,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    isActive: input.isActive,
    packs: input.packs.map((pack) => ({
      id: pack.id ?? crypto.randomUUID(),
      pieces: pack.pieces,
      price: pack.price,
      oldPrice: pack.oldPrice,
      stock: pack.stock,
    })),
  }

  if (index >= 0) MOCK_PRODUCTS[index] = product
  else MOCK_PRODUCTS.push(product)

  return fakeNetwork(product)
}

export async function deleteProduct(id: string): Promise<void> {
  const index = MOCK_PRODUCTS.findIndex((item) => item.id === id)
  if (index === -1) throw new AppError("notFound")
  MOCK_PRODUCTS.splice(index, 1)
  return fakeNetwork(undefined)
}