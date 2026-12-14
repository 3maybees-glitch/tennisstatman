import type { Metadata } from "next";
import Link from "next/link";
import { MascotExplainer } from "@/components/MascotExplainer";
import { PaginationNav } from "@/components/PaginationNav";
import { PlayerCard } from "@/components/PlayerCard";
import { JsonLd } from "@/components/JsonLd";
import { getFullRoster } from "@/lib/data/roster";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

const PAGE_SIZE = 24;

export const metadata: Metadata = buildPageMetadata({
  title: "Player Cards",
  description:
    "Trading-card style scouting profiles for the ATP and WTA top 100 — five core skill grades plus live PULSE scores.",
  path: "/players",
});

type PageProps = {
  searchParams: Promise<{
    page?: string;
    q?: string;
    tour?: string;
  }>;
};

function playersPath(params: { page?: number; q?: string; tour?: string }) {
  const sp = new URLSearchParams();
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  if (params.q) sp.set("q", params.q);
  if (params.tour && params.tour !== "All") sp.set("tour", params.tour);
  const query = sp.toString();
  return query ? `/players?${query}` : "/players";
}

export default async function PlayersPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const query = (sp.q ?? "").trim().toLowerCase();
  const tourParam = sp.tour === "ATP" || sp.tour === "WTA" ? sp.tour : "All";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const roster = await getFullRoster();
  const filtered = roster
    .filter((player) => {
      if (tourParam !== "All" && player.tour !== tourParam) return false;
      if (!query) return true;
      return (
        player.name.toLowerCase().includes(query) ||
        player.country.toLowerCase().includes(query) ||
        player.countryName.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => a.rank - b.rank || (a.tour === "ATP" ? -1 : 1));

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagePlayers = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const listItems = filtered.slice(0, 20).map((player) => ({
    name: `${player.name} (${player.tour} #${player.rank})`,
    path: `/players/${player.id}`,
  }));

  return (
    <div className="court-pattern">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Players", path: "/players" },
          ]),
          itemListJsonLd({ name: "ATP & WTA player cards", items: listItems }),
        ]}
      />
      <section className="border-b border-white/5 bg-navy-light/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 px-6 py-16">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold">Player Cards</h1>
            <p className="mt-4 max-w-3xl text-lg text-muted">
              The top 100 of both tours, every player graded on the five skills
              that matter —{" "}
              <span className="text-gold-light">
                Serve, Forehand, Backhand, Net Play, and Movement
              </span>{" "}
              — plus a live PULSE score and a legend comparison. Collect the
              whole tour.
            </p>
          </div>
          <MascotExplainer pose="clipboard">
            My scouting binder, open for everyone. Two hundred players, five
            grades each — I did the homework so you can just flip the cards.
          </MascotExplainer>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <form
          method="get"
          className="mb-8 flex flex-wrap items-end justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-3">
            <PlayersTourFilter tour={tourParam} />
            <label className="sr-only" htmlFor="players-search">
              Search players
            </label>
            <input
              id="players-search"
              name="q"
              type="search"
              defaultValue={sp.q ?? ""}
              placeholder="Search name or country…"
              className="w-56 rounded-xl border border-white/10 bg-navy-light py-2 px-3 text-sm placeholder:text-muted/60 focus:border-gold/40 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl border border-white/10 bg-court px-4 py-2 text-sm font-medium text-white"
            >
              Search
            </button>
          </div>
        </form>

        <p className="mb-6 text-sm text-muted">
          {filtered.length} players
          {query !== "" && sp.q ? ` matching "${sp.q.trim()}"` : ""}
        </p>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pagePlayers.map((player) => (
            <PlayerCard key={`${player.tour}-${player.id}`} player={player} />
          ))}
        </div>

        {pagePlayers.length === 0 && (
          <p className="py-20 text-center text-muted">
            Nobody matches that search. Even Stat Man came up empty.
          </p>
        )}

        <PaginationNav
          currentPage={currentPage}
          totalPages={totalPages}
          label="Player cards pagination"
          buildHref={(p) =>
            playersPath({ page: p, q: sp.q, tour: tourParam })
          }
        />
      </section>
    </div>
  );
}

function TourFilterLink({
  tour,
  active,
}: {
  tour: "All" | "ATP" | "WTA";
  active: boolean;
}) {
  const href =
    tour === "All" ? "/players" : `/players?tour=${encodeURIComponent(tour)}`;
  return (
    <Link
      href={href}
      className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-court text-white"
          : "border border-white/10 bg-navy-light text-muted hover:text-foreground"
      }`}
    >
      {tour}
    </Link>
  );
}

function PlayersTourFilter({ tour }: { tour: "All" | "ATP" | "WTA" }) {
  return (
    <div className="flex gap-2">
      {(["All", "ATP", "WTA"] as const).map((t) => (
        <TourFilterLink key={t} tour={t} active={tour === t} />
      ))}
    </div>
  );
}