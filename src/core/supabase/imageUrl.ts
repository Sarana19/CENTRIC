import { supabase } from "./client"

const PRODUCT_BUCKET = "product-images"
const BANNER_BUCKET = "banners"

// Paths starting with "/", "blob:", or "http" are static files or previews (use as is).
// Otherwise, the path belongs to Storage. The thumbnail name is <filename>-thumb.webp.
export function getImageUrl(
  path: string,
  variant: "full" | "thumb" = "full",
  bucket: string = PRODUCT_BUCKET
) {
  if (path.startsWith("/") || path.startsWith("blob:") || path.startsWith("http")) return path

  const target = variant === "thumb" ? path.replace(/\.webp$/, "-thumb.webp") : path
  return supabase.storage.from(bucket).getPublicUrl(target).data.publicUrl
}

export const getBannerUrl = (path: string) => getImageUrl(path, "full", BANNER_BUCKET)