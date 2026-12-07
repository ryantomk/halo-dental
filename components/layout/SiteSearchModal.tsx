"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  HelpCircle,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { defaultLocale } from "@/lib/i18n";

interface SearchEntry {
  id: string;
  titleEn: string;
  titleMl: string;
  subtitleEn: string;
  subtitleMl: string;
  category: "service" | "page" | "faq";
  href: string;
  keywords: string;
}

const SEARCH_INDEX: SearchEntry[] = [
  // 11 Verified Treatments
  {
    id: "svc-smile-makeovers",
    titleEn: "Smile Makeovers",
    titleMl: "സ്മൈൽ മേക്ക്ഓവർ",
    subtitleEn: "Cosmetic Dentistry · Tailored aesthetic smile planning",
    subtitleMl: "കോസ്മെറ്റിക് ഡെന്റിസ്ട്രി",
    category: "service",
    href: "/services/smile-makeovers",
    keywords: "smile makeover aesthetic veneers whitening cosmetic bonding",
  },
  {
    id: "svc-clear-aligners",
    titleEn: "Clear Aligners",
    titleMl: "ക്ലിയർ അലൈനറുകൾ",
    subtitleEn: "Orthodontics · Virtually invisible teeth straightening",
    subtitleMl: "ഓർത്തോഡോണ്ടിക്സ് · അദൃശ്യ അലൈനറുകൾ",
    category: "service",
    href: "/services/clear-aligners",
    keywords: "clear aligners invisible braces straightening orthodontics",
  },
  {
    id: "svc-dental-implants",
    titleEn: "Dental Implants",
    titleMl: "ഡെന്റൽ ഇംപ്ലാന്റുകൾ",
    subtitleEn: "Implants & Restorative · Permanent tooth replacement",
    subtitleMl: "ഇംപ്ലാന്റുകൾ & റീസ്റ്റോറേറ്റീവ്",
    category: "service",
    href: "/services/dental-implants",
    keywords: "dental implants titanium tooth replacement missing teeth crown",
  },
  {
    id: "svc-root-canal",
    titleEn: "Root Canal Treatment",
    titleMl: "റൂട്ട് കനാൽ ചികിത്സ",
    subtitleEn: "Endodontics · Gentle, pain-free tooth preservation",
    subtitleMl: "എൻഡോഡോണ്ടിക്സ് · വേദനയില്ലാത്ത ചികിത്സ",
    category: "service",
    href: "/services/root-canal-treatment",
    keywords: "root canal rct toothache pain endodontics infection",
  },
  {
    id: "svc-teeth-whitening",
    titleEn: "Teeth Whitening",
    titleMl: "ടീത്ത് വൈറ്റനിംഗ്",
    subtitleEn: "Cosmetic Dentistry · Single-visit in-clinic brightening",
    subtitleMl: "കോസ്മെറ്റിക് ഡെന്റിസ്ട്രി · പല്ല് വെളുപ്പിക്കൽ",
    category: "service",
    href: "/services/teeth-whitening",
    keywords: "teeth whitening bleaching stains brightening coffee tea",
  },
  {
    id: "svc-veneers",
    titleEn: "Porcelain Veneers",
    titleMl: "പോർസലൈൻ വെനീറുകൾ",
    subtitleEn: "Cosmetic Dentistry · Custom ceramic smile facings",
    subtitleMl: "കോസ്മെറ്റിക് ഡെന്റിസ്ട്രി · വെനീറുകൾ",
    category: "service",
    href: "/services/veneers",
    keywords: "porcelain veneers gaps chips ceramic facings",
  },
  {
    id: "svc-orthodontics",
    titleEn: "Orthodontics & Braces",
    titleMl: "ക്ലിപ്പുകളും ബ്രേസുകളും",
    subtitleEn: "Orthodontics · Custom alignment & bite correction",
    subtitleMl: "ഓർത്തോഡോണ്ടിക്സ് · ബ്രേസുകൾ",
    category: "service",
    href: "/services/orthodontics",
    keywords: "braces metal ceramic orthodontics crowding bite",
  },
  {
    id: "svc-general",
    titleEn: "General & Preventive Care",
    titleMl: "ജനറൽ & പ്രിവന്റീവ് കെയർ",
    subtitleEn: "General Dentistry · Check-ups, cleaning & fillings",
    subtitleMl: "ജനറൽ ഡെന്റിസ്ട്രി · ക്ലീനിംഗ്, ചെക്കപ്പ്",
    category: "service",
    href: "/services/general-dentistry",
    keywords: "checkup cleaning scaling polishing filling cavity general",
  },
  {
    id: "svc-pediatric",
    titleEn: "Pediatric Dentistry",
    titleMl: "പീഡിയാട്രിക് ഡെന്റിസ്ട്രി",
    subtitleEn: "Children's Dental Care · Gentle care for kids & teens",
    subtitleMl: "കുട്ടികളുടെ ദന്തചികിത്സ",
    category: "service",
    href: "/services/pediatric-dentistry",
    keywords: "kids children pediatric baby teeth gentle",
  },
  {
    id: "svc-crowns",
    titleEn: "Crowns & Fixed Bridges",
    titleMl: "ക്രൗണുകളും ബ്രിഡ്ജുകളും",
    subtitleEn: "Restorative Dentistry · Precision ceramic crowns & bridges",
    subtitleMl: "റീസ്റ്റോറേറ്റീവ് ഡെന്റിസ്ട്രി",
    category: "service",
    href: "/services/crowns-bridges",
    keywords: "crowns bridges zirconia ceramic cap",
  },
  {
    id: "svc-diagnostics",
    titleEn: "Digital Radiography & Diagnostics",
    titleMl: "ഡിജിറ്റൽ എക്സ്-റേ & പരിശോധന",
    subtitleEn: "Diagnostics · Low-radiation digital imaging",
    subtitleMl: "ഡയഗ്നോസ്റ്റിക്സ് · ഡിജിറ്റൽ എക്സ്-റേ",
    category: "service",
    href: "/services/digital-diagnostics",
    keywords: "xray digital radiography scan diagnostics",
  },
  // Pages
  {
    id: "pg-booking",
    titleEn: "Book Online Appointment",
    titleMl: "ഓൺലൈൻ അപ്പോയിന്റ്മെന്റ് ബുക്കിംഗ്",
    subtitleEn: "Live time slots · Mon–Sat 9:00 AM – 8:00 PM",
    subtitleMl: "തത്സമയ സ്ലോട്ടുകൾ തിരഞ്ഞെടുക്കാം",
    category: "page",
    href: "/booking",
    keywords: "book appointment schedule slot time consultation",
  },
  {
    id: "pg-about",
    titleEn: "About Dr. Haseeb & Clinic",
    titleMl: "ഡോ. ഹസീബും ക്ലിനിക്കും",
    subtitleEn: "Chief Dental Surgeon & Specialist Orthodontist",
    subtitleMl: "ചീഫ് ഡെന്റൽ സർജൻ & ഓർത്തോഡോണ്ടിസ്റ്റ്",
    category: "page",
    href: "/about",
    keywords: "dr haseeb doctor about clinic sterilization angadipuram",
  },
  {
    id: "pg-gallery",
    titleEn: "Smile Transformation Gallery",
    titleMl: "സ്മൈൽ ഗാലറി",
    subtitleEn: "Before & after clinical outcomes",
    subtitleMl: "ചികിത്സാ ഫലങ്ങളുടെ ഗാലറി",
    category: "page",
    href: "/gallery",
    keywords: "gallery before after photos results smiles",
  },
  {
    id: "pg-blog",
    titleEn: "Dental Health Blog & Guides",
    titleMl: "ദന്താരോഗ്യ ബ്ലോഗ്",
    subtitleEn: "Oral care articles by Dr. Haseeb",
    subtitleMl: "ദന്താരോഗ്യ ലേഖനങ്ങൾ",
    category: "page",
    href: "/blog",
    keywords: "blog articles guides oral care tips",
  },
  {
    id: "pg-contact",
    titleEn: "Contact, Map & Working Hours",
    titleMl: "വിലാസവും ഫോൺ നമ്പറും",
    subtitleEn: "Near Soundharya Silks, Railway Station, Angadipuram",
    subtitleMl: "അങ്ങാടിപ്പുറം റെയിൽവേ സ്റ്റേഷന് സമീപം",
    category: "page",
    href: "/contact",
    keywords: "contact address phone whatsapp location map hours timing sunday",
  },
  {
    id: "faq-general",
    titleEn: "Frequently Asked Questions (FAQ)",
    titleMl: "പതിവായി ചോദിക്കുന്ന ചോദ്യങ്ങൾ",
    subtitleEn: "Booking, pain management, aligners & sterilization",
    subtitleMl: "ചികിത്സകളെക്കുറിച്ചുള്ള സംശയങ്ങളും ഉത്തരങ്ങളും",
    category: "faq",
    href: "/faq",
    keywords: "faq questions answers pain sterilization cost hours emergency",
  },
];

