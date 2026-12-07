"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Anchor,
  ArrowRight,
  Bookmark,
  Calendar,
  HeartHandshake,
  Layers,
  Scan,
  Search,
  Shield,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
  Wand2,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import TiltCard from "@/components/ui/TiltCard";
import Reveal from "@/components/ui/Reveal";
import { useToast } from "@/components/ui/Toast";

export interface CatalogServiceItem {
  id?: string;
  slug: string;
  category?: string;
  name: string;
  description: string;
  image_url?: string | null;
}

interface ServicesCatalogClientProps {
  services: CatalogServiceItem[];
  locale: string;
  prefix: string;
  detailsLabel: string;
  bookLabel: string;
}

const SAVED_KEY = "halo_saved_services_v1";

function getServiceIcon(slug: string, category?: string | null): LucideIcon {
  switch (slug) {
    case "smile-makeovers":
      return Smile;
    case "clear-aligners":
    case "orthodontics":
      return Layers;
    case "dental-implants":
      return Anchor;
    case "root-canal-treatment":
      return ShieldCheck;
    case "teeth-whitening":
      return Sparkles;
    case "veneers":
      return Wand2;
    case "pediatric-dentistry":
      return HeartHandshake;
    case "crowns-bridges":
      return Shield;
    case "digital-diagnostics":
      return Scan;
    case "general-dentistry":
      return Stethoscope;
  }
  switch (category) {
    case "cosmetic":
      return Sparkles;
    case "orthodontics":
      return Layers;
    case "implants":
      return Anchor;
    case "restorative":
      return ShieldCheck;
    case "pediatric":
      return HeartHandshake;
    default:
      return Stethoscope;
  }
}

