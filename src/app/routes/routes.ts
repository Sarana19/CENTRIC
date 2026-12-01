export const ROUTES = {
  home: "/",
  shop: "/shop",
  contact: "/contact",
  cart: "/cart",
  checkout: "/checkout",
  track: "/track",
  productPattern: "/shop/:id",
  product: (id: string) => `/shop/${id}`,
  orderConfirmed: (orderNumber: string) => `/order-confirmed/${orderNumber}`,
  orderConfirmedPattern: "/order-confirmed/:orderNumber",
  admin: "/admin",
  adminLogin: "/admin/login",
  adminProducts: "/admin/products",
  adminOrders: "/admin/orders",
  adminOrderPattern: "/admin/orders/:orderNumber",
  adminOrder: (orderNumber: string) => `/admin/orders/${orderNumber}`,

  
  adminProductNew: "/admin/products/new",
  adminProductEdit: (id: string) => `/admin/products/${id}/edit`,
  adminProductEditPattern: "/admin/products/:id/edit",
} as const;
