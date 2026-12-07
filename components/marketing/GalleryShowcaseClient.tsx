"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Expand,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import BeforeAfterSlider from "./BeforeAfterSlider";
import Reveal from "@/components/ui/Reveal";

export interface GalleryDisplayItem {
  id: string;
  title: string;
  description: string | null;
  before_image_url: string;
  after_image_url: string;
  treatment_duration: string | null;
  serviceName: string | null;
}

interface GalleryShowcaseClientProps {
  items: GalleryDisplayItem[];
  locale: string;
  prefix: string;
}

export default function GalleryShowcaseClient({
  items,
  locale,
  prefix,
}: GalleryShowcaseClientProps) {
  const isMl = locale === "ml";
  const [selectedService, setSelectedService] = useState("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => {
      if (it.serviceName) set.add(it.serviceName);
    });
    return ["all", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    if (selectedService === "all") return items;
    return items.filter((it) => it.serviceName === selectedService);
  }, [items, selectedService]);

  const activeLightbox = lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, filtered.length]);

  if (items.length === 0) {
    return (
      <div className="space-y-12">
        <Reveal variant="scale-in">
          <div className="rounded-2xl border border-brand-charcoal/10 bg-white p-6 shadow-sm sm:p-10">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-charcoal/10 bg-brand-linen px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {isMl ? "ഇന്ററാക്ടീവ് താരതമ്യം" : "Interactive Smile Preview"}
              </span>
              <h2 className="mt-3 font-display text-2xl font-medium text-brand-charcoal sm:text-3xl">
                {isMl ? "ചികിത്സയ്ക്ക് മുമ്പും ശേഷവും" : "Before & After Alignment Demonstration"}
              </h2>
            </div>

            <BeforeAfterSlider />
          </div>
        </Reveal>

        <Reveal variant="fade-up" delay={100}>
          <div className="mx-auto max-w-xl rounded-2xl border border-brand-charcoal/10 bg-white p-8 text-center shadow-sm">
            <Sparkles className="mx-auto mb-4 h-10 w-10 text-brand-gold" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-brand-charcoal">
              {isMl ? "പുതിയ കേസുകൾ ഉടൻ ചേർക്കും" : "Curating Clinical Transformations"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/70">
              {isMl
                ? "രോഗികളുടെ സമ്മതത്തോടെയുള്ള കൂടുതൽ കേസുകൾ ഉടൻ പ്രസിദ്ധീകരിക്കുന്നതാണ്. പരിശോധനയ്ക്കായി കൺസൾട്ടേഷൻ ബുക്ക് ചെയ്യുക."
                : "Patient cases with verified clinical consent are published regularly. Book a consultation with Dr. Haseeb to explore what is possible for your smile."}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href={`${prefix}/booking`}
                className="btn-shimmer inline-flex items-center gap-2 rounded-md bg-brand-gold px-5 py-2.5 text-sm font-semibold text-brand-charcoal transition-colors hover:bg-brand-gold/90"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {isMl ? "ബുക്ക് ചെയ്യുക" : "Book Consultation"}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    );
  }

  return (
    <>
      {/* Category Filter Tabs */}
      {categories.length > 2 && (
        <div className="mb-8 flex flex-wrap justify-center gap-2" role="tablist" aria-label={isMl ? "ചികിത്സാ വിഭാഗം" : "Filter gallery"}>
          {categories.map((cat) => {
            const active = selectedService === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedService(cat)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                  active
                    ? "bg-brand-midnight text-white shadow-sm"
                    : "border border-brand-charcoal/10 bg-white text-brand-charcoal/75 hover:border-brand-gold/60 hover:text-brand-charcoal"
                )}
              >
                {cat === "all" ? (isMl ? "എല്ലാം" : "All Results") : cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item, idx) => {
          const isDual =
            item.before_image_url &&
            item.after_image_url &&
            item.before_image_url !== item.after_image_url;

          return (
            <Reveal key={item.id} variant="fade-up" delay={Math.min(idx * 55, 280)}>
              <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-charcoal/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/45 hover:shadow-xl">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`${isMl ? "വലുതായി കാണുക" : "Inspect transformation"}: ${item.title}`}
                  className="relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold"
                >
                  {isDual ? (
                    <div className="grid grid-cols-2 gap-1 bg-brand-charcoal/5 p-1">
                      <div className="relative aspect-square overflow-hidden rounded-l-xl bg-brand-charcoal/10">
                        <Image
                          src={item.before_image_url}
                          alt={`Before treatment: ${item.title} at Halo Dental`}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2 left-2 rounded bg-brand-charcoal/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                          {isMl ? "മുമ്പ്" : "Before"}
                        </span>
                      </div>
                      <div className="relative aspect-square overflow-hidden rounded-r-xl bg-brand-charcoal/10">
                        <Image
                          src={item.after_image_url}
                          alt={`After treatment: ${item.title} at Halo Dental`}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2 right-2 rounded bg-brand-gold/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-charcoal backdrop-blur-sm">
                          {isMl ? "ശേഷം" : "After"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-charcoal/10">
                      <Image
                        src={item.after_image_url || item.before_image_url}
                        alt={`${item.title} at Halo Dental`}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <span className="pointer-events-none absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-midnight/80 text-white opacity-0 shadow-md backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                    <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>

                {/* Content Details */}
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-2 flex items-center justify-between text-xs text-brand-charcoal/60">
                    {item.serviceName && (
                      <span className="rounded-full bg-brand-linen px-2.5 py-0.5 font-medium text-brand-gold">
                        {item.serviceName}
                      </span>
                    )}
                    {item.treatment_duration && (
                      <span className="flex items-center gap-1 font-medium">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.treatment_duration}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-lg font-semibold text-brand-charcoal">
                    {item.title}
                  </h2>

                  {item.description && (
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-brand-charcoal/70">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-5 flex items-center justify-between border-t border-brand-charcoal/10 pt-4">
                    <Link
                      href={`${prefix}/booking`}
                      className="link-underline-gold inline-flex items-center gap-1 text-xs font-semibold text-brand-gold transition-colors hover:text-brand-charcoal"
                    >
                      {isMl ? "കൺസൾട്ടേഷൻ എടുക്കൂ" : "Book similar care"}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="text-xs font-medium text-brand-charcoal/65 hover:text-brand-charcoal"
                    >
                      {isMl ? "വലുതാക്കുക" : "View larger"}
                    </button>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightbox.title}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-brand-charcoal/85 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          <div className="animate-toast-in relative w-full max-w-4xl overflow-hidden rounded-2xl border border-brand-gold/30 bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-brand-charcoal/10 bg-brand-linen px-5 py-4">
              <div className="min-w-0 pr-4">
                {activeLightbox.serviceName && (
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-gold">
                    {activeLightbox.serviceName}
                  </span>
                )}
                <h3 className="truncate font-display text-lg font-semibold text-brand-charcoal sm:text-xl">
                  {activeLightbox.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label={isMl ? "അടയ്ക്കുക" : "Close lightbox"}
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-brand-charcoal/15 bg-white text-brand-charcoal transition-colors hover:border-brand-gold hover:bg-brand-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Visual Body */}
            <div className="max-h-[70vh] overflow-y-auto bg-brand-midnight/5 p-4 sm:p-6">
              {activeLightbox.before_image_url &&
              activeLightbox.after_image_url &&
              activeLightbox.before_image_url !== activeLightbox.after_image_url ? (
                <BeforeAfterSlider
                  beforeImage={activeLightbox.before_image_url}
                  afterImage={activeLightbox.after_image_url}
                  beforeAlt={`Before: ${activeLightbox.title}`}
                  afterAlt={`After: ${activeLightbox.title}`}
                />
              ) : (
                <div className="relative mx-auto aspect-[16/10] max-w-3xl overflow-hidden rounded-xl border border-brand-charcoal/10 bg-white">
                  <Image
                    src={activeLightbox.after_image_url || activeLightbox.before_image_url}
                    alt={activeLightbox.title}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 900px"
                    className="object-contain"
                  />
                </div>
              )}

              {activeLightbox.description && (
                <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-brand-charcoal/75">
                  {activeLightbox.description}
                </p>
              )}
            </div>

            {/* Footer Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-charcoal/10 bg-white px-5 py-3.5">
              <div className="flex items-center gap-2">
                {filtered.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? 0 : (prev - 1 + filtered.length) % filtered.length
                        )
                      }
                      aria-label={isMl ? "മുമ്പത്തെ കേസ്" : "Previous case"}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-brand-charcoal/15 hover:border-brand-gold"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="text-xs font-medium text-brand-charcoal/65">
                      {(lightboxIndex ?? 0) + 1} / {filtered.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? 0 : (prev + 1) % filtered.length
                        )
                      }
                      aria-label={isMl ? "അടുത്ത കേസ്" : "Next case"}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-brand-charcoal/15 hover:border-brand-gold"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <Link
                href={`${prefix}/booking`}
                className="inline-flex items-center gap-1.5 rounded-md bg-brand-gold px-4 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-gold/90"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {isMl ? "കൺസൾട്ടേഷൻ ബുക്ക് ചെയ്യുക" : "Book Similar Consultation"}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
