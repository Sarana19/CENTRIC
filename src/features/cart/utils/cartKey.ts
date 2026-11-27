//Same product in different size or color = different line in cart
export const makeCartKey = (productId: string, size: string, color: string) =>
  `${productId}|${size}|${color}`