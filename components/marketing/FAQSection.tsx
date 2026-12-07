"use client";

import { useTranslations } from "next-intl";
import { HelpCircle, Phone, MessageCircle } from "lucide-react";
import FAQAccordion from "./FAQAccordion";
import Reveal from "@/components/ui/Reveal";

interface Faq {
  question: string;
  answer: string;
}

export default function FAQSection() {
  const t = useTranslations("faq");
  const faqs = (t.raw("items") as Faq[]) || [];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section aria-labelledby="faq-heading" className="bg-brand-linen py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal variant="fade-up" className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-charcoal/10 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {t("badge")}
          </div>
          <h2 id="faq-heading" className="mt-4 font-display text-3xl font-medium text-brand-charcoal sm:text-4xl">
            {t("heading")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-brand-charcoal/70">
            {t("description")}
          </p>
        </Reveal>

        <Reveal variant="fade-up" delay={100} className="mt-12">
          <FAQAccordion items={faqs} defaultOpenIndex={0} />
        </Reveal>

        {/* Support callout */}
        <Reveal variant="fade-up" delay={140}>
          <div className="mt-8 rounded-xl border border-brand-charcoal/10 bg-white p-5 text-center shadow-sm sm:flex sm:items-center sm:justify-between sm:p-6 sm:text-left">
            <div>
              <h4 className="font-display text-base font-semibold text-brand-charcoal">{t("anotherQuestion")}</h4>
              <p className="mt-1 text-xs text-brand-charcoal/70 sm:text-sm">{t("receptionDaily")}</p>
            </div>
            <div className="mt-4 flex justify-center gap-3 sm:mt-0">
              <a
                href="tel:+918547085403"
                className="inline-flex items-center gap-1.5 rounded-md border border-brand-charcoal/20 px-3.5 py-2 text-xs font-semibold text-brand-charcoal transition-colors hover:border-brand-gold hover:text-brand-gold"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                {t("callReception")}
              </a>
              <a
                href="https://wa.me/918547085403"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#20ba5c]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {t("whatsapp")}
              </a>
            </div>
          </div>
        </Reveal>
      </div>

      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </section>
  );
}
