import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import { MascotExplainer } from "@/components/MascotExplainer";
import { PaginationNav } from "@/components/PaginationNav";
import { RankingsTable } from "@/components/RankingsTable";
import { JsonLd } from "@/components/JsonLd";
import { fetchAllRankings } from "@/lib/rankings";
import {
  latestRankingsUpdatedAt,
  rankingsRefreshFootnote,
} from "@/lib/rankings/display";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { slugify } from "@/lib/data/generated-players";
import type { RankingEntry } from "@/lib/rankings/types";

export const metadata: Metadata = buildPageMetadata({
  title: "Official Rankings",
  description:
    "ATP and WTA official singles rankings on TennisStatMan, sourced from tour feeds and updated periodically.",
  path: "/rankings",
});

export const revalidate = 3600;

const PAGE_SIZE = 50;

type PageProps = {
  searchParams: Promise<{ page?: string }>;
};

function rankingPlayerPath(entry: RankingEntry) {
  return `/players/${slugify(entry.name)}`;
}

function rankingsPagePath(page: number) {
  return page <= 1 ? "/rankings" : `/rankings?page=${page}`;
}

export default async function RankingsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { atp, wta } = await fetchAllRankings();
  const updatedNote = rankingsRefreshFootnote(
    latestRankingsUpdatedAt([atp, wta]),
  );

  const maxEntries = Math.max(atp.entries.length, wta.entries.length);
  const totalPages = Math.max(1, Math.ceil(maxEntries / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * PAGE_SIZE;

  const itemList = [
    ...atp.entries.slice(0, 10).map((entry) => ({
      name: `ATP #${entry.rank} ${entry.name}`,
      path: rankingPlayerPath(entry),
    })),
    ...wta.entries.slice(0, 10).map((entry) => ({
      name: `WTA #${entry.rank} ${entry.name}`,
      path: rankingPlayerPath(entry),
    })),
  ];

  return (
    <div className="court-pattern">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Rankings", path: "/rankings" },
          ]),
          itemListJsonLd({
            name: "ATP & WTA official singles rankings",
            items: itemList,
          }),
        ]}
      />
      <section className="border-b border-white/5 bg-navy-light/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 px-6 py-16">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <Trophy className="text-gold" size={28} />
              <h1 className="text-4xl font-bold">Official Tour Rankings</h1>
            </div>
            <p className="mt-4 max-w-3xl text-lg text-muted">
              Top 100 singles rankings for the ATP and WTA tours. {updatedNote}
            </p>
          </div>
          <MascotExplainer pose="chart">
            The scoreboard of the whole sport — the official top 100 on both
            tours. I pull from tour feeds when we refresh; the date on each
            table tells you how fresh it is.
          </MascotExplainer>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-10 px-6 py-16">
        <RankingsTable
          snapshot={atp}
          limit={PAGE_SIZE}
          offset={offset}
          showSource
        />
        <RankingsTable
          snapshot={wta}
          limit={PAGE_SIZE}
          offset={offset}
          showSource
        />
        <PaginationNav
          currentPage={currentPage}
          totalPages={totalPages}
          label="Rankings pagination"
          buildHref={rankingsPagePath}
        />
      </section>
    </div>
  );
}