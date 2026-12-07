"use client";

import { useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "918547085403";
const DEFAULT_MESSAGE = "Hi, I would like to book an appointment at Halo Dental.";

export default function FloatingWhatsAppButton() {
  const t = useTranslations("floating");
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <aside
      aria-label={t("whatsappAria")}
      data-print-hide="true"
      className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("whatsappAria")}
        className="group relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-all duration-300 hover:scale-105 hover:bg-[#20ba5c] hover:shadow-xl active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#25D366]/40 animate-ping opacity-25 motion-reduce:hidden"
        />
        <MessageCircle className="relative h-6 w-6 sm:h-7 sm:w-7 transition-transform group-hover:rotate-12" aria-hidden="true" />
        {/* Tooltip for desktop */}
        <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md bg-brand-midnight/95 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-md backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:inline-block">
          {t("whatsappTooltip")}
        </span>
      </a>
    </aside>
  );
}
