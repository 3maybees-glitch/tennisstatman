import { NextResponse } from "next/server";
import {
  PLAYER_GUIDE_PRODUCT,
  resolveGuideEditionId,
} from "@/lib/guides/catalog";
import { verifyGuideDownloadToken } from "@/lib/guides/download-token";
import { customerHasComplimentaryGuideAccess } from "@/lib/guides/entitlement";
import {
  guideDownloadErrorResponse,
  serveGuidePdf,
} from "@/lib/guides/serve-pdf";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing download token." }, { status: 400 });
  }

  const payload = verifyGuideDownloadToken(token);
  if (!payload) {
    return NextResponse.json(
      { error: "Download link is invalid or expired." },
      { status: 401 },
    );
  }

  try {
    if (payload.access === "membership") {
      if (!payload.customerId) {
        return NextResponse.json(
          { error: "Membership download could not be verified." },
          { status: 403 },
        );
      }

      const allowed = await customerHasComplimentaryGuideAccess(
        payload.customerId,
        payload.editionId,
      );
      if (!allowed) {
        return NextResponse.json(
          { error: "Courtside Annual or Lifetime membership is required." },
          { status: 403 },
        );
      }

      return await serveGuidePdf(payload.editionId);
    }

    if (!payload.sessionId) {
      return NextResponse.json(
        { error: "Purchase could not be verified." },
        { status: 403 },
      );
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(payload.sessionId);
    const sessionEdition = resolveGuideEditionId(session.metadata?.edition);

    if (
      session.status !== "complete" ||
      session.payment_status !== "paid" ||
      session.metadata?.product !== PLAYER_GUIDE_PRODUCT ||
      sessionEdition !== payload.editionId
    ) {
      return NextResponse.json(
        { error: "Purchase could not be verified." },
        { status: 403 },
      );
    }

    return await serveGuidePdf(payload.editionId);
  } catch (error) {
    return guideDownloadErrorResponse(error);
  }
}
