import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  Sparkles,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { MatchPointAccessPanel } from "@/components/MatchPointAccessPanel";
import { MatchPointPreviewGallery } from "@/components/MatchPointPreviewGallery";
import { MascotExplainer } from "@/components/MascotExplainer";
import {
  MATCH_POINT_2027_GUIDE,
  MATCH_POINT_2027_PAGE_COUNT,
  MATCH_POINT_2027_PRICE_LABEL,
} from "@/lib/data/guides/match-point-2027";
import { getGuideEntitlement } from "@/lib/guides/entitlement";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/seo/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Match Point 2027 — The TennisStatMan Tour Dossier",
  description:
    "A 92-page TennisStatMan guidebook for the 2027 ATP and WTA season: calendars, 74 player dossiers, verified 2026 stats, PULSE ratings, and Grand Slam picks. $9.99, or free with Courtside Annual and Lifetime.",
  path: "/guides/match-point-2027",
  keywords: [
    "Match Point 2027",
    "tennis tour dossier",
    "ATP 2027 calendar",
    "WTA 2027 calendar",
    "tennis player profiles PDF",
    "TennisStatMan guide",
  ],
});

const highlights = [
  {
    icon: BookOpen,
    title: `${MATCH_POINT_2027_PAGE_COUNT} pages`,
    body: "A full-season dossier covering the 2027 ATP and WTA tours in one downloadable PDF.",
  },
  {
    icon: CalendarDays,
    title: "Calendars & surface swings",
    body: "2027 ATP and WTA calendars with the hard-court, clay, grass, and indoor swings mapped out.",
  },
  {
    icon: Users,
    title: "74 player profiles",
    body: "Top 32 ATP, Top 32 WTA, and 10 Rising Stars, each with a custom sports-anime portrait.",
  },
  {
    icon: Target,
    title: "Verified 2026 stats",
    body: "Season results, ranking context, and TennisStatMan PULSE ratings built from verified 2026 data.",
  },
  {
    icon: Sparkles,
    title: "Stats, history, trends",
    body: "Unique stat notes and history trends that show how each player arrived at 2027.",
  },
  {
    icon: Trophy,
    title: "2027 Slam picks",
    body: "Editorial Grand Slam picks and predictions for the season ahead.",
  },
];

type PageProps = {
  searchParams: Promise<{ canceled?: string; error?: string }>;
};

export default async function MatchPoint2027GuidePage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const entitlement = await getGuideEntitlement("match-point-2027");
  const edition = MATCH_POINT_2027_GUIDE;

  return (
    <div className="court-pattern">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Match Point 2027: The TennisStatMan Tour Dossier",
          description:
            "92-page TennisStatMan guidebook with 2027 ATP and WTA calendars, 74 player profiles, verified 2026 stats, PULSE ratings, and editorial Grand Slam picks.",
          brand: { "@type": "Brand", name: "TennisStatMan" },
          image: absoluteUrl("/guides/match-point-2027/cover-01.png"),
          offers: {
            "@type": "Offer",
            price: "9.99",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: absoluteUrl("/guides/match-point-2027"),
          },
        }}
      />
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(45,106,79,0.22),_transparent_50%)]" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-10 px-6 py-16 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Digital download ·{" "}
              {entitlement.complimentary
                ? "Free with Courtside Annual & Lifetime"
                : MATCH_POINT_2027_PRICE_LABEL}
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-white md:text-5xl">
              Match Point <span className="text-gold">2027</span>
            </h1>
            <p className="mt-2 text-2xl font-semibold text-gold-light md:text-3xl">
              {edition.subtitle}
            </p>
            <p className="mt-1 text-lg text-muted">{edition.editionLabel}</p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
              {edition.snapshotNote} Instant PDF after checkout — or immediately
              for eligible Courtside members.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MatchPointAccessPanel
                complimentary={entitlement.complimentary}
                isMember={entitlement.isMember}
                plan={entitlement.plan}
                preview={entitlement.preview}
              />
              <a
                href="#preview"
                className="text-sm font-medium text-gold hover:text-gold-light"
              >
                Preview sample pages
              </a>
            </div>
            {params.canceled === "1" ? (
              <p className="mt-4 text-sm text-amber-200">
                Checkout canceled — your card was not charged.
              </p>
            ) : null}
            {params.error ? (
              <p className="mt-4 text-sm text-red-300">
                Something went wrong with payment verification. Try checkout
                again.
              </p>
            ) : null}
          </div>
          <div className="flex w-full max-w-sm flex-col items-center gap-6 lg:items-end">
            <div className="relative aspect-[1240/1754] w-56 overflow-hidden rounded-2xl border border-gold/30 shadow-[0_0_40px_rgba(212,175,55,0.18)] sm:w-64">
              <Image
                src="/guides/match-point-2027/cover-01.png"
                alt="Match Point 2027 guidebook cover"
                fill
                sizes="256px"
                className="object-cover"
                priority
              />
            </div>
            <MascotExplainer pose="clipboard">
              Ninety-two pages, seventy-four dossiers, and my 2027 Slam picks.
              Bring receipts into the new season.
            </MascotExplainer>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/5 bg-navy-light/50 p-5"
            >
              <item.icon className="text-gold" size={22} />
              <h2 className="mt-3 text-lg font-semibold text-white">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="preview" className="border-t border-white/5 bg-navy-light/30">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-3xl font-bold text-white">Preview pages</h2>
            <p className="mt-3 text-muted">
              Cover art plus sample ATP and WTA dossiers. The full PDF includes
              calendars, surface swings, 74 player profiles, and editorial 2027
              predictions.
            </p>
          </div>
          <MatchPointPreviewGallery />
          <div className="mt-10 flex flex-col items-center gap-4">
            <MatchPointAccessPanel
              complimentary={entitlement.complimentary}
              isMember={entitlement.isMember}
              plan={entitlement.plan}
              preview={entitlement.preview}
            />
            <p className="text-center text-xs text-muted">
              Not affiliated with ATP, WTA, or Grand Slam tournaments.
            </p>
            <Link
              href="/guides/summer-2026"
              className="text-sm text-gold hover:text-gold-light"
            >
              Looking for the Summer 2026 Player Guide?
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
