import { supabase } from "./client"

const BUCKET = "product-images"

// Paths starting with "/", "blob:", or "http" are static files or previews (use as is).
// Otherwise, the path belongs to Storage. The thumbnail name is <filename>-thumb.webp.
export function getImageUrl(path: string, variant: "full" | "thumb" = "full") {
  if (path.startsWith("/") || path.startsWith("blob:") || path.startsWith("http")) return path

  const target = variant === "thumb" ? path.replace(/\.webp$/, "-thumb.webp") : path
  return supabase.storage.from(BUCKET).getPublicUrl(target).data.publicUrl
}