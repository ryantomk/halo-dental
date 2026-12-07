import { useTranslations } from "next-intl";
import { Clock, ListChecks, UserCheck, Languages } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

export default function TrustStrip() {
  const t = useTranslations("trustStrip");

  const pillars = [
    {
      icon: Clock,
      title: t("hoursTitle"),
      description: t("hoursDesc"),
    },
    {
      icon: ListChecks,
      title: t("treatmentsTitle"),
      description: t("treatmentsDesc"),
    },
    {
      icon: UserCheck,
      title: t("doctorTitle"),
      description: t("doctorDesc"),
    },
    {
      icon: Languages,
      title: t("bilingualTitle"),
      description: t("bilingualDesc"),
    },
  ];

  return (
    <section
      aria-label="Clinic highlights"
      className="border-y border-brand-charcoal/10 bg-brand-linen py-7 sm:py-9"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar, index) => (
            <Reveal
              key={pillar.title}
              variant="fade-up"
              delay={index * 75}
              className="group flex items-start gap-3.5 rounded-xl p-2 transition-colors hover:bg-white/70"
            >
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-brand-gold/15 text-brand-charcoal transition-all duration-300 group-hover:scale-105 group-hover:bg-brand-gold">
                <pillar.icon className="h-5 w-5 text-brand-charcoal" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold text-brand-charcoal sm:text-base">
                  {pillar.title}
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-brand-charcoal/70">
                  {pillar.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
