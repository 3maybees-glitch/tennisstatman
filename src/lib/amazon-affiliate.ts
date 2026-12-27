/** Default Amazon Associates Store ID for TennisStatMan. */
export const DEFAULT_AMAZON_AFFILIATE_TAG = "tennisstatman-20";

/** Exact FTC / Amazon Associates disclosure required on the site. */
export const AMAZON_ASSOCIATE_DISCLOSURE =
  "As an Amazon Associate I earn from qualifying purchases.";

export const AMAZON_AFFILIATE_LINK_ATTRS = {
  target: "_blank",
  rel: "sponsored noopener noreferrer",
} as const;

const TAG_PATTERN = /^[A-Za-z0-9-]+$/;

/**
 * Resolve the Associates tag. `NEXT_PUBLIC_AMAZON_AFFILIATE_TAG` may override
 * the default Store ID; invalid values fall back to `tennisstatman-20`.
 */
export function getAmazonAffiliateTag(): string {
  const override = process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG?.trim();
  if (override && TAG_PATTERN.test(override)) return override;
  return DEFAULT_AMAZON_AFFILIATE_TAG;
}

/**
 * Build a live Amazon search URL with the Associates tag.
 * Search links always resolve to current listings and never depend on ASINs.
 */
export function amazonSearchUrl(query: string): string {
  const keywords = query.trim();
  if (!keywords) {
    throw new Error("Amazon affiliate search query must not be empty.");
  }

  const params = new URLSearchParams({
    k: keywords,
    tag: getAmazonAffiliateTag(),
  });

  return `https://www.amazon.com/s?${params.toString()}`;
}
