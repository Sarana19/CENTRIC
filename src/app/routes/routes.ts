export const ROUTES = {
  home: "/",
  shop: "/shop",
  contact: "/contact",
  cart: "/cart",
  checkout: "/checkout",
  track: "/track",
  admin: "/admin",
  productPattern: "/shop/:id",
  product: (id: string) => `/shop/${id}`,
} as const