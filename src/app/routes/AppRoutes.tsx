import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router-dom"
import PageLoader from "../../core/components/PageLoader"
import ScrollToTop from "../../core/components/ScrollToTop"
import NotFoundPage from "../../core/pages/NotFoundPage"
import HomePage from "../../features/home/pages/HomePage"
import AppLayout from "../../layout/AppLayout"
import { ROUTES } from "./routes"
import ShopPage from "../../features/shop/pages/ShopPage"
import ProductDetailsPage from "../../features/product-details/pages/ProductDetailsPage"
import ContactPage from "../../features/contact/pages/ContactPage"


const CartPage = lazy(() => import("../../features/cart/pages/CartPage"))
const CheckoutPage = lazy(() => import("../../features/checkout/pages/CheckoutPage"))
const OrderConfirmedPage = lazy(() => import("../../features/checkout/pages/OrderConfirmedPage"))


const AdminLayout = lazy(() => import("../../layout/AdminLayout"))
const AdminLoginPage = lazy(() => import("../../features/admin/auth/pages/AdminLoginPage"))
const ProtectedAdminRoute = lazy(
  () => import("../../features/admin/auth/components/ProtectedAdminRoute")
)
const AdminDashboardPage = lazy(
  () => import("../../features/admin/dashboard/pages/AdminDashboardPage")
)
const AdminProductsPage = lazy(() => import("../../features/admin/products/pages/AdminProductsPage"))
const AdminProductFormPage = lazy(
  () => import("../../features/admin/products/pages/AdminProductFormPage")
)
const AdminOrdersPage = lazy(() => import("../../features/admin/orders/pages/AdminOrdersPage"))
const AdminOrderDetailsPage = lazy(
  () => import("../../features/admin/orders/pages/AdminOrderDetailsPage")
)
const AdminOffersPage = lazy(() => import("../../features/admin/offers/pages/AdminOffersPage"))
const AdminDiscountsPage = lazy(() => import("../../features/admin/discounts/pages/AdminDiscountsPage"))


export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />

      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path={ROUTES.home} element={<HomePage />} />
            <Route path={ROUTES.shop} element={<ShopPage />} />
            <Route path={ROUTES.productPattern} element={<ProductDetailsPage />} />
            <Route path={ROUTES.contact} element={<ContactPage />} />
            <Route path={ROUTES.cart} element={<CartPage />} />
            <Route path={ROUTES.checkout} element={<CheckoutPage />} />
            <Route path={ROUTES.orderConfirmedPattern} element={<OrderConfirmedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path={ROUTES.adminLogin} element={<AdminLoginPage />} />

          <Route element={<ProtectedAdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path={ROUTES.admin} element={<AdminDashboardPage />} />
              <Route path={ROUTES.adminProducts} element={<AdminProductsPage />} />
              <Route path={ROUTES.adminProductNew} element={<AdminProductFormPage />} />
              <Route path={ROUTES.adminProductEditPattern} element={<AdminProductFormPage />} />
              <Route path={ROUTES.adminOrders} element={<AdminOrdersPage />} />
              <Route path={ROUTES.adminOrderPattern} element={<AdminOrderDetailsPage />} />
              <Route path={ROUTES.adminOffers} element={<AdminOffersPage />} />
              <Route path={ROUTES.adminDiscounts} element={<AdminDiscountsPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}