import { NextResponse } from "next/server";
import { getCourtsideCustomerId } from "@/lib/courtside-session";
import {
  DEFAULT_GUIDE_EDITION,
  getGuideCatalogEntry,
  getGuidePriceId,
  isGuideEditionId,
  PLAYER_GUIDE_PRODUCT,
  type GuideEditionId,
} from "@/lib/guides/catalog";
import { createMembershipDownloadToken } from "@/lib/guides/download-token";
import { getGuideEntitlement } from "@/lib/guides/entitlement";
import { getSiteUrl, getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

async function readEdition(request: Request): Promise<GuideEditionId | null> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return DEFAULT_GUIDE_EDITION;
  }

  try {
    const body = (await request.json()) as { edition?: unknown };
    if (body.edition == null || body.edition === "") {
      return DEFAULT_GUIDE_EDITION;
    }
    return isGuideEditionId(body.edition) ? body.edition : null;
  } catch {
    return DEFAULT_GUIDE_EDITION;
  }
}

export async function POST(request: Request) {
  try {
    const editionId = await readEdition(request);
    if (!editionId) {
      return NextResponse.json(
        { error: "Unknown guide edition." },
        { status: 400 },
      );
    }

    const edition = getGuideCatalogEntry(editionId);
    const siteUrl = getSiteUrl();

    if (edition.complimentaryPlans.length > 0) {
      const entitlement = await getGuideEntitlement(editionId);
      if (entitlement.complimentary && entitlement.customerId) {
        const token = createMembershipDownloadToken(
          entitlement.customerId,
          editionId,
        );
        return NextResponse.json({
          url: `${edition.successPath}?token=${encodeURIComponent(token)}`,
          complimentary: true,
        });
      }
    }

    const stripe = getStripe();
    const priceId = getGuidePriceId(editionId);
    const customerId = await getCourtsideCustomerId();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${siteUrl}/api/stripe/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}${edition.productPath}?canceled=1`,
      billing_address_collection: "auto",
      allow_promotion_codes: true,
      ...(customerId ? { customer: customerId } : {}),
      metadata: {
        product: PLAYER_GUIDE_PRODUCT,
        edition: editionId,
      },
      payment_intent_data: {
        metadata: {
          product: PLAYER_GUIDE_PRODUCT,
          edition: editionId,
        },
      },
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL." },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to start checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
