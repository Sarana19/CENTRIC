import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { LogOut, Menu, Search, ShoppingBag, X } from "lucide-react";
import Container from "../core/components/Container";
import Logo from "../core/components/Logo";
import LanguageSwitcher from "../core/components/LanguageSwitcher";
import { useLanguage } from "../core/hooks/useLanguage";
import { ROUTES } from "../app/routes/routes";
import { ADMIN_LINKS, USER_LINKS } from "./navLinks";

import { useBreakpoint } from "../core/hooks/useBreakpoint";
interface NavbarProps {
  readonly variant?: "user" | "admin";
  readonly cartCount?: number;
  readonly onLogout?: () => void;
}

export default function Navbar({
  variant = "user",
  cartCount = 0,
  onLogout,
}: NavbarProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  const isAdmin = variant === "admin";
  const links = isAdmin ? ADMIN_LINKS : USER_LINKS;
  const close = () => setOpen(false);

  const { isDesktop } = useBreakpoint();
  const [wasDesktop, setWasDesktop] = useState(isDesktop);

  // when the screen size changes from desktop to mobile or vice versa, we want to close the mobile menu if it was open
  if (isDesktop !== wasDesktop) {
    setWasDesktop(isDesktop);
    if (isDesktop) setOpen(false);
  }

  const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative flex h-full items-center font-label text-label uppercase tracking-[0.15em] transition-colors ${
      isActive
        ? "font-bold text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary"
        : "text-muted hover:text-ink"
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `py-3 font-label text-label uppercase tracking-[0.15em] ${
      isActive ? "font-bold text-primary" : "text-ink"
    }`;

  //we will change it to a search input later, for now it's just a link to the shop page
  const searchLink = (
    <Link
      to={ROUTES.shop}
      aria-label={t("nav.search")}
      className="p-2 text-ink hover:text-primary"
    >
      <Search size={20} />
    </Link>
  );

  const cartLink = (
    <Link
      to={ROUTES.cart}
      aria-label={t("nav.cart")}
      className="relative p-2 text-ink hover:text-primary"
    >
      <ShoppingBag size={20} />
      {cartCount > 0 && (
        <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center bg-primary px-1 font-label text-[10px] font-bold text-white">
          {cartCount}
        </span>
      )}
    </Link>
  );

  const logoutBtn = (
    <button
      type="button"
      onClick={onLogout}
      className="flex items-center gap-2 font-label text-label uppercase tracking-[0.15em] text-ink hover:text-primary"
    >
      <LogOut size={16} className="rtl:rotate-180" />
      {t("nav.logout")}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card">
      <Container>
        <div className="flex h-16 items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]">
          {/* Left: logo */}
          <div className="flex items-center gap-4">
            <Link to={ROUTES.home} aria-label={t("common.appName")}>
              <Logo className="text-xl" />
            </Link>
            {isAdmin && (
              <span className="bg-ink px-2 py-1 font-label text-caption font-bold uppercase tracking-wider text-white">
                {t("nav.admin")}
              </span>
            )}
            <span className="hidden h-4 w-px bg-line xl:block" />
            <span className="hidden font-label text-caption uppercase tracking-[0.2em] text-muted xl:block">
              {t("nav.tagline")}
            </span>
          </div>

          {/* Center: links (desktop) */}
          <nav className="hidden h-full items-center gap-8 lg:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === ROUTES.home}
                className={desktopLinkClass}
              >
                {t(link.label)}
              </NavLink>
            ))}
          </nav>

          {/* Right (desktop) */}
          <div className="hidden items-center justify-end gap-5 lg:flex">
            <LanguageSwitcher />
            {isAdmin ? (
              <>
                <span className="h-4 w-px bg-line" />
                {logoutBtn}
              </>
            ) : (
              <>
                {searchLink}
                {cartLink}
              </>
            )}
          </div>

          {/* Right (mobile) */}
          <div className="flex items-center gap-1 lg:hidden">
            {!isAdmin && cartLink}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={t("nav.menu")}
              aria-expanded={open}
              className="p-2 text-ink"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-line bg-card lg:hidden">
          <Container className="flex flex-col py-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === ROUTES.home}
                onClick={close}
                className={mobileLinkClass}
              >
                {t(link.label)}
              </NavLink>
            ))}
            <div className="mt-3 flex items-center justify-between border-t border-line pt-4">
              <LanguageSwitcher />
              {isAdmin ? logoutBtn : searchLink}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
