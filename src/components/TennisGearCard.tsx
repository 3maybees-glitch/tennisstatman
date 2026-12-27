import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { AffiliateDisclosure } from "@/components/AffiliateDisclosure";
import { AmazonAffiliateLink } from "@/components/AmazonAffiliateLink";
import { gearForPlaystyle } from "@/lib/data/gear";

export function TennisGearCard({
  playerName,
  playstyle,
}: {
  playerName?: string;
  playstyle?: string;
}) {
  const items = playstyle
    ? gearForPlaystyle(playstyle)
    : gearForPlaystyle("baseline");

  const intro = playerName
    ? `Current Amazon listings that fit a ${playstyle ?? "tour-level"} game. These are category searches, not a claim about ${playerName}'s exact kit.`
    : "Current Amazon listings for racquets, strings, grips, balls, shoes, and tennis books.";

  return (
    <aside className="rounded-2xl border border-white/10 bg-navy-light/70 p-5">
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-white/5 p-2 text-gold">
          <ShoppingBag size={16} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-foreground">
            Tennis Gear & Essentials
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted/80">{intro}</p>
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.id}>
            <AmazonAffiliateLink
              query={item.query}
              className="inline-flex rounded-full border border-white/10 bg-navy px-3 py-1.5 text-xs text-muted transition-colors hover:border-gold/30 hover:text-gold-light"
            >
              {item.title}
            </AmazonAffiliateLink>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs">
        <Link href="/gear" className="text-gold hover:text-gold-light">
          Browse the full gear list →
        </Link>
      </p>
      <AffiliateDisclosure />
    </aside>
  );
}