interface SiteSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: string;
}

export default function SiteSearchModal({ isOpen, onClose, locale }: SiteSearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const isMl = locale === "ml";
  const prefix = locale === defaultLocale ? "" : `/${locale}`;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_INDEX.slice(0, 8);
    return SEARCH_INDEX.filter((item) => {
      const haystack = `${item.titleEn} ${item.titleMl} ${item.subtitleEn} ${item.subtitleMl} ${item.keywords}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === "Enter" && results[activeIndex]) {
        e.preventDefault();
        router.push(`${prefix}${results[activeIndex].href}`);
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose, results, activeIndex, prefix, router]);

  if (!isOpen) return null;

  const navigateTo = (href: string) => {
    router.push(`${prefix}${href}`);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isMl ? "സൈറ്റിൽ തിരയുക" : "Search Halo Dental"}
      className="fixed inset-0 z-[80] flex items-start justify-center bg-brand-charcoal/70 px-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-toast-in w-full max-w-2xl overflow-hidden rounded-2xl border border-brand-gold/30 bg-white shadow-2xl">
        {/* Search Bar */}
        <div className="flex items-center gap-3 border-b border-brand-charcoal/10 bg-brand-linen/60 px-4 py-3.5">
          <Search className="h-5 w-5 flex-shrink-0 text-brand-gold" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={
              isMl
                ? "ചികിത്സകൾ, അലൈനറുകൾ, ഡോക്ടർ, സമയം എന്നിവ തിരയുക..."
                : "Search treatments, aligners, implants, FAQ, hours..."
            }
            aria-label={isMl ? "തിരയുക" : "Search query"}
            className="w-full bg-transparent text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={isMl ? "അടയ്ക്കുക" : "Close search"}
            className="rounded-lg p-1.5 text-brand-charcoal/50 transition-colors hover:bg-brand-ivory hover:text-brand-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-brand-charcoal">
                {isMl ? "ഫലങ്ങളൊന്നും കണ്ടെത്തിയില്ല." : "No matching treatments or pages found."}
              </p>
              <p className="mt-1 text-xs text-brand-charcoal/60">
                {isMl
                  ? "മറ്റൊരു വാക്ക് തിരയുകയോ നേരിട്ട് ബുക്ക് ചെയ്യുകയോ ചെയ്യാം."
                  : "Try searching for veneers, whitening, implants, or book a consultation directly."}
              </p>
            </div>
          ) : (
            <ul role="listbox" className="space-y-1">
              {results.map((item, idx) => {
                const selected = idx === activeIndex;
                const Icon =
                  item.category === "service"
                    ? Stethoscope
                    : item.category === "faq"
                    ? HelpCircle
                    : item.href === "/contact"
                    ? MapPin
                    : Sparkles;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(item.href)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                        selected ? "bg-brand-ivory" : "hover:bg-brand-linen/70"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg transition-colors",
                            selected
                              ? "bg-brand-gold text-brand-charcoal"
                              : "bg-brand-gold/15 text-brand-gold"
                          )}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-brand-charcoal">
                            {isMl ? item.titleMl : item.titleEn}
                          </p>
                          <p className="truncate text-xs text-brand-charcoal/65">
                            {isMl ? item.subtitleMl : item.subtitleEn}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={cn(
                          "h-4 w-4 flex-shrink-0 transition-transform",
                          selected ? "translate-x-0.5 text-brand-gold" : "text-brand-charcoal/30"
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-charcoal/10 bg-brand-linen/60 px-4 py-2.5 text-xs text-brand-charcoal/65">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo("/booking")}
              className="inline-flex items-center gap-1 rounded-md bg-brand-gold px-2.5 py-1 font-semibold text-brand-charcoal hover:bg-brand-gold/90"
            >
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {isMl ? "ബുക്കിംഗ്" : "Book Online"}
            </button>
            <a
              href="tel:+918547085403"
              className="inline-flex items-center gap-1 rounded-md border border-brand-charcoal/15 bg-white px-2.5 py-1 font-medium text-brand-charcoal hover:border-brand-gold"
            >
              <Phone className="h-3 w-3 text-brand-gold" aria-hidden="true" />
              +91 85470 85403
            </a>
            <a
              href="https://wa.me/918547085403"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md bg-[#25D366]/15 px-2.5 py-1 font-medium text-brand-charcoal hover:bg-[#25D366]/25"
            >
              <MessageCircle className="h-3 w-3 text-[#25D366]" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
          <span className="hidden text-[11px] sm:inline">Esc {isMl ? "അടയ്ക്കാൻ" : "to close"}</span>
        </div>
      </div>
    </div>
  );
}
