import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Calendar, Phone, MessageCircle, ArrowUpRight } from "lucide-react";
import { defaultLocale } from "@/lib/i18n";
import HeroAmbient from "./HeroAmbient";
import SplitText from "@/components/ui/SplitText";
import Reveal from "@/components/ui/Reveal";
import MagneticButton from "@/components/ui/MagneticButton";

interface HeroProps {
  locale?: string;
}

const PHONE_NUMBER = "+91 85470 85403";
const PHONE_TEL = "tel:+918547085403";
const WHATSAPP_URL =
  "https://wa.me/918547085403?text=" +
  encodeURIComponent("Hi, I would like to book a consultation at Halo Dental.");

export default function Hero({ locale = defaultLocale }: HeroProps) {
  const t = useTranslations("hero");
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  const bookingHref = `${prefix}/booking`;

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-brand-midnight pt-6 pb-16 sm:pb-20 lg:pt-12 lg:pb-28"
    >
      <HeroAmbient />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* Left Column: Headline, Description & CTAs */}
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <Reveal variant="fade-down" delay={40}>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/35 bg-brand-gold/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold animate-pulse" aria-hidden="true" />
              {t("locationBadge")}
            </div>
          </Reveal>

          <h1
            id="hero-heading"
            className="mt-5 font-display text-3xl font-medium leading-[1.18] text-white sm:text-4xl md:text-5xl lg:text-[3.25rem]"
          >
            <SplitText text={t("titleMain")} mode="words" immediate stagger={45} />{" "}
            <span className="text-brand-shimmer italic inline-block">
              {t("titleHighlight")}
            </span>
          </h1>

          <Reveal variant="fade-up" delay={180}>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg lg:mx-0">
              {t("description")}
            </p>
          </Reveal>

          <Reveal variant="fade-up" delay={260}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center lg:justify-start">
              <MagneticButton>
                <Link
                  href={bookingHref}
                  className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-gold px-6 py-3.5 text-base font-semibold text-brand-charcoal shadow-md shadow-brand-gold/20 transition-all hover:bg-brand-gold/90 hover:shadow-lg active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-midnight sm:w-auto"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  {t("bookCta")}
                </Link>
              </MagneticButton>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#25D366]/40 bg-[#25D366]/10 px-5 py-3.5 text-base font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[#25D366]/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-brand-midnight"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                {t("whatsappCta")}
              </a>

              <a
                href={PHONE_TEL}
                aria-label={`Call Halo Dental at ${PHONE_NUMBER}`}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 py-3.5 text-base font-medium text-white transition-all hover:-translate-y-0.5 hover:border-brand-gold hover:bg-white/10 hover:text-brand-gold active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-midnight"
              >
                <Phone className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                {PHONE_NUMBER}
              </a>
            </div>
          </Reveal>

          <Reveal variant="fade-in" delay={340}>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-white/65 sm:text-sm lg:justify-start">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                {t("hours")}
              </span>
              <span aria-hidden="true">&bull;</span>
              <span>{t("surgeon")}</span>
            </div>
          </Reveal>
        </div>

        {/* Right Column: Verified Before/After Visual & Quick Card */}
        <Reveal variant="scale-in" delay={140} className="relative order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
          <div className="group grid grid-cols-2 overflow-hidden rounded-xl border border-white/15 shadow-2xl transition-colors duration-300 hover:border-brand-gold/40">
            <div className="relative aspect-[3/4] overflow-hidden bg-white/5">
              <Image
                src="/images/hero-before.jpg"
                alt={t("beforeAlt")}
                fill
                priority
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="absolute bottom-3 left-3 rounded-md bg-brand-midnight/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                {t("before")}
              </span>
            </div>
            <div className="relative aspect-[3/4] overflow-hidden bg-brand-gold/10">
              <Image
                src="/images/hero-after.jpg"
                alt={t("afterAlt")}
                fill
                priority
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="absolute bottom-3 right-3 rounded-md bg-brand-gold px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-charcoal shadow-sm">
                {t("after")}
              </span>
            </div>
          </div>

          {/* Consultation & Assessment card positioned cleanly below the hero visual */}
          <div className="mt-4 rounded-xl border border-brand-charcoal/10 bg-brand-ivory p-4 shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-gold/40 sm:mt-5 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold">
                  {t("previewBadge")}
                </p>
                <p className="mt-1 font-display text-base font-semibold text-brand-charcoal">
                  {t("previewTitle")}
                </p>
                <p className="mt-0.5 text-xs text-brand-charcoal/70">
                  {t("previewDesc")}
                </p>
              </div>
              <div className="mt-3.5 sm:mt-0 sm:flex-shrink-0">
                <Link
                  href={bookingHref}
                  className="group/btn inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-brand-midnight px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-brand-charcoal active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 sm:w-auto"
                >
                  {t("checkAvailability")}
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand-gold transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
