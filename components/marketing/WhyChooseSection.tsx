import { HeartHandshake, ShieldCheck, Clock, Languages, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { defaultLocale } from "@/lib/i18n";
import Reveal from "@/components/ui/Reveal";

interface WhyChooseSectionProps {
  locale?: string;
}

export default function WhyChooseSection({ locale = defaultLocale }: WhyChooseSectionProps) {
  const t = useTranslations("whyChoose");
  const prefix = locale === defaultLocale ? "" : `/${locale}`;

  const reasons = [
    {
      icon: HeartHandshake,
      title: t("reason1Title"),
      description: t("reason1Desc"),
    },
    {
      icon: ShieldCheck,
      title: t("reason2Title"),
      description: t("reason2Desc"),
    },
    {
      icon: Clock,
      title: t("reason3Title"),
      description: t("reason3Desc"),
    },
    {
      icon: Languages,
      title: t("reason4Title"),
      description: t("reason4Desc"),
    },
  ];

  return (
    <section aria-labelledby="why-choose-heading" className="border-t border-brand-charcoal/10 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="fade-up" className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-charcoal/10 bg-brand-linen px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" aria-hidden="true" />
            {t("badge")}
          </div>
          <h2
            id="why-choose-heading"
            className="mt-4 font-display text-3xl font-medium text-brand-charcoal sm:text-4xl"
          >
            {t("heading")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-brand-charcoal/70">
            {t("description")}
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {reasons.map((reason, index) => (
            <Reveal key={reason.title} variant="fade-up" delay={index * 80} className="h-full">
              <div className="group flex h-full flex-col rounded-xl border border-brand-charcoal/10 bg-brand-linen/50 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/45 hover:bg-white hover:shadow-lg">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-charcoal transition-all duration-300 group-hover:scale-105 group-hover:bg-brand-gold">
                  <reason.icon className="h-6 w-6 text-brand-gold transition-colors group-hover:text-brand-charcoal" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-brand-charcoal">
                  {reason.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-brand-charcoal/70">
                  {reason.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal variant="fade-up" delay={140} className="mt-12 flex justify-center">
          <Link
            href={`${prefix}/booking`}
            className="btn-shimmer group inline-flex items-center gap-2 rounded-md bg-brand-gold px-6 py-3 text-sm font-semibold text-brand-charcoal shadow-sm transition-all hover:bg-brand-gold/90 hover:shadow-md active:scale-[0.98]"
          >
            {t("ctaButton")}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
