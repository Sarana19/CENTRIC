import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import ErrorBoundary from "../app/providers/ErrorBoundary";
import Logo from "../core/components/Logo";
import { useLanguage } from "../core/hooks/useLanguage";
import AdminSidebar from "./AdminSidebar";
import { Suspense } from "react";
import PageLoader from "../core/components/PageLoader";
import { useDocumentMeta } from "../core/hooks/useDocumentMeta";

export default function AdminLayout() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  useDocumentMeta({ title: t("admin.operationsHq"), noIndex: true })
  return (
    <div className="min-h-dvh bg-surface lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-line bg-card px-4 lg:hidden">
          <div className="flex items-center gap-3">
            <Logo className="text-lg" />
            <span className="bg-ink px-2 py-1 font-label text-caption font-bold uppercase tracking-wider text-white">
              {t("admin.badge")}
            </span>
          </div>
          <button
            type="button"
            aria-label={t("admin.menu")}
            onClick={() => setMenuOpen(true)}
            className="grid size-10 place-items-center text-ink"
          >
            <Menu size={22} />
          </button>
        </header>

        <main className="px-4 py-6 lg:px-10 lg:py-10">
          <ErrorBoundary key={pathname}>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
