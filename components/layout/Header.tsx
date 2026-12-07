"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { defaultLocale, locales, localeNames, type Locale } from "@/lib/i18n";
import MobileNav from "./MobileNav";
import SiteSearchModal from "./SiteSearchModal";
import MagneticButton from "@/components/ui/MagneticButton";

const NAV_LINKS = [
  { key: "home", path: "/" },
  { key: "about", path: "/about" },
  { key: "services", path: "/services" },
  { key: "gallery", path: "/gallery" },
  { key: "faq", path: "/faq" },
  { key: "blog", path: "/blog" },
  { key: "contact", path: "/contact" },
] as const;

const linkClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-midnight";

function LanguageToggle({
  currentLocale,
  localelessPath,
  className,
}: {
  currentLocale: Locale;
  localelessPath: string;
  className?: string;
}) {
  const tHeader = useTranslations("header");

  return (
    <div
      role="group"
      aria-label={tHeader("language")}
      className={cn("inline-flex items-center gap-0.5 rounded-full border border-white/15 bg-white/5 p-1", className)}
    >
      {locales.map((loc) => {
        const isCurrent = loc === currentLocale;
        const targetPrefix = loc === defaultLocale ? "" : `/${loc}`;
        const targetHref = localelessPath === "/" ? targetPrefix || "/" : `${targetPrefix}${localelessPath}`;

        return (
          <Link
            key={loc}
            href={targetHref}
            hrefLang={loc}
            lang={loc}
            aria-current={isCurrent ? "true" : undefined}
            aria-label={tHeader("switchLanguage", { name: localeNames[loc] })}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
              linkClasses,
              isCurrent ? "bg-brand-gold font-semibold text-brand-charcoal" : "text-white/70 hover:text-white"
            )}
          >
            {loc === "en" ? "EN" : localeNames[loc]}
          </Link>
        );
      })}
    </div>
  );
}

export default function Header() {
  const t = useTranslations("nav");
  const tCta = useTranslations("cta");
  const tHeader = useTranslations("header");
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Derive current locale from pathname (English = defaultLocale "", Malayalam = "/ml")
  const locale = pathname.startsWith("/ml") ? "ml" : defaultLocale;
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  const localelessPath =
    prefix && pathname.startsWith(prefix) ? pathname.slice(prefix.length) || "/" : pathname;

  const href = (path: string) => `${prefix}${path}`;
  const isActive = (path: string) =>
    path === "/" ? localelessPath === "/" : localelessPath.startsWith(path);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route navigation
  useEffect(() => {
    setIsOpen(false);
    setIsSearchOpen(false);
  }, [pathname]);

  // Global Cmd+K / Ctrl+K shortcut for smart site search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen(false);
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navItems = NAV_LINKS.map((link) => ({
    key: link.key,
    path: link.path,
    label: t(link.key),
  }));

  return (
    <>
      <header
        data-print-hide="true"
        className={cn(
          "sticky top-0 z-50 w-full border-b transition-[box-shadow,border-color,background-color] duration-300",
          isScrolled
            ? "border-white/10 bg-brand-midnight/95 shadow-lg shadow-black/20 backdrop-blur-md"
            : "border-transparent bg-brand-midnight"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand logo & title */}
          <Link
            href={href("/")}
            className={cn("group flex items-center gap-2.5 rounded-md py-1", linkClasses)}
          >
            <svg
              viewBox="0 0 32 32"
              aria-hidden="true"
              focusable="false"
              className="h-7 w-7 flex-shrink-0 transition-transform duration-500 group-hover:rotate-45"
            >
              <circle
                cx="16"
                cy="16"
                r="12"
                fill="none"
                stroke="#C9A96E"
                strokeWidth="2"
                strokeDasharray="62 14"
                strokeLinecap="round"
                transform="rotate(-90 16 16)"
              />
            </svg>
            <span className="font-display text-xl leading-none tracking-tight sm:text-2xl whitespace-nowrap">
              <span className="font-bold text-brand-gold">Halo</span>{" "}
              <span className="text-white">Dental</span>
            </span>
          </Link>

          {/* Desktop Primary Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex">
            <ul className="flex items-center gap-5 xl:gap-7">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.path);
                return (
                  <li key={link.path}>
                    <Link
                      href={href(link.path)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "link-underline-gold relative py-1.5 text-[14px] xl:text-[15px] font-medium text-white/85 transition-colors hover:text-brand-gold",
                        linkClasses,
                        active && "text-white after:!scale-x-100"
                      )}
                    >
                      {t(link.key)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right CTA & Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Search button */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label={locale === "ml" ? "സൈറ്റിൽ തിരയുക" : "Search treatments and pages"}
              title={locale === "ml" ? "തിരയുക (Ctrl+K)" : "Search (Ctrl+K)"}
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-brand-gold/60 hover:bg-white/10 hover:text-brand-gold active:scale-95",
                linkClasses
              )}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <LanguageToggle
              currentLocale={locale}
              localelessPath={localelessPath}
              className="hidden sm:inline-flex"
            />

            {/* Primary booking button points directly to /booking */}
            <MagneticButton className="hidden sm:inline-block">
              <Link
                href={href("/booking")}
                className={cn(
                  "btn-shimmer inline-flex items-center rounded-md bg-brand-gold px-4 py-2 text-sm xl:px-5 xl:py-2.5 xl:text-[15px] font-semibold text-brand-charcoal transition-all hover:bg-brand-gold/90 hover:shadow-md active:scale-[0.98]",
                  linkClasses
                )}
              >
                {tCta("book")}
              </Link>
            </MagneticButton>

            {/* Mobile hamburger menu button */}
            <button
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label={isOpen ? tHeader("closeMenu") : tHeader("openMenu")}
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10 active:scale-95 lg:hidden",
                linkClasses
              )}
            >
              {isOpen ? (
                <X className="h-6 w-6 text-brand-gold" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Animated Mobile Drawer */}
        <MobileNav
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onOpenSearch={() => setIsSearchOpen(true)}
          links={navItems}
          locale={locale}
          localelessPath={localelessPath}
          isActive={isActive}
          href={href}
          languageLabel={tHeader("language")}
          switchLanguageLabel={(name) => tHeader("switchLanguage", { name })}
          bookLabel={tCta("book")}
        />
      </header>

      <SiteSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        locale={locale}
      />
    </>
  );
}
