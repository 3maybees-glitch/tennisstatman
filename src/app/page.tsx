import Link from "next/link";
import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { SeasonWrapBanner } from "@/components/SeasonWrapBanner";
import { DcOpenChampionsBanner } from "@/components/DcOpenChampionsBanner";
import { FinalsSwingBanner } from "@/components/FinalsSwingBanner";
import { HardcourtPreviewBanner } from "@/components/HardcourtPreviewBanner";
import { UsOpenChampionsBanner } from "@/components/UsOpenChampionsBanner";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import { MatchCard } from "@/components/MatchCard";
import { PlayerCard } from "@/components/PlayerCard";
import { RankingsTable } from "@/components/RankingsTable";
import { StatFeatureCard } from "@/components/StatFeatureCard";
import { StatOfTheDayCard } from "@/components/StatOfTheDayCard";
import { XTimeline } from "@/components/XTimeline";
import { featuredMatches, upcomingStats } from "@/lib/data/mock-matches";
import { getFullRoster } from "@/lib/data/roster";
import { getFeaturedXPostUrls } from "@/lib/data/x-posts";
import {
  getMenStatOfTheDay,
  getWomenStatOfTheDay,
} from "@/lib/data/stat-of-the-day";
import { isDcOpenChampionsBannerActive } from "@/lib/promotions/dc-open-champions";
import {
  FINALS_SWING_KEYWORDS,
  FINALS_SWING_TITLE,
  finalsSwingJsonLd,
  getFinalsSwingDescription,
  isFinalsSwingActive,
} from "@/lib/promotions/finals-swing";
import {
  isOffSeasonActive,
  OFF_SEASON_KEYWORDS,
  offSeasonDescription,
  offSeasonJsonLd,
} from "@/lib/promotions/off-season";
import {
  latestRankingsUpdatedAt,
  rankingsRefreshFootnote,
} from "@/lib/rankings/display";
import { isHardcourtPreviewActive } from "@/lib/promotions/hardcourt-preview";
import {
  isUsOpenChampionsBannerActive,
  usOpenChampionsJsonLd,
} from "@/lib/promotions/us-open-champions";
import { fetchAllRankings } from "@/lib/rankings";
import { fetchFeaturedXOEmbeds } from "@/lib/x-oembed";
import {
  CalendarDays,
  Globe2,
  Swords,
  Target,
  Trophy,
  WalletCards,
} from "lucide-react";
import { HOME_FAQS } from "@/lib/seo/faqs";
import { faqPageJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { SITE_DESCRIPTION, SITE_KEYWORDS } from "@/lib/seo/site";

export function generateMetadata(): Metadata {
  if (isOffSeasonActive()) {
    return buildPageMetadata({
      title: "2026 Season Wrap",
      description: offSeasonDescription(),
      path: "/",
      keywords: OFF_SEASON_KEYWORDS,
    });
  }

  if (isFinalsSwingActive()) {
    return buildPageMetadata({
      title: FINALS_SWING_TITLE,
      description: getFinalsSwingDescription(),
      path: "/",
      keywords: FINALS_SWING_KEYWORDS,
    });
  }

  if (isUsOpenChampionsBannerActive()) {
    return buildPageMetadata({
      title: "US Open 2026 Champions",
      description:
        "Congratulations to Alexander Zverev and Elena Rybakina, the 2026 US Open singles champions — final scores, key stats, and Stat Man's Flushing Meadows recap.",
      path: "/",
      keywords: [
        "US Open 2026 champions",
        "Alexander Zverev US Open",
        "Elena Rybakina US Open",
        "US Open tennis",
        "PULSE tennis form score",
        "ATP analytics",
        "WTA analytics",
        "Flushing Meadows",
      ],
    });
  }

  return buildPageMetadata({
    title: "Next-Gen Tennis Analytics",
    description: SITE_DESCRIPTION,
    path: "/",
    keywords: SITE_KEYWORDS,
  });
}

// Hourly ISR. Finals Swing copy calls Date.now() during this render
// (same pattern as the banner that ends Nov 22), so it is not frozen at build.
export const revalidate = 3600;

const exploreLinks = [
  {
    href: "/players",
    icon: WalletCards,
    title: "Player Cards",
    desc: "Five skill grades, star ratings, and PULSE on every card",
  },
  {
    href: "/legends",
    icon: Swords,
    title: "Legend Comparisons",
    desc: "Sinner vs. Federer at 24? Settle it with data",
  },
  {
    href: "/map",
    icon: Globe2,
    title: "World Map",
    desc: "Every tournament and every hometown on one globe",
  },
  {
    href: "/calendar",
    icon: CalendarDays,
    title: "Master Calendar",
    desc: "Slams to ITF — the whole season in one place",
  },
  {
    href: "/race",
    icon: Trophy,
    title: "Race to the Finals",
    desc: "Watch the season play out as an animated race",
  },
  {
    href: "/race/picks",
    icon: Target,
    title: "Beat Stat Man",
    desc: "Weekly picks against our PULSE model",
  },
];

const FEATURED_PLAYER_IDS = [
  "jannik-sinner",
  "carlos-alcaraz",
  "aryna-sabalenka",
  "iga-swiatek",
] as const;

export default async function HomePage() {
  const [{ atp, wta }, roster] = await Promise.all([
    fetchAllRankings(),
    getFullRoster(),
  ]);
  const menStat = getMenStatOfTheDay();
  const womenStat = getWomenStatOfTheDay();
  const xEmbeds = await fetchFeaturedXOEmbeds(getFeaturedXPostUrls());
  const featuredPlayers = FEATURED_PLAYER_IDS.map((id) =>
    roster.find((p) => p.id === id),
  ).filter((p): p is NonNullable<typeof p> => p != null);
  const rankingsUpdatedAt = latestRankingsUpdatedAt([atp, wta]);
  const rankingsNote = rankingsRefreshFootnote(rankingsUpdatedAt);
  const offSeason = isOffSeasonActive();

  return (
    <>
      <JsonLd
        data={
          offSeason
            ? [faqPageJsonLd(HOME_FAQS), ...offSeasonJsonLd()]
            : isFinalsSwingActive()
              ? [faqPageJsonLd(HOME_FAQS), ...finalsSwingJsonLd()]
              : isUsOpenChampionsBannerActive()
                ? [faqPageJsonLd(HOME_FAQS), usOpenChampionsJsonLd()]
                : faqPageJsonLd(HOME_FAQS)
        }
      />
      <Hero />

      {offSeason && <SeasonWrapBanner />}

      {isFinalsSwingActive() && <FinalsSwingBanner />}

      {isUsOpenChampionsBannerActive() && <UsOpenChampionsBanner />}

      {isDcOpenChampionsBannerActive() && <DcOpenChampionsBanner />}

      {isHardcourtPreviewActive() && !isUsOpenChampionsBannerActive() && (
        <HardcourtPreviewBanner />
      )}

      {/* Men's + Women's Stat of the Day — portrait cards for X */}
      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold">Stat of the Day</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            One for the men, one for the women — portrait cards ready to
            screenshot or download for X.
          </p>
        </div>
        <div className="mx-auto grid max-w-3xl gap-10 sm:grid-cols-2 sm:gap-8">
          <StatOfTheDayCard stat={menStat} />
          <StatOfTheDayCard stat={womenStat} />
        </div>
      </section>

      {/* Featured player cards */}
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Player Cards</h2>
            <p className="mt-3 text-muted">
              Serve · Forehand · Backhand · Net Play · Movement — graded like a
              scouting report, drawn like a trading card
            </p>
          </div>
          <Link href="/players" className="text-sm text-gold hover:text-gold-light">
            Collect them all →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredPlayers.map((player) => (
            <PlayerCard key={player.id} player={player} />
          ))}
        </div>
      </section>

      {/* Explore grid */}
      <section className="border-y border-white/5 bg-navy-light/30 py-16">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="mb-10 text-center text-3xl font-bold">
            One site, the whole sport
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {exploreLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-white/5 bg-navy-light p-6 transition-all hover:-translate-y-0.5 hover:border-gold/30"
              >
                <item.icon size={24} className="text-gold" />
                <h3 className="mt-4 text-lg font-semibold group-hover:text-gold-light">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-muted">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">Featured Match Analysis</h2>
          <p className="mt-3 text-muted">
            Preview our momentum tracking on iconic ATP and WTA encounters
          </p>
        </div>
        <div className="grid gap-8 lg:grid-cols-2">
          {featuredMatches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      </section>

      <section className="border-y border-white/5 bg-navy-light/30 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold">Rankings Snapshot</h2>
            <p className="mt-3 text-muted">{rankingsNote}</p>
            <Link
              href="/rankings"
              className="mt-4 inline-block text-sm text-gold hover:text-gold-light"
            >
              View full rankings →
            </Link>
          </div>
          <div className="grid gap-8 lg:grid-cols-2">
            <RankingsTable snapshot={atp} limit={5} fullPageLink />
            <RankingsTable snapshot={wta} limit={5} fullPageLink />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">The Stats Lab</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted">
            We&apos;re building metrics that capture what traditional stats
            miss — the psychological and environmental currents running through
            every match.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {upcomingStats.map((stat) => (
            <StatFeatureCard key={stat.id} stat={stat} />
          ))}
        </div>
      </section>

      <XTimeline embeds={xEmbeds} />

      <FaqSection faqs={HOME_FAQS} />
    </>
  );
}
