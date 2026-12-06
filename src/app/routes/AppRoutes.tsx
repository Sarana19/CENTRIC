import { Route, Routes } from "react-router-dom";
import AppLayout from "../../layout/AppLayout";
import AdminLayout from "../../layout/AdminLayout";
import { ROUTES } from "./routes";
import NotFoundPage from "../../core/pages/NotFoundPage";
import ContactPage from "../../features/contact/pages/ContactPage";
import HomePage from "../../features/home/pages/HomePage";
import ShopPage from "../../features/shop/pages/ShopPage";
import CartPage from "../../features/cart/pages/CartPage";
import ScrollToTop from "../../core/components/ScrollToTop";
import ProductDetailsPage from "../../features/product-details/pages/ProductDetailsPage";
import OrderConfirmedPage from "../../features/checkout/pages/OrderConfirmedPage";
import CheckoutPage from "../../features/checkout/pages/CheckoutPage";
import ProtectedAdminRoute from "../../features/admin/auth/components/ProtectedAdminRoute";
import AdminLoginPage from "../../features/admin/auth/pages/AdminLoginPage";
import AdminOrdersPage from "../../features/admin/orders/pages/AdminOrdersPage";
import AdminOrderDetailsPage from "../../features/admin/orders/pages/AdminOrderDetailsPage";
import AdminProductFormPage from "../../features/admin/products/pages/AdminProductFormPage";
import AdminProductsPage from "../../features/admin/products/pages/AdminProductsPage";
import AdminDashboardPage from "../../features/admin/dashboard/pages/AdminDashboardPage";
import AdminOffersPage from "../../features/admin/offers/pages/AdminOffersPage";

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path={ROUTES.home} element={<HomePage />} />
          <Route path={ROUTES.shop} element={<ShopPage />} />
          <Route path={ROUTES.contact} element={<ContactPage />} />
          <Route path={ROUTES.cart} element={<CartPage />} />
          <Route
            path={ROUTES.productPattern}
            element={<ProductDetailsPage />}
          />
          <Route path={ROUTES.checkout} element={<CheckoutPage />} />
          <Route
            path={ROUTES.orderConfirmedPattern}
            element={<OrderConfirmedPage />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path={ROUTES.adminLogin} element={<AdminLoginPage />} />

        <Route element={<ProtectedAdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path={ROUTES.adminOrders} element={<AdminOrdersPage />} />
            <Route
              path={ROUTES.adminOrderPattern}
              element={<AdminOrderDetailsPage />}
            />
            <Route
              path={ROUTES.adminProducts}
              element={<AdminProductsPage />}
            />
            <Route
              path={ROUTES.adminProductNew}
              element={<AdminProductFormPage />}
            />
            <Route
              path={ROUTES.adminProductEditPattern}
              element={<AdminProductFormPage />}
            />
            <Route path={ROUTES.admin} element={<AdminDashboardPage />} />
            <Route path={ROUTES.adminOffers} element={<AdminOffersPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