export default function ServicesCatalogClient({
  services,
  locale,
  prefix,
  detailsLabel,
  bookLabel,
}: ServicesCatalogClientProps) {
  const isMl = locale === "ml";
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"default" | "az">("default");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedSlugs(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSaved = (slug: string, name: string) => {
    setSavedSlugs((prev) => {
      const exists = prev.includes(slug);
      const next = exists ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      showToast({
        title: exists
          ? isMl
            ? "പട്ടികയിൽ നിന്ന് നീക്കം ചെയ്തു"
            : "Removed from shortlist"
          : isMl
          ? "ചികിത്സ സേവ് ചെയ്തു"
          : "Saved to shortlist",
        description: name,
        variant: exists ? "info" : "success",
        duration: 2200,
      });
      return next;
    });
  };

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(services.map((s) => (s.category || "general").toLowerCase()))
    );
    return ["all", ...unique];
  }, [services]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = services.filter((svc) => {
      const cat = (svc.category || "general").toLowerCase();
      if (selectedCategory !== "all" && cat !== selectedCategory) return false;
      if (showSavedOnly && !savedSlugs.includes(svc.slug)) return false;
      if (!q) return true;
      return (
        svc.name.toLowerCase().includes(q) ||
        svc.description.toLowerCase().includes(q) ||
        cat.includes(q)
      );
    });

    if (sortBy === "az") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [services, searchQuery, selectedCategory, showSavedOnly, savedSlugs, sortBy]);

  return (
    <div>
      {/* Filter & Search Toolbar */}
      <div className="mb-10 rounded-2xl border border-brand-charcoal/10 bg-brand-linen/70 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 lg:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isMl ? "ചികിത്സകൾ തിരയുക..." : "Search dental treatments..."}
              aria-label={isMl ? "ചികിത്സകൾ തിരയുക" : "Search dental treatments"}
              className="w-full rounded-xl border border-brand-charcoal/15 bg-white py-2.5 pl-10 pr-9 text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={isMl ? "തിരയൽ മായ്ക്കുക" : "Clear search"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-brand-charcoal/45 hover:text-brand-charcoal"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Sort & Shortlist Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowSavedOnly((s) => !s)}
              aria-pressed={showSavedOnly}
              className={cn(
                "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                showSavedOnly
                  ? "border-brand-gold bg-brand-gold text-brand-charcoal shadow-sm"
                  : "border-brand-charcoal/15 bg-white text-brand-charcoal hover:border-brand-gold/60"
              )}
            >
              <Bookmark
                className={cn("h-3.5 w-3.5", showSavedOnly ? "fill-brand-charcoal" : "text-brand-gold")}
                aria-hidden="true"
              />
              <span>
                {isMl ? "സേവ് ചെയ്തവ" : "Saved"} ({savedSlugs.length})
              </span>
            </button>

            <label className="sr-only" htmlFor="services-sort">
              {isMl ? "ക്രമീകരിക്കുക" : "Sort treatments"}
            </label>
            <select
              id="services-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "default" | "az")}
              className="min-h-[38px] rounded-xl border border-brand-charcoal/15 bg-white px-3 py-1.5 text-xs font-medium text-brand-charcoal focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
            >
              <option value="default">{isMl ? "ശുപാർശ ചെയ്ത ക്രമം" : "Recommended order"}</option>
              <option value="az">{isMl ? "പേര് (A–Z)" : "Alphabetical (A–Z)"}</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 2 && (
          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label={isMl ? "വിഭാഗങ്ങൾ" : "Treatment categories"}>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              const label =
                cat === "all"
                  ? isMl
                    ? "എല്ലാം"
                    : "All Treatments"
                  : cat.charAt(0).toUpperCase() + cat.slice(1);
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                    active
                      ? "bg-brand-midnight text-white shadow-sm"
                      : "bg-white text-brand-charcoal/75 border border-brand-charcoal/10 hover:border-brand-gold/50 hover:text-brand-charcoal"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-brand-charcoal/10 bg-brand-linen/40 px-6 py-12 text-center">
          <p className="font-display text-lg font-medium text-brand-charcoal">
            {isMl ? "നിങ്ങൾ തിരഞ്ഞ ചികിത്സ കണ്ടെത്തിയില്ല." : "No matching treatments found."}
          </p>
          <p className="mt-1.5 text-sm text-brand-charcoal/65">
            {isMl
              ? "ഫിൽട്ടറുകൾ മാറ്റി വീണ്ടും ശ്രമിക്കുക."
              : "Try clearing your search or switching category filters."}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
              setShowSavedOnly(false);
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-brand-gold px-4 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-gold/90"
          >
            {isMl ? "എല്ലാം കാണിക്കുക" : "Reset filters"}
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
          {filtered.map((service, idx) => {
            const Icon = getServiceIcon(service.slug, service.category);
            const isSaved = savedSlugs.includes(service.slug);
            const bookingHref = service.id
              ? `${prefix}/booking?service=${service.id}`
              : `${prefix}/booking`;

            return (
              <li key={service.slug} className="h-full">
                <Reveal variant="fade-up" delay={Math.min(idx * 45, 250)} className="h-full">
                  <TiltCard className="group relative flex h-full flex-col rounded-xl border border-brand-charcoal/10 bg-brand-ivory p-6 shadow-sm transition-all hover:border-brand-gold/50 hover:shadow-lg sm:p-7">
                    <button
                      type="button"
                      onClick={() => toggleSaved(service.slug, service.name)}
                      aria-label={
                        isSaved
                          ? `${isMl ? "സേവ് ചെയ്തതിൽ നിന്ന് മാറ്റുക" : "Remove from shortlist"}: ${service.name}`
                          : `${isMl ? "സേവ് ചെയ്യുക" : "Save treatment"}: ${service.name}`
                      }
                      aria-pressed={isSaved}
                      className={cn(
                        "absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                        isSaved
                          ? "border-brand-gold bg-brand-gold text-brand-charcoal shadow-sm"
                          : "border-brand-charcoal/15 bg-white/80 text-brand-charcoal/55 hover:border-brand-gold hover:text-brand-charcoal"
                      )}
                    >
                      <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-brand-charcoal")} aria-hidden="true" />
                    </button>

                    {service.image_url ? (
                      <div className="relative mb-4 h-48 w-full overflow-hidden rounded-lg bg-brand-charcoal/5">
                        <Image
                          src={service.image_url}
                          alt={service.name}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      </div>
                    ) : (
                      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-gold/15 transition-colors group-hover:bg-brand-gold">
                        <Icon
                          className="h-6 w-6 text-brand-gold transition-colors group-hover:text-brand-charcoal"
                          aria-hidden="true"
                        />
                      </span>
                    )}

                    <h3 className="mt-5 font-display text-xl font-semibold text-brand-charcoal">
                      {service.name}
                    </h3>

                    <p className="mt-2 flex-1 text-[15px] leading-relaxed text-brand-charcoal/70">
                      {service.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-brand-charcoal/10 pt-4">
                      <Link
                        href={`${prefix}/services/${service.slug}`}
                        className="link-underline-gold inline-flex items-center gap-1.5 text-sm font-medium text-brand-charcoal hover:text-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded"
                      >
                        {detailsLabel}
                        <ArrowRight
                          className="h-4 w-4 text-brand-gold transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                      <Link
                        href={bookingHref}
                        className="inline-flex items-center gap-1 rounded-md bg-brand-gold/20 px-2.5 py-1 text-xs font-semibold text-brand-charcoal transition-colors hover:bg-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                      >
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {bookLabel}
                      </Link>
                    </div>
                  </TiltCard>
                </Reveal>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
