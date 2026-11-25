import { Route, Routes } from "react-router-dom"
import AppLayout from "../../layout/AppLayout"
import AdminLayout from "../../layout/AdminLayout"
import Container from "../../core/components/Container"
import { ROUTES } from "./routes"
import NotFoundPage from "../../core/pages/NotFoundPage"
import ContactPage from "../../features/contact/pages/ContactPage"
import HomePage from "../../features/home/pages/HomePage"
import ShopPage from "../../features/shop/pages/ShopPage"
// we  use this placeholder component for now, until we implement the actual pages
function Placeholder({ title }: Readonly<{ title: string }>) {
  
  return (
    <Container className="py-16">
      <h1>{title}</h1>
      
    </Container>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path={ROUTES.home} element={<HomePage />} />
        <Route path={ROUTES.shop} element={<ShopPage />} />
        <Route path={ROUTES.contact} element={<ContactPage />} />
        <Route path={ROUTES.cart} element={<Placeholder title="Cart" />} />
      </Route>

      <Route element={<AdminLayout />}>
        <Route path={ROUTES.admin} element={<Placeholder title="Dashboard" />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}