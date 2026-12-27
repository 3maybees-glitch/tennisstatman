import { AMAZON_ASSOCIATE_DISCLOSURE } from "@/lib/amazon-affiliate";

export function AffiliateDisclosure({
  className = "mt-3 text-xs leading-relaxed text-muted/80",
}: {
  className?: string;
}) {
  return <p className={className}>{AMAZON_ASSOCIATE_DISCLOSURE}</p>;
}
