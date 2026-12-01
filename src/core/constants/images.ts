// The ratio of product and category images across the entire website (width:height). 
export const IMAGE_RATIO = { width: 4, height: 5 } as const

// The Tailwind class for maintaining the image aspect ratio.
export const IMAGE_ASPECT_CLASS = "aspect-[4/5]"

export const FULL_IMAGE_WIDTH = 1000 // Product page gallery
export const THUMB_IMAGE_WIDTH = 600 // Product cards, cart, and tables
export const MIN_SOURCE_WIDTH = 800 // Minimum acceptable width for the source image before warning