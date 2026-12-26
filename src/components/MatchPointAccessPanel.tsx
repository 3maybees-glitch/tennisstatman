"use client";

import Link from "next/link";
import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { GuideCheckoutButton } from "@/components/GuideCheckoutButton";
import { MATCH_POINT_2027_PRICE_LABEL } from "@/lib/data/guides/match-point-2027";
import type { CourtsidePlan } from "@/lib/stripe";

type Props = {
  complimentary: boolean;
  isMember: boolean;
  plan: CourtsidePlan | null;
  preview?: boolean;
  previewHref?: string;
};

export function MatchPointAccessPanel({
  complimentary,
  isMember,
  plan,
  preview = false,
  previewHref,
}: Props) {
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleMemberDownload() {
    setWorking(true);
    setError(null);

    try {
      const response = await fetch("/api/guides/member-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ edition: "match-point-2027" }),
      });
      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        throw new Error(data.error ?? "Unable to unlock the member download.");
      }

      window.location.href = data.url;
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "Unable to unlock the member download.",
      );
      setWorking(false);
    }
  }

  const previewLink = previewHref ? (
    <a
      href={previewHref}
      className="text-sm font-medium text-gold hover:text-gold-light"
    >
      Preview sample pages
    </a>
  ) : null;

  if (complimentary) {
    return (
      <div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => void handleMemberDownload()}
            disabled={working}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3.5 text-sm font-semibold text-navy transition-colors hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-70"
          >
            {working ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            {working
              ? "Preparing your download…"
              : "Download free with Courtside"}
          </button>
          {previewLink}
        </div>
        <p className="mt-3 text-sm text-court-light">
          Included with your{" "}
          {plan === "lifetime"
            ? "Lifetime"
            : plan === "launch_annual"
              ? "Launch Annual"
              : "Annual"}{" "}
          Courtside membership
          {preview ? " (local preview)" : ""}.
        </p>
        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
      </div>
    );
  }

  const monthlyMember =
    isMember && (plan === "monthly" || plan === "launch_monthly");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <GuideCheckoutButton
          edition="match-point-2027"
          label={`Buy the dossier · ${MATCH_POINT_2027_PRICE_LABEL}`}
        />
        {previewLink}
      </div>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        {monthlyMember
          ? "Monthly Courtside does not include this dossier. Upgrade to Courtside Annual or Lifetime and Match Point 2027 is free."
          : "Courtside Annual, Launch Annual, and Lifetime members download Match Point 2027 free. Monthly members and guests can buy the standalone PDF."}{" "}
        <Link href="/pricing" className="text-gold hover:text-gold-light">
          See Courtside plans
        </Link>
      </p>
    </div>
  );
}
