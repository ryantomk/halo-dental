import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { defaultLocale } from "@/lib/i18n";
import { constructMetadata, generateBreadcrumbJsonLd } from "@/lib/seo";
import HeroAmbient from "@/components/marketing/HeroAmbient";
import Reveal from "@/components/ui/Reveal";
import ServicesCatalogClient, { type CatalogServiceItem } from "@/components/marketing/ServicesCatalogClient";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  return constructMetadata({
    title:
      locale === "ml"
        ? "ദന്തചികിത്സകൾ | ഹാലോ ഡെന്റൽ ക്ലിനിക്ക് അങ്ങാടിപ്പുറം, മലപ്പുറം"
        : "Dental Treatments in Angadipuram, Malappuram | Halo Dental",
    description:
      locale === "ml"
        ? "സ്മൈൽ മേക്കോവറുകൾ, ക്ലിയർ അലൈനറുകൾ, ഇംപ്ലാന്റുകൾ, വേദനയില്ലാത്ത റൂട്ട് കനാൽ, ടീത്ത് വൈറ്റനിംഗ്, വെനീറുകൾ എന്നിവ അങ്ങാടിപ്പുറത്തെ ഹാലോ ഡെന്റലിൽ ലഭ്യമാണ്."
        : "Explore smile makeovers, clear aligners, dental implants, root canal treatment, teeth whitening, veneers and general dentistry at Halo Dental in Angadipuram, Malappuram.",
    path: "/services",
    locale,
  });
}

import { createClient } from "@supabase/supabase-js";

export const revalidate = 60;

interface ServiceStatic {
  slug: string;
  category?: string;
  name_en: string;
  name_ml?: string | null;
  short_description_en?: string | null;
  short_description_ml?: string | null;
  description_en?: string | null;
  description_ml?: string | null;
  image_url?: string | null;
}

interface ServiceDbRow {
  id: string;
  slug: string;
  name_en: string;
  name_ml: string | null;
  category: string;
  short_description_en: string | null;
  short_description_ml: string | null;
  description_en: string | null;
  description_ml: string | null;
  image_url?: string | null;
  sort_order: number;
}

const STATIC_FALLBACK_SERVICES: ServiceStatic[] = [
  { slug: "smile-makeovers", category: "cosmetic", name_en: "Smile Makeovers" },
  { slug: "clear-aligners", category: "orthodontics", name_en: "Clear Aligners" },
  { slug: "dental-implants", category: "implants", name_en: "Dental Implants" },
  { slug: "root-canal-treatment", category: "restorative", name_en: "Root Canal Treatment" },
  { slug: "teeth-whitening", category: "cosmetic", name_en: "Teeth Whitening" },
  { slug: "veneers", category: "cosmetic", name_en: "Porcelain Veneers" },
  { slug: "general-dentistry", category: "general", name_en: "General Dentistry" },
];

async function getPublicServices(): Promise<(ServiceDbRow | ServiceStatic)[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return STATIC_FALLBACK_SERVICES;

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    const { data, error } = await supabase
      .from("services")
      .select("id, slug, name_en, name_ml, category, short_description_en, short_description_ml, description_en, description_ml, image_url, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return STATIC_FALLBACK_SERVICES;
    }
    return data as ServiceDbRow[];
  } catch {
    return STATIC_FALLBACK_SERVICES;
  }
}

export default async function Page({
  params,
}: {
  params: { locale: string };
}) {
  const { locale } = params;
  setRequestLocale(locale);

  const t = await getTranslations("services");
  const tCta = await getTranslations("cta");
  const prefix = locale === defaultLocale ? "" : `/${locale}`;

  const services = await getPublicServices();

  const catalogServices: CatalogServiceItem[] = services.map((service) => {
    let displayName = locale === "ml" && service.name_ml ? service.name_ml : service.name_en;
    try {
      if (t.has(`items.${service.slug}.name`)) {
        displayName =
          locale === "ml"
            ? service.name_ml || t(`items.${service.slug}.name` as any)
            : t(`items.${service.slug}.name` as any) || service.name_en;
      }
    } catch {
      // Keep database name fallback
    }

    let displayDesc =
      locale === "ml"
        ? service.short_description_ml ||
          service.description_ml ||
          service.short_description_en ||
          service.description_en ||
          ""
        : service.short_description_en || service.description_en || "";
    try {
      if (t.has(`items.${service.slug}.description`)) {
        displayDesc =
          locale === "ml"
            ? service.short_description_ml || t(`items.${service.slug}.description` as any)
            : service.short_description_en || t(`items.${service.slug}.description` as any);
      }
    } catch {
      // Keep database description fallback
    }

    return {
      id: "id" in service ? service.id : undefined,
      slug: service.slug,
      category: service.category,
      name: displayName,
      description: displayDesc,
      image_url: service.image_url,
    };
  });

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-midnight">
        <HeroAmbient />
        <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-24 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center justify-center gap-2 text-sm text-white/60">
              <li>
                <Link href={prefix || "/"} className="transition-colors hover:text-white">
                  {t("breadcrumbHome")}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">
                {t("breadcrumbServices")}
              </li>
            </ol>
          </nav>

          <Reveal variant="fade-up">
            <h1 className="mt-6 font-display text-4xl text-white sm:text-5xl">{t("pageHeading")}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/70">
              {t("pageDescription")}
            </p>

            <Link
              href={`${prefix}/booking`}
              className="btn-shimmer mt-8 inline-flex items-center gap-1.5 rounded-md bg-brand-gold px-5 py-2.5 text-[15px] font-medium text-brand-charcoal transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-midnight"
            >
              {tCta("book")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Interactive Services Catalog */}
      <section aria-label="All services" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ServicesCatalogClient
            services={catalogServices}
            locale={locale}
            prefix={prefix}
            detailsLabel={t("treatmentDetails")}
            bookLabel={t("book")}
          />
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-brand-linen py-16 sm:py-20">
        <Reveal variant="fade-up" className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl text-brand-charcoal sm:text-3xl">
            {t("closingTitle")}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-brand-charcoal/70">
            {t("closingDesc")}
          </p>
          <Link
            href={`${prefix}/booking`}
            className="btn-shimmer mt-6 inline-flex items-center gap-1.5 rounded-md bg-brand-gold px-5 py-2.5 text-[15px] font-medium text-brand-charcoal transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-linen"
          >
            {tCta("book")}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbJsonLd([
              { name: locale === "ml" ? "ഹോം" : "Home", url: prefix || "/" },
              { name: locale === "ml" ? "ചികിത്സകൾ" : "Services", url: `${prefix}/services` },
            ])
          ),
        }}
      />
    </main>
  );
}