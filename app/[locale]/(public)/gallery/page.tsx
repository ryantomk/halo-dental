import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { Calendar, Sparkles, MessageCircle, Phone } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { defaultLocale } from "@/lib/i18n";
import { constructMetadata, generateBreadcrumbJsonLd } from "@/lib/seo";
import HeroAmbient from "@/components/marketing/HeroAmbient";
import Reveal from "@/components/ui/Reveal";
import GalleryShowcaseClient, { type GalleryDisplayItem } from "@/components/marketing/GalleryShowcaseClient";

interface GalleryItem {
  id: string;
  title_en: string;
  title_ml: string | null;
  description_en: string | null;
  description_ml: string | null;
  before_image_url: string;
  after_image_url: string;
  treatment_duration: string | null;
  is_published: boolean;
  display_order: number;
  services?: { name_en: string } | null;
}

async function getPublishedGalleryItems(): Promise<GalleryItem[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return [];

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  });

  const { data } = await supabase
    .from("gallery_items")
    .select("*, services(name_en)")
    .eq("is_published", true)
    .order("display_order", { ascending: true });

  return (data as GalleryItem[]) || [];
}

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  return constructMetadata({
    title:
      locale === "ml"
        ? "സ്മൈൽ ഗാലറി | ഹാലോ ഡെന്റൽ ക്ലിനിക്ക് അങ്ങാടിപ്പുറം, മലപ്പുറം"
        : "Smile Transformation Gallery | Halo Dental Angadipuram",
    description:
      locale === "ml"
        ? "ഹാലോ ഡെന്റലിൽ വിജയകരമായി പൂർത്തിയാക്കിയ സ്മൈൽ മേക്കോവറുകൾ, ക്ലിയർ അലൈനറുകൾ, ഇംപ്ലാന്റുകൾ എന്നിവയുടെ ഫലങ്ങൾ കാണുക."
        : "Explore real before-and-after smile transformations at Halo Dental Cosmetic & Orthodontic Centre in Angadipuram, Malappuram. Clear aligners, smile makeovers, and cosmetic bonding.",
    path: "/gallery",
    locale,
  });
}

const PHONE_TEL = "tel:+918547085403";
const WHATSAPP_URL =
  "https://wa.me/918547085403?text=" +
  encodeURIComponent("Hi, I saw your smile gallery and would like to book a consultation.");

export default async function GalleryPage({
  params,
}: {
  params: { locale: string };
}) {
  const { locale } = params;
  setRequestLocale(locale);

  const items = await getPublishedGalleryItems();
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  const isMl = locale === "ml";

  const breadcrumbs = [
    { name: isMl ? "ഹോം" : "Home", url: prefix || "/" },
    { name: isMl ? "ഗാലറി" : "Gallery", url: `${prefix}/gallery` },
  ];

  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);

  const displayItems: GalleryDisplayItem[] = items.map((item) => ({
    id: item.id,
    title: isMl && item.title_ml ? item.title_ml : item.title_en,
    description: isMl && item.description_ml ? item.description_ml : item.description_en,
    before_image_url: item.before_image_url,
    after_image_url: item.after_image_url,
    treatment_duration: item.treatment_duration,
    serviceName: item.services?.name_en || null,
  }));

  return (
    <main className="min-h-screen bg-brand-linen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-midnight py-16 text-white sm:py-20">
        <HeroAmbient />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-sm text-white/60">
              <li>
                <Link href={prefix || "/"} className="transition-colors hover:text-white">
                  {isMl ? "ഹോം" : "Home"}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-white">
                {isMl ? "ഗാലറി" : "Gallery"}
              </li>
            </ol>
          </nav>

          <Reveal variant="fade-up" className="mt-8 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {isMl ? "ക്ലിനിക്കൽ ഫലങ്ങൾ" : "Real Clinical Results"}
            </span>
            <h1 className="mt-4 font-display text-3xl font-medium text-white sm:text-5xl">
              {isMl
                ? "പുഞ്ചിരി മാറ്റങ്ങളുടെ ഗാലറി"
                : "Smile Transformation Gallery"}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
              {isMl
                ? "അങ്ങാടിപ്പുറത്തെ ഹാലോ ഡെന്റലിൽ ഡോ. ഹസീബിന്റെ മേൽനോട്ടത്തിൽ ചെയ്ത യഥാർത്ഥ രോഗികളുടെ ട്രീറ്റ്മെന്റ് ഫലങ്ങൾ."
                : "Real patient outcomes achieved through personalized cosmetic and orthodontic treatment plans at Halo Dental in Angadipuram."}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Interactive Gallery Showcase & Lightbox */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GalleryShowcaseClient items={displayItems} locale={locale} prefix={prefix} />
        </div>
      </section>

      {/* Booking CTA Strip */}
      <section className="bg-brand-midnight py-16 text-center text-white">
        <Reveal variant="fade-up" className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-medium sm:text-4xl">
            {isMl ? "നിങ്ങളുടെ പുഞ്ചിരി സുന്ദരമാക്കാം" : "Discover What's Possible For Your Smile"}
          </h2>
          <p className="mt-4 text-base text-white/70">
            {isMl
              ? "ഡോ. ഹസീബുമായി കൺസൾട്ടേഷൻ നടത്താൻ ഓൺലൈനായോ വാട്സാപ്പ് വഴിയോ ബുക്ക് ചെയ്യാം."
              : "Every smile makeover begins with a detailed examination and a calm, transparent discussion with Dr. Haseeb."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href={`${prefix}/booking`}
              className="btn-shimmer inline-flex items-center gap-2 rounded-md bg-brand-gold px-5 py-2.5 text-sm font-semibold text-brand-charcoal transition-colors hover:bg-brand-gold/90"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {isMl ? "ഓൺലൈൻ ബുക്കിംഗ്" : "Book Consultation"}
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#20ba5c]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
            <a
              href={PHONE_TEL}
              className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              +91 85470 85403
            </a>
          </div>
        </Reveal>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
    </main>
  );
}
