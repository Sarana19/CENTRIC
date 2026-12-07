import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ErrorBoundary from "../app/providers/ErrorBoundary";
import { useCart } from "../features/cart/hooks/useCart";
import AnnouncementBar from "../features/announcements/components/AnnouncementBar";
import { Suspense } from "react";
import PageLoader from "../core/components/PageLoader";

export default function AppLayout() {
  const { pathname } = useLocation();
  const { count } = useCart();
  return (
    <div className="flex min-h-dvh flex-col">
      <AnnouncementBar />
      <Navbar  cartCount={count} />
      <main className="flex-1">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
