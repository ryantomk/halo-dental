"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Calendar, Phone, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { defaultLocale, locales, localeNames, type Locale } from "@/lib/i18n";

interface NavLinkItem {
  key: string;
  label: string;
  path: string;
}

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  links: NavLinkItem[];
  locale: Locale;
  localelessPath: string;
  isActive: (path: string) => boolean;
  href: (path: string) => string;
  languageLabel: string;
  switchLanguageLabel: (name: string) => string;
  bookLabel: string;
}

export default function MobileNav({
  isOpen,
  onClose,
  onOpenSearch,
  links,
  locale,
  localelessPath,
  isActive,
  href,
  languageLabel,
  switchLanguageLabel,
  bookLabel,
}: MobileNavProps) {
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Lock background scroll and manage focus / Escape when mobile menu is open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => {
      firstLinkRef.current?.focus();
    }, 60);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Backdrop overlay */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 top-full h-screen bg-black/50 backdrop-blur-xs transition-opacity duration-300 lg:hidden",
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        )}
      />

      {/* Animated Drawer */}
      <div
        id="mobile-menu"
        aria-hidden={!isOpen}
        className={cn(
          "absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-white/15 bg-brand-midnight px-4 pb-6 pt-3 shadow-2xl transition-all duration-300 ease-out lg:hidden",
          isOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-3 opacity-0"
        )}
      >
        {/* Quick Search inside mobile menu */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenSearch();
          }}
          tabIndex={isOpen ? 0 : -1}
          className="mb-3 flex w-full items-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white/75 transition-colors hover:border-brand-gold/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
        >
          <Search className="h-4 w-4 text-brand-gold" aria-hidden="true" />
          <span>{locale === "ml" ? "ചികിത്സകൾ തിരയുക..." : "Search treatments & pages..."}</span>
        </button>

        <nav aria-label="Mobile Primary">
          <ul className="flex flex-col gap-1">
            {links.map((link, index) => {
              const active = isActive(link.path);
              return (
                <li
                  key={link.path}
                  style={{
                    transitionDelay: isOpen ? `${index * 35}ms` : "0ms",
                  }}
                  className={cn(
                    "transition-all duration-300",
                    isOpen ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"
                  )}
                >
                  <Link
                    ref={index === 0 ? firstLinkRef : undefined}
                    href={href(link.path)}
                    tabIndex={isOpen ? 0 : -1}
                    aria-current={active ? "page" : undefined}
                    onClick={onClose}
                    className={cn(
                      "flex min-h-[44px] items-center justify-between rounded-lg px-3.5 py-2.5 text-base font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                      active && "bg-white/10 font-semibold text-brand-gold"
                    )}
                  >
                    <span>{link.label}</span>
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" aria-hidden="true" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Language Toggle */}
        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-xs uppercase tracking-wider text-white/55">{languageLabel}</span>
          <div
            role="group"
            aria-label={languageLabel}
            className="inline-flex items-center gap-0.5 rounded-full border border-white/15 bg-white/5 p-1"
          >
            {locales.map((loc) => {
              const isCurrent = loc === locale;
              const targetPrefix = loc === defaultLocale ? "" : `/${loc}`;
              const targetHref =
                localelessPath === "/" ? targetPrefix || "/" : `${targetPrefix}${localelessPath}`;

              return (
                <Link
                  key={loc}
                  href={targetHref}
                  hrefLang={loc}
                  lang={loc}
                  tabIndex={isOpen ? 0 : -1}
                  aria-current={isCurrent ? "true" : undefined}
                  aria-label={switchLanguageLabel(localeNames[loc])}
                  onClick={onClose}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                    isCurrent
                      ? "bg-brand-gold font-semibold text-brand-charcoal"
                      : "text-white/75 hover:text-white"
                  )}
                >
                  {loc === "en" ? "EN" : localeNames[loc]}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Link
            href={href("/booking")}
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            className="btn-shimmer inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-brand-gold px-5 py-3 text-center text-base font-semibold text-brand-charcoal transition-all hover:bg-brand-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            {bookLabel}
          </Link>
          <a
            href="tel:+918547085403"
            tabIndex={isOpen ? 0 : -1}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-white/20 bg-white/5 px-4 py-3 text-sm font-medium text-white transition-colors hover:border-brand-gold hover:text-brand-gold"
          >
            <Phone className="h-4 w-4 text-brand-gold" aria-hidden="true" />
            +91 85470 85403
          </a>
        </div>
      </div>
    </>
  );
}
