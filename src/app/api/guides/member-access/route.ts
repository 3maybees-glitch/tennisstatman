import { NextResponse } from "next/server";
import {
  getGuideCatalogEntry,
  isGuideEditionId,
} from "@/lib/guides/catalog";
import { createMembershipDownloadToken } from "@/lib/guides/download-token";
import { getGuideEntitlement } from "@/lib/guides/entitlement";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { edition?: unknown };
    if (!isGuideEditionId(body.edition)) {
      return NextResponse.json(
        { error: "Unknown guide edition." },
        { status: 400 },
      );
    }

    const edition = getGuideCatalogEntry(body.edition);
    if (edition.complimentaryPlans.length === 0) {
      return NextResponse.json(
        { error: "This guide is not included with Courtside." },
        { status: 400 },
      );
    }

    const entitlement = await getGuideEntitlement(body.edition);
    if (!entitlement.complimentary || !entitlement.customerId) {
      return NextResponse.json(
        {
          error:
            "Match Point 2027 is included free with Courtside Annual, Launch Annual, and Lifetime.",
        },
        { status: 403 },
      );
    }

    const token = createMembershipDownloadToken(
      entitlement.customerId,
      body.edition,
    );

    return NextResponse.json({
      url: `${edition.successPath}?token=${encodeURIComponent(token)}`,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to unlock the member download.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
