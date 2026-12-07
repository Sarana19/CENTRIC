import { useEffect, useState } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { Menu, Search, ShoppingBag, X } from "lucide-react"
import Container from "../core/components/Container"
import LanguageSwitcher from "../core/components/LanguageSwitcher"
import Logo from "../core/components/Logo"
import { useLanguage } from "../core/hooks/useLanguage"
import { ROUTES } from "../app/routes/routes"
import NavSearch from "./NavSearch"
import { NAV_LINKS } from "./navLinks"

interface NavbarProps {
  readonly cartCount?: number
}

export default function Navbar({ cartCount = 0 }: NavbarProps) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { pathname } = useLocation()


  useEffect(() => {
    setSearchOpen(false)
  }, [pathname])

  const close = () => setOpen(false)

  function toggleSearch() {
    setOpen(false)
    setSearchOpen((value) => !value)
  }

  const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative flex h-full items-center font-label text-label uppercase tracking-[0.15em] transition-colors ${
      isActive
        ? "font-bold text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary"
        : "text-muted hover:text-ink"
    }`

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `py-3 font-label text-label uppercase tracking-[0.15em] ${
      isActive ? "font-bold text-primary" : "text-ink"
    }`

  const searchButton = (
    <button
      type="button"
      onClick={toggleSearch}
      aria-label={t("nav.search")}
      aria-expanded={searchOpen}
      className="p-2 text-ink hover:text-primary"
    >
      <Search size={20} />
    </button>
  )

  const cartLink = (
    <Link to={ROUTES.cart} aria-label={t("nav.cart")} className="relative p-2 text-ink hover:text-primary">
      <ShoppingBag size={20} />
      {cartCount > 0 && (
        <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center bg-primary px-1 font-label text-[10px] font-bold text-white">
          {cartCount}
        </span>
      )}
    </Link>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card">
      <Container>
        <div className="flex h-16 items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-4">
            <Link to={ROUTES.home} aria-label={t("common.appName")}>
              <Logo className="text-xl" />
            </Link>
            <span className="hidden h-4 w-px bg-line xl:block" />
            <span className="hidden font-label text-caption uppercase tracking-[0.2em] text-muted xl:block">
              {t("nav.tagline")}
            </span>
          </div>

          <nav className="hidden h-full items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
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

          <div className="hidden items-center justify-end gap-5 lg:flex">
            <LanguageSwitcher />
            {searchButton}
            {cartLink}
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            {searchButton}
            {cartLink}
            <button
              type="button"
              onClick={() => {
                setSearchOpen(false)
                setOpen((value) => !value)
              }}
              aria-label={t("nav.menu")}
              aria-expanded={open}
              className="p-2 text-ink"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </Container>

      {searchOpen && <NavSearch onClose={() => setSearchOpen(false)} />}

      {open && (
        <div className="border-t border-line bg-card lg:hidden">
          <Container className="flex flex-col py-4">
            {NAV_LINKS.map((link) => (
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
            <div className="mt-3 border-t border-line pt-4">
              <LanguageSwitcher />
            </div>
          </Container>
        </div>
      )}
    </header>
  )
}