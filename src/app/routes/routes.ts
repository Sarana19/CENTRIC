export const ROUTES = {
  home: "/",
  shop: "/shop",
  contact: "/contact",
  cart: "/cart",
  checkout: "/checkout",
  track: "/track",
  admin: "/admin",
  product: (id: string) => `/shop/${id}`,
} as const