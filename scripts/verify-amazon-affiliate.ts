import assert from "node:assert/strict";
import {
  AMAZON_AFFILIATE_LINK_ATTRS,
  AMAZON_ASSOCIATE_DISCLOSURE,
  DEFAULT_AMAZON_AFFILIATE_TAG,
  amazonSearchUrl,
  getAmazonAffiliateTag,
} from "../src/lib/amazon-affiliate";
import { GEAR_CATEGORIES, gearForPlaystyle } from "../src/lib/data/gear";

assert.equal(DEFAULT_AMAZON_AFFILIATE_TAG, "tennisstatman-20");
assert.equal(
  AMAZON_ASSOCIATE_DISCLOSURE,
  "As an Amazon Associate I earn from qualifying purchases.",
);
assert.equal(AMAZON_AFFILIATE_LINK_ATTRS.target, "_blank");
assert.equal(
  AMAZON_AFFILIATE_LINK_ATTRS.rel,
  "sponsored noopener noreferrer",
);

const previous = process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG;
delete process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG;
assert.equal(getAmazonAffiliateTag(), "tennisstatman-20");

const defaultUrl = amazonSearchUrl("professional tennis racquet");
assert.match(
  defaultUrl,
  /^https:\/\/www\.amazon\.com\/s\?/,
);
assert.equal(new URL(defaultUrl).searchParams.get("k"), "professional tennis racquet");
assert.equal(new URL(defaultUrl).searchParams.get("tag"), "tennisstatman-20");
assert.equal(defaultUrl.includes("/dp/"), false);

process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG = "override-tag-20";
assert.equal(getAmazonAffiliateTag(), "override-tag-20");
assert.equal(
  new URL(amazonSearchUrl("tennis overgrip")).searchParams.get("tag"),
  "override-tag-20",
);

process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG = "bad tag!";
assert.equal(getAmazonAffiliateTag(), "tennisstatman-20");

if (previous === undefined) {
  delete process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG;
} else {
  process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TAG = previous;
}

for (const category of GEAR_CATEGORIES) {
  const url = amazonSearchUrl(category.query);
  assert.equal(url.includes("/dp/"), false);
  assert.equal(new URL(url).hostname, "www.amazon.com");
  assert.equal(new URL(url).pathname, "/s");
}

assert.ok(gearForPlaystyle("First-strike tower").length >= 4);
assert.ok(gearForPlaystyle("Defense that counterattacks").length >= 4);

console.log("Amazon affiliate helper checks passed.");
