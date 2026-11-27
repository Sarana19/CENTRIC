import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ErrorBoundary from "../app/providers/ErrorBoundary";
import { useCart } from "../features/cart/hooks/useCart";

export default function AppLayout() {
  const { pathname } = useLocation();
  const { count } = useCart()
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar variant="user" cartCount={count} />
      <main className="flex-1">
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
