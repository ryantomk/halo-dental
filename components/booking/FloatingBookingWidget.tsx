"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Calendar } from "lucide-react";
import { defaultLocale } from "@/lib/i18n";

export default function FloatingBookingWidget() {
  const t = useTranslations("floating");
  const pathname = usePathname();

  // If already on booking page, hide floating widget
  if (pathname.includes("/booking")) {
    return null;
  }

  const locale = pathname.startsWith("/ml") ? "ml" : defaultLocale;
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  const bookingHref = `${prefix}/booking`;

  return (
    <aside
      aria-label={t("bookingAria")}
      data-print-hide="true"
      className="fixed bottom-4 left-4 z-40 sm:bottom-6 sm:left-6"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <Link
        href={bookingHref}
        aria-label={t("bookingAria")}
        className="btn-shimmer group flex min-h-[44px] items-center gap-2 rounded-full bg-brand-gold px-4 py-2.5 text-xs font-semibold text-brand-charcoal shadow-lg shadow-brand-midnight/25 transition-all duration-300 hover:scale-105 hover:bg-brand-gold/90 hover:shadow-xl active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:gap-2.5 sm:px-5 sm:py-3 sm:text-sm"
      >
        <Calendar className="h-4 w-4 flex-shrink-0 transition-transform group-hover:-rotate-12" aria-hidden="true" />
        <span className="max-w-[160px] truncate tracking-wide sm:max-w-none">
          {t("bookingText")}
        </span>
      </Link>
    </aside>
  );
}
