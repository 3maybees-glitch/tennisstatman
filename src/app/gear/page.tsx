import type { Metadata } from "next";
import { AffiliateDisclosure } from "@/components/AffiliateDisclosure";
import { AmazonAffiliateLink } from "@/components/AmazonAffiliateLink";
import { JsonLd } from "@/components/JsonLd";
import { MascotExplainer } from "@/components/MascotExplainer";
import { GEAR_CATEGORIES } from "@/lib/data/gear";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Tennis Gear & Essentials",
  description:
    "Curated Amazon search links for tennis racquets, strings, overgrips, championship balls, court shoes, and strategy books.",
  path: "/gear",
  keywords: [
    "tennis gear",
    "tennis racquet",
    "tennis strings",
    "tennis overgrip",
    "tennis court shoes",
    "tennis books",
  ],
});

export default function GearPage() {
  return (
    <div className="court-pattern">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Tennis Gear", path: "/gear" },
        ])}
      />
      <section className="border-b border-white/5 bg-navy-light/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 px-6 py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Fan kit
            </p>
            <h1 className="mt-3 text-4xl font-bold">Tennis Gear & Essentials</h1>
            <p className="mt-4 text-lg text-muted">
              Compact Amazon search links for the kit that shows up around tour
              matches: frames, strings, grips, balls, shoes, and a few books for
              the stats crowd. Every link opens current Amazon listings.
            </p>
            <AffiliateDisclosure className="mt-4 text-sm text-muted" />
          </div>
          <MascotExplainer pose="racquet">
            I track the numbers. If you need a fresh overgrip or a can of
            championship balls, these searches stay pointed at whatever Amazon
            is listing today.
          </MascotExplainer>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {GEAR_CATEGORIES.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-white/10 bg-navy-light p-6"
            >
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {item.blurb}
              </p>
              <AmazonAffiliateLink
                query={item.query}
                className="mt-4 inline-flex text-sm font-medium text-gold hover:text-gold-light"
              >
                Search Amazon →
              </AmazonAffiliateLink>
              <AffiliateDisclosure />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
