"use client";

import Link from "next/link";
import {
  Anchor,
  ArrowRight,
  Calendar,
  HeartHandshake,
  Layers,
  Scan,
  Shield,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import TiltCard from "@/components/ui/TiltCard";

const ICON_MAP: Record<string, LucideIcon> = {
  "smile-makeovers": Smile,
  "clear-aligners": Layers,
  "dental-implants": Anchor,
  "root-canal-treatment": ShieldCheck,
  "teeth-whitening": Sparkles,
  veneers: Wand2,
  orthodontics: Layers,
  "general-dentistry": Stethoscope,
  "pediatric-dentistry": HeartHandshake,
  "crowns-bridges": Shield,
  "digital-diagnostics": Scan,
};

interface ServiceCardProps {
  slug: string;
  name: string;
  category: string;
  description: string;
  detailsHref: string;
  bookingHref: string;
  detailsLabel: string;
  bookLabel: string;
  className?: string;
}

export default function ServiceCard({
  slug,
  name,
  category,
  description,
  detailsHref,
  bookingHref,
  detailsLabel,
  bookLabel,
  className,
}: ServiceCardProps) {
  const Icon = ICON_MAP[slug] || Stethoscope;

  return (
    <TiltCard
      className={cn(
        "group relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-brand-charcoal/10 bg-white p-6 shadow-sm transition-all duration-300 hover:border-brand-gold/50 hover:shadow-xl sm:p-7",
        className
      )}
    >
      {/* Subtle animated gold top accent bar */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2.5px] origin-left scale-x-0 bg-brand-gold transition-transform duration-300 group-hover:scale-x-100"
      />

      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/10 text-brand-gold transition-all duration-300 group-hover:scale-105 group-hover:bg-brand-gold group-hover:text-brand-charcoal">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="rounded-full bg-brand-linen px-2.5 py-0.5 text-[11px] font-medium text-brand-charcoal/70">
            {category}
          </span>
        </div>

        <h3 className="mt-5 font-display text-xl font-semibold text-brand-charcoal transition-colors group-hover:text-brand-midnight">
          {name}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/70">
          {description}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-brand-charcoal/10 pt-4 text-xs font-medium">
        <Link
          href={detailsHref}
          className="link-underline-gold inline-flex items-center gap-1 text-brand-charcoal transition-colors hover:text-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded"
        >
          {detailsLabel}
          <ArrowRight className="h-3.5 w-3.5 text-brand-gold transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
        <Link
          href={bookingHref}
          className="inline-flex items-center gap-1 rounded-md bg-brand-gold/15 px-2.5 py-1 font-semibold text-brand-charcoal transition-colors hover:bg-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
        >
          <Calendar className="h-3 w-3" aria-hidden="true" />
          {bookLabel}
        </Link>
      </div>
    </TiltCard>
  );
}
