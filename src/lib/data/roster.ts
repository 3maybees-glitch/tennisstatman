import { fetchAllRankings } from "@/lib/rankings";
import type { RankingEntry, RankingsSnapshot } from "@/lib/rankings/types";
import { buildPlayerFromRanking, slugify } from "./generated-players";
import { players as curatedPlayers, type Player } from "./players";

/** Feed slug → curated card id when official rankings use a different name. */
const FEED_SLUG_TO_CURATED_ID: Record<string, string> = {
  "cori-gauff": "coco-gauff",
  "paula-badosa-gibert": "paula-badosa",
};

/** Legacy player URLs (e.g. from older sitemaps) → canonical curated id. */
export const PLAYER_ID_ALIASES: Record<string, string> = {
  "cori-gauff": "coco-gauff",
  "paula-badosa-gibert": "paula-badosa",
};

function curatedRosterKey(player: Player): string {
  return `${player.tour}:${slugify(player.name)}`;
}

function resolveCuratedForEntry(
  tour: Player["tour"],
  entry: RankingEntry,
  curatedBySlug: Map<string, Player>,
): Player | undefined {
  const feedSlug = slugify(entry.name);
  const direct = curatedBySlug.get(`${tour}:${feedSlug}`);
  if (direct) return direct;

  const curatedId = FEED_SLUG_TO_CURATED_ID[feedSlug];
  if (!curatedId) return undefined;
  const aliased = curatedPlayers.find((p) => p.id === curatedId);
  return aliased?.tour === tour ? aliased : undefined;
}

function withLiveRank(
  curated: Player,
  entry: RankingEntry,
  snapshot: RankingsSnapshot,
): Player {
  if (snapshot.source === "fallback") {
    return curated;
  }
  return { ...curated, rank: entry.rank, points: entry.points };
}

/**
 * The full card roster: live top-100 of both tours, with hand-curated cards
 * taking priority over auto-scouted ones. Curated players keep their written
 * verdicts but adopt live rank/points when the feeds have them.
 */
export async function getFullRoster(): Promise<Player[]> {
  const { atp, wta } = await fetchAllRankings();

  const curatedBySlug = new Map<string, Player>();
  for (const p of curatedPlayers) {
    curatedBySlug.set(curatedRosterKey(p), p);
  }

  const roster: Player[] = [];
  const seen = new Set<string>();

  for (const snapshot of [atp, wta]) {
    for (const entry of snapshot.entries) {
      const feedKey = `${snapshot.tour}:${slugify(entry.name)}`;
      if (seen.has(feedKey)) continue;
      seen.add(feedKey);

      const curated = resolveCuratedForEntry(
        snapshot.tour,
        entry,
        curatedBySlug,
      );
      if (curated) {
        seen.add(curatedRosterKey(curated));
        roster.push(withLiveRank(curated, entry, snapshot));
      } else {
        roster.push(buildPlayerFromRanking(entry, snapshot.tour));
      }
    }
  }

  // Keep curated players visible even if a feed is down or they fall out of the top 100
  for (const p of curatedPlayers) {
    const key = curatedRosterKey(p);
    if (!seen.has(key)) {
      seen.add(key);
      roster.push(p);
    }
  }

  return roster;
}

export async function findRosterPlayer(id: string): Promise<Player | undefined> {
  const canonicalId = PLAYER_ID_ALIASES[id] ?? id;
  const roster = await getFullRoster();
  return roster.find((p) => p.id === canonicalId);
}