import type { CourtsidePlan } from "@/lib/stripe";

export const PLAYER_GUIDE_PRODUCT = "player_guide" as const;

export const GUIDE_EDITION_IDS = ["summer-2026", "match-point-2027"] as const;

export type GuideEditionId = (typeof GUIDE_EDITION_IDS)[number];

export type GuideCatalogEntry = {
  id: GuideEditionId;
  title: string;
  productPath: string;
  successPath: string;
  pdfFilename: string;
  downloadFilename: string;
  priceEnv: "STRIPE_PRICE_PLAYER_GUIDE" | "STRIPE_PRICE_MATCH_POINT_2027";
  priceLabel: string;
  complimentaryPlans: readonly CourtsidePlan[];
};

export const MATCH_POINT_2027_COMPLIMENTARY_PLANS = [
  "annual",
  "launch_annual",
  "lifetime",
] as const satisfies readonly CourtsidePlan[];

export const GUIDE_CATALOG: Record<GuideEditionId, GuideCatalogEntry> = {
  "summer-2026": {
    id: "summer-2026",
    title: "TennisStatMan Player Guide — Summer 2026",
    productPath: "/guides/summer-2026",
    successPath: "/guides/summer-2026/success",
    pdfFilename: "tennisstatman-player-guide-summer-2026.pdf",
    downloadFilename: "tennisstatman-player-guide-summer-2026.pdf",
    priceEnv: "STRIPE_PRICE_PLAYER_GUIDE",
    priceLabel: "$4.99",
    complimentaryPlans: [],
  },
  "match-point-2027": {
    id: "match-point-2027",
    title: "Match Point 2027: The TennisStatMan Tour Dossier",
    productPath: "/guides/match-point-2027",
    successPath: "/guides/match-point-2027/success",
    pdfFilename: "match-point-2027-tour-dossier.pdf",
    downloadFilename: "match-point-2027-tour-dossier.pdf",
    priceEnv: "STRIPE_PRICE_MATCH_POINT_2027",
    priceLabel: "$9.99",
    complimentaryPlans: MATCH_POINT_2027_COMPLIMENTARY_PLANS,
  },
};

export const DEFAULT_GUIDE_EDITION: GuideEditionId = "summer-2026";

export function isGuideEditionId(value: unknown): value is GuideEditionId {
  return (
    typeof value === "string" &&
    (GUIDE_EDITION_IDS as readonly string[]).includes(value)
  );
}

export function getGuideCatalogEntry(
  editionId: GuideEditionId,
): GuideCatalogEntry {
  return GUIDE_CATALOG[editionId];
}

export function resolveGuideEditionId(
  value: unknown,
  fallback: GuideEditionId = DEFAULT_GUIDE_EDITION,
): GuideEditionId {
  return isGuideEditionId(value) ? value : fallback;
}

export function isComplimentaryGuidePlan(
  editionId: GuideEditionId,
  plan: CourtsidePlan | null | undefined,
): boolean {
  if (!plan) return false;
  return GUIDE_CATALOG[editionId].complimentaryPlans.includes(plan);
}

export function getGuidePriceId(editionId: GuideEditionId): string {
  const entry = GUIDE_CATALOG[editionId];
  const priceId = process.env[entry.priceEnv]?.trim();
  if (!priceId) {
    throw new Error(`${entry.priceEnv} is not configured.`);
  }
  return priceId;
}
