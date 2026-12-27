import type { ReactNode } from "react";
import {
  AMAZON_AFFILIATE_LINK_ATTRS,
  amazonSearchUrl,
} from "@/lib/amazon-affiliate";

export function AmazonAffiliateLink({
  query,
  children,
  className,
}: {
  query: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={amazonSearchUrl(query)}
      className={className}
      {...AMAZON_AFFILIATE_LINK_ATTRS}
    >
      {children}
    </a>
  );
}
