import Link from "next/link";
import { useTranslations } from "next-intl";
import { Calendar, Phone, MessageCircle } from "lucide-react";
import { defaultLocale } from "@/lib/i18n";
import HeroAmbient from "./HeroAmbient";
import Reveal from "@/components/ui/Reveal";
import MagneticButton from "@/components/ui/MagneticButton";

interface FinalCtaSectionProps {
  locale?: string;
}

const PHONE_TEL = "tel:+918547085403";
const WHATSAPP_URL =
  "https://wa.me/918547085403?text=" +
  encodeURIComponent("Hi, I would like to book a consultation at Halo Dental.");

export default function FinalCtaSection({ locale = defaultLocale }: FinalCtaSectionProps) {
  const t = useTranslations("finalCta");
  const prefix = locale === defaultLocale ? "" : `/${locale}`;

  return (
    <section aria-labelledby="cta-heading" className="relative overflow-hidden bg-brand-midnight py-16 text-white sm:py-24">
      <HeroAmbient />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal variant="fade-up">
          <span className="inline-block rounded-full border border-brand-gold/30 bg-brand-gold/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold">
            {t("badge")}
          </span>

          <h2 id="cta-heading" className="mt-5 font-display text-3xl font-medium text-white sm:text-4xl lg:text-5xl">
            {t("heading")}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
            {t("description")}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:flex-wrap">
            <MagneticButton className="w-full sm:w-auto">
              <Link
                href={`${prefix}/booking`}
                className="btn-shimmer inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-gold px-7 py-3.5 text-base font-semibold text-brand-charcoal shadow-lg shadow-brand-gold/20 transition-all hover:scale-[1.02] hover:bg-brand-gold/90 active:scale-[0.98] sm:w-auto"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {t("bookOnline")}
              </Link>
            </MagneticButton>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#25D366] px-6 py-3.5 text-base font-semibold text-white shadow-md transition-all hover:scale-[1.02] hover:bg-[#20ba5c] active:scale-[0.98] sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t("messageWhatsapp")}
            </a>

            <a
              href={PHONE_TEL}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-white/25 bg-white/5 px-6 py-3.5 text-base font-medium text-white transition-all hover:border-brand-gold hover:text-brand-gold active:scale-[0.98] sm:w-auto"
            >
              <Phone className="h-4 w-4 text-brand-gold" aria-hidden="true" />
              {t("call")}
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/60">
            <span>{t("hours")}</span>
            <span className="hidden sm:inline" aria-hidden="true">&bull;</span>
            <span>{t("location")}</span>
            <span className="hidden sm:inline" aria-hidden="true">&bull;</span>
            <span>{t("bilingual")}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
