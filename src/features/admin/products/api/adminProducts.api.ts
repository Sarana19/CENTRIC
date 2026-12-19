import { AppError } from "../../../../core/errors/AppError"
import { supabase } from "../../../../core/supabase/client"
import { assertOk, unwrap } from "../../../../core/supabase/unwrap"
import type { Json } from "../../../../core/types/database.types"
import { isUuid } from "../../../../core/utils/uuid"
import { mapProduct, type ProductRow } from "../../../products/api/mappers"
import type { Product } from "../../../products/types"
import type { SaveProductInput } from "../types"

const PRODUCT_SELECT = "*, product_packs(*)"
const BUCKET = "product-images"
const CACHE_CONTROL = "31536000" 


export async function getAdminProducts(): Promise<Product[]> {
  const rows = unwrap(
    await supabase.from("products").select(PRODUCT_SELECT).order("created_at", { ascending: false })
  )
  return (rows as unknown as ProductRow[]).map(mapProduct)
}

export async function getAdminProduct(id: string): Promise<Product> {
  if (!isUuid(id)) throw new AppError("notFound")

  const row = unwrap(
    await supabase.from("products").select(PRODUCT_SELECT).eq("id", id).maybeSingle()
  )
  return mapProduct(row as unknown as ProductRow)
}


const isStoragePath = (path: string) =>
  !path.startsWith("/") && !path.startsWith("http") && !path.startsWith("blob:")

const thumbPath = (path: string) => path.replace(/\.webp$/, "-thumb.webp")

async function removeFiles(paths: string[]) {
  const files = paths.filter(isStoragePath).flatMap((path) => [path, thumbPath(path)])
  if (files.length > 0) await supabase.storage.from(BUCKET).remove(files)
}


async function uploadImages(images: SaveProductInput["images"]) {
  const paths: string[] = []
  const uploaded: string[] = []
  const options = { cacheControl: CACHE_CONTROL, contentType: "image/webp", upsert: false }

  try {
    for (const image of images) {
      if (image.path) {
        paths.push(image.path)
        continue
      }
      if (!image.full || !image.thumb) throw new AppError("validation")

      const path = `products/${crypto.randomUUID()}.webp`
      assertOk(await supabase.storage.from(BUCKET).upload(path, image.full, options))
      uploaded.push(path)
      assertOk(await supabase.storage.from(BUCKET).upload(thumbPath(path), image.thumb, options))
      paths.push(path)
    }
    return { paths, uploaded }
  } catch (error) {
    await removeFiles(uploaded) 
    throw error
  }
}

export async function saveProduct(input: SaveProductInput): Promise<string> {
  const { paths, uploaded } = await uploadImages(input.images)

  try {
    const id = unwrap(
      await supabase.rpc("admin_save_product", {
        p_product: {
          id: input.id,
          nameEn: input.nameEn,
          nameAr: input.nameAr,
          descriptionEn: input.descriptionEn,
          descriptionAr: input.descriptionAr,
          category: input.category,
          images: paths,
          isActive: input.isActive,
          stock: input.stock,
          stockDelta: input.stockDelta,
          packs: input.packs,
        } as unknown as Json,
      })
    )

    await removeFiles(input.removedImagePaths ?? [])
    return id
  } catch (error) {
    await removeFiles(uploaded) 
    throw error
  }
}

export async function deleteProduct(product: Product): Promise<void> {
  assertOk(await supabase.from("products").delete().eq("id", product.id))
  await removeFiles([...(product.imagePaths ?? [])])
}