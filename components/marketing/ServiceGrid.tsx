import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  Anchor,
  ArrowRight,
  Layers,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
  HeartHandshake,
  Scan,
  Shield,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import { defaultLocale } from "@/lib/i18n";
import Reveal from "@/components/ui/Reveal";
import ServiceCard from "./ServiceCard";

export interface ServiceItem {
  slug: string;
  name: string;
  category: string;
  description: string;
  icon: LucideIcon;
}

// 11 verified clinical procedures from project specification & database schema
export const VERIFIED_SERVICES: ServiceItem[] = [
  {
    slug: "smile-makeovers",
    name: "Smile Makeovers",
    category: "Cosmetic Dentistry",
    description: "A tailored aesthetic plan harmonizing teeth alignment, color, and symmetry.",
    icon: Smile,
  },
  {
    slug: "clear-aligners",
    name: "Clear Aligners",
    category: "Orthodontics",
    description: "Virtually invisible, removable aligners designed for discreet teeth straightening.",
    icon: Layers,
  },
  {
    slug: "dental-implants",
    name: "Dental Implants",
    category: "Implants & Restorative",
    description: "Permanent titanium and ceramic replacements designed to restore full chewing and aesthetics.",
    icon: Anchor,
  },
  {
    slug: "root-canal-treatment",
    name: "Root Canal Treatment",
    category: "Endodontics",
    description: "Modern, gentle endodontic care to alleviate pain and preserve your natural tooth.",
    icon: ShieldCheck,
  },
  {
    slug: "teeth-whitening",
    name: "Teeth Whitening",
    category: "Cosmetic Dentistry",
    description: "In-clinic professional whitening lifting everyday coffee, tea, and aging stains.",
    icon: Sparkles,
  },
  {
    slug: "veneers",
    name: "Porcelain Veneers",
    category: "Cosmetic Dentistry",
    description: "Handcrafted porcelain facings correcting chips, minor gaps, and deep discolorations.",
    icon: Wand2,
  },
  {
    slug: "orthodontics",
    name: "Orthodontics & Braces",
    category: "Orthodontics",
    description: "Custom alignment systems correcting crowding, spacing, and bite irregularities.",
    icon: Layers,
  },
  {
    slug: "general-dentistry",
    name: "General & Preventive Care",
    category: "General Dentistry",
    description: "Routine check-ups, ultrasonic hygiene cleanings, and proactive oral healthcare.",
    icon: Stethoscope,
  },
  {
    slug: "pediatric-dentistry",
    name: "Pediatric Dentistry",
    category: "Children's Dental Care",
    description: "Patient, friendly dental check-ups and preventative care for children and teens.",
    icon: HeartHandshake,
  },
  {
    slug: "crowns-bridges",
    name: "Crowns & Fixed Bridges",
    category: "Restorative Dentistry",
    description: "Precision-milled ceramic crowns to reinforce damaged teeth or bridge gaps seamlessly.",
    icon: Shield,
  },
  {
    slug: "digital-diagnostics",
    name: "Digital Radiography & Diagnostics",
    category: "Diagnostics",
    description: "Low-radiation digital imaging enabling precise, transparent treatment discussions.",
    icon: Scan,
  },
];

interface ServiceGridProps {
  locale?: string;
  limit?: number;
}

export default function ServiceGrid({ locale = defaultLocale, limit }: ServiceGridProps) {
  const t = useTranslations("services");
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  const displayedServices = limit ? VERIFIED_SERVICES.slice(0, limit) : VERIFIED_SERVICES;

  return (
    <section aria-labelledby="services-heading" className="bg-brand-linen py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="fade-up" className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-charcoal/10 bg-white/70 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" aria-hidden="true" />
            {t("badge")}
          </div>
          <h2 id="services-heading" className="mt-4 font-display text-3xl font-medium text-brand-charcoal sm:text-4xl">
            {t("heading")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-brand-charcoal/70">
            {t("description")}
          </p>
        </Reveal>

        <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayedServices.map((service, idx) => (
            <li key={service.slug} className="h-full">
              <Reveal variant="fade-up" delay={Math.min(idx * 55, 350)} className="h-full">
                <ServiceCard
                  slug={service.slug}
                  name={t(`items.${service.slug}.name` as any)}
                  category={t(`items.${service.slug}.category` as any)}
                  description={t(`items.${service.slug}.description` as any)}
                  detailsHref={`${prefix}/services/${service.slug}`}
                  bookingHref={`${prefix}/booking`}
                  detailsLabel={t("treatmentDetails")}
                  bookLabel={t("book")}
                />
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal variant="fade-up" delay={120} className="mt-12 text-center">
          <Link
            href={`${prefix}/services`}
            className="btn-shimmer group inline-flex items-center gap-2 rounded-md bg-brand-midnight px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-charcoal hover:shadow-md active:scale-[0.98]"
          >
            {t("exploreAll")}
            <ArrowRight className="h-4 w-4 text-brand-gold transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
