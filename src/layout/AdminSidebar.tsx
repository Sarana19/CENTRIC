import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  LayoutGrid,
  LogOut,
  Package,
  Store,
   Megaphone,
   TicketPercent
} from "lucide-react";
import LanguageSwitcher from "../core/components/LanguageSwitcher";
import Logo from "../core/components/Logo";
import { useLanguage } from "../core/hooks/useLanguage";
import type { TranslationKey } from "../core/l10n";
import { ROUTES } from "../app/routes/routes";
import { useAdminAuth } from "../features/admin/auth/hooks/useAdminAuth";

interface AdminSidebarProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

const NAV_ITEMS = [
  {
    to: ROUTES.admin,
    labelKey: "admin.nav.dashboard",
    icon: LayoutGrid,
    end: true,
  },
  {
    to: ROUTES.adminProducts,
    labelKey: "admin.nav.products",
    icon: Package,
    end: false,
  },
  {
    to: ROUTES.adminOrders,
    labelKey: "admin.nav.orders",
    icon: ClipboardList,
    end: false,
  },
  {
    to: ROUTES.adminOffers,
    labelKey: "admin.nav.offers",
    icon: Megaphone,
    end: false,
  },
  {
  to: ROUTES.adminDiscounts,
  labelKey: "admin.nav.discounts",
  icon: TicketPercent,
  end: false,
},
] as const satisfies readonly {
  to: string;
  labelKey: TranslationKey;
  icon: typeof LayoutGrid;
  end: boolean;
}[];

export default function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const { t } = useLanguage();
  const { user, signOut } = useAdminAuth();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate(ROUTES.adminLogin, { replace: true });
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label={t("admin.closeMenu")}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
  className={`fixed inset-y-0 start-0 z-50 flex w-64 flex-col border-e border-line bg-card p-5 shadow-xl transition-transform duration-300 lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:w-auto lg:shadow-none ${
    open ? "translate-x-0" : "max-lg:-translate-x-full max-lg:rtl:translate-x-full"
  }`}
>
        <div>
          <Link
            to={ROUTES.admin}
            onClick={onClose}
            aria-label={t("common.appName")}
            className="flex items-center gap-3"
          >
            <Logo className="text-xl" />
            <span className="bg-ink px-2 py-1 font-label text-caption font-bold uppercase tracking-wider text-white">
              {t("admin.badge")}
            </span>
          </Link>
          <p className="mt-2 text-body-sm text-muted">
            {t("admin.operationsHq")}
          </p>
        </div>

        <nav className="mt-8 flex flex-col gap-1" aria-label={t("admin.menu")}>
          {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `relative flex items-center gap-3 px-4 py-3 font-label text-label transition-colors ${
                  isActive
                    ? "bg-panel font-bold text-ink before:absolute before:inset-y-0 before:start-0 before:w-0.5 before:bg-primary"
                    : "text-muted hover:bg-panel/60 hover:text-ink"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? "text-primary" : ""} />
                  {t(labelKey)}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-1 border-t border-line pt-4">
          <div className="px-4 pb-2">
            <LanguageSwitcher />
          </div>

          <Link
            to={ROUTES.home}
            className="flex items-center gap-3 px-4 py-2.5 font-label text-label text-muted transition-colors hover:text-ink"
          >
            <Store size={15} />
            {t("admin.viewStore")}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 font-label text-label text-muted transition-colors hover:text-primary"
          >
            <LogOut size={15} className="rtl:rotate-180" />
            {t("admin.logout")}
          </button>

          {user && (
            <p dir="ltr" className="mt-2 truncate px-4 text-caption text-muted">
              {user.email}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
