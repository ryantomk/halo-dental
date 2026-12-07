import type { Metadata } from "next";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { BookOpen } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { defaultLocale } from "@/lib/i18n";
import { constructMetadata, generateBreadcrumbJsonLd } from "@/lib/seo";
import HeroAmbient from "@/components/marketing/HeroAmbient";
import Reveal from "@/components/ui/Reveal";
import BlogCatalogClient, { type BlogListItem } from "@/components/marketing/BlogCatalogClient";

interface BlogPost {
  id: string;
  slug: string;
  title_en: string;
  title_ml: string | null;
  category: string;
  excerpt_en: string | null;
  excerpt_ml: string | null;
  cover_image_url: string | null;
  published_at: string | null;
  created_at: string;
}

async function getPublishedPosts(): Promise<BlogPost[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return [];

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  });

  const { data } = await supabase
    .from("blog_posts")
    .select("id, slug, title_en, title_ml, category, excerpt_en, excerpt_ml, cover_image_url, published_at, created_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  return (data as BlogPost[]) || [];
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
        ? "ദന്താരോഗ്യ ബ്ലോഗ് & ലേഖനങ്ങൾ | ഹാലോ ഡെന്റൽ അങ്ങാടിപ്പുറം"
        : "Dental Health Articles & Patient Guides | Halo Dental Angadipuram",
    description:
      locale === "ml"
        ? "ഡോ. ഹസീബിന്റെ ആധികാരിക ദന്താരോഗ്യ ലേഖനങ്ങൾ, സ്മൈൽ കെയർ ടിപ്പുകൾ, ഓർത്തോഡോണ്ടിക് മാർഗ്ഗനിർദ്ദേശങ്ങൾ എന്നിവ വായിക്കാം."
        : "Evidence-based dental health guides, treatment advice, and oral hygiene tips from Chief Dental Surgeon Dr. Haseeb at Halo Dental in Angadipuram, Malappuram.",
    path: "/blog",
    locale,
  });
}

export default async function BlogIndexPage({
  params,
}: {
  params: { locale: string };
}) {
  const { locale } = params;
  setRequestLocale(locale);

  const posts = await getPublishedPosts();
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  const isMl = locale === "ml";

  const breadcrumbs = [
    { name: isMl ? "ഹോം" : "Home", url: prefix || "/" },
    { name: isMl ? "ബ്ലോഗ്" : "Blog", url: `${prefix}/blog` },
  ];

  const breadcrumbJsonLd = generateBreadcrumbJsonLd(breadcrumbs);

  const mappedPosts: BlogListItem[] = posts.map((post) => ({
    id: post.id,
    slug: post.slug,
    title: isMl && post.title_ml ? post.title_ml : post.title_en,
    excerpt: isMl && post.excerpt_ml ? post.excerpt_ml : post.excerpt_en,
    category: post.category || (isMl ? "ദന്താരോഗ്യം" : "Dental Health"),
    coverImageUrl: post.cover_image_url,
    dateLabel: post.published_at
      ? new Date(post.published_at).toLocaleDateString(locale === "ml" ? "ml-IN" : "en-IN", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "",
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
                {isMl ? "ബ്ലോഗ്" : "Blog"}
              </li>
            </ol>
          </nav>

          <Reveal variant="fade-up" className="mt-8 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {isMl ? "രോഗീ വിദ്യാഭ്യാസം" : "Patient Education & Guides"}
            </span>
            <h1 className="mt-4 font-display text-3xl font-medium text-white sm:text-5xl">
              {isMl
                ? "ദന്താരോഗ്യ ബ്ലോഗ് & വിവരങ്ങൾ"
                : "Dental Health & Treatment Guides"}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-white/80 sm:text-lg">
              {isMl
                ? "വായയുടെ ശുചിത്വം, സ്മൈൽ കെയർ, ഓർത്തോഡോണ്ടിക്സ് എന്നിവയെക്കുറിച്ചുള്ള ആധികാരിക ലേഖനങ്ങൾ."
                : "Insights, recovery advice, and comprehensive guides curated by Chief Dental Surgeon Dr. Haseeb to help you make informed decisions about your oral health."}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Posts Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BlogCatalogClient posts={mappedPosts} locale={locale} prefix={prefix} />
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
    </main>
  );
}
