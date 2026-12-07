/**
 * Locale Root Layout (app/[locale]/layout.tsx)
 *
 * Wraps all localized pages (English and Malayalam) with:
 * 1. Google Fonts (Playfair Display, Inter, Noto Sans Malayalam) via preconnect + swap
 * 2. `<html lang={locale}>`
 * 3. NextIntlClientProvider + ToastProvider
 * 4. Clinic JSON-LD structured data
 */

import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { locales, type Locale } from "@/lib/i18n";
import { generateClinicJsonLd } from "@/lib/seo";
import { ToastProvider } from "@/components/ui/Toast";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { locale: Locale };
}) {
  const { locale } = params;

  // Enable static rendering
  setRequestLocale(locale);

  const messages = await getMessages();
  const clinicJsonLd = generateClinicJsonLd(locale);

  return (
    <html lang={locale}>
      <head>
        <meta
          name="format-detection"
          content="telephone=no, date=no, address=no, email=no"
        />
        <meta name="theme-color" content="#2C3E50" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Malayalam:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(clinicJsonLd) }}
        />
      </head>
      <body className="font-sans antialiased selection:bg-brand-gold/30 selection:text-brand-charcoal">
        <NextIntlClientProvider messages={messages}>
          <ToastProvider>{children}</ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
