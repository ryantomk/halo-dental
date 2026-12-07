"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Sparkles, X } from "lucide-react";
import { defaultLocale } from "@/lib/i18n";

const STORAGE_KEY = "halo_announcement_dismissed_v1";

export default function AnnouncementBanner() {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      setDismissed(saved === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  if (dismissed) return null;

  const isMl = pathname.startsWith("/ml");
  const prefix = isMl ? "/ml" : defaultLocale === "en" ? "" : `/${defaultLocale}`;

  return (
    <div
      role="region"
      aria-label={isMl ? "ക്ലിനിക്ക് അറിയിപ്പ്" : "Clinic announcement"}
      data-print-hide="true"
      className="relative border-b border-brand-gold/25 bg-brand-charcoal text-white"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center sm:justify-start sm:text-left">
          <Sparkles className="hidden h-3.5 w-3.5 flex-shrink-0 text-brand-gold sm:inline-block" aria-hidden="true" />
          <p className="truncate text-white/90">
            {isMl ? (
              <>
                <span className="font-semibold text-brand-gold">അങ്ങാടിപ്പുറം ക്ലിനിക്ക്:</span>{" "}
                തിങ്കൾ – ശനി 9:00 AM – 8:00 PM · തത്സമയ ഓൺലൈൻ സ്ലോട്ട് ബുക്കിംഗ് ലഭ്യമാണ്.
              </>
            ) : (
              <>
                <span className="font-semibold text-brand-gold">Angadipuram Clinic:</span>{" "}
                Mon – Sat, 9:00 AM – 8:00 PM · Real-time online consultation slots open.
              </>
            )}
          </p>
          <Link
            href={`${prefix}/booking`}
            className="hidden flex-shrink-0 items-center gap-1 rounded-full bg-brand-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand-gold transition-colors hover:bg-brand-gold hover:text-brand-charcoal sm:inline-flex"
          >
            <Calendar className="h-3 w-3" aria-hidden="true" />
            {isMl ? "ബുക്ക് ചെയ്യുക" : "Book Now"}
          </Link>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label={isMl ? "അറിയിപ്പ് അടയ്ക്കുക" : "Dismiss announcement"}
          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
