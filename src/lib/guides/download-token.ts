import { createHmac, timingSafeEqual } from "node:crypto";
import {
  DEFAULT_GUIDE_EDITION,
  getGuideCatalogEntry,
  isGuideEditionId,
  type GuideEditionId,
} from "@/lib/guides/catalog";

const DEFAULT_TTL_SECONDS = 60 * 60 * 24; // 24 hours

function getSecret(): string {
  const secret =
    process.env.GUIDE_DOWNLOAD_SECRET?.trim() ||
    process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) {
    throw new Error(
      "GUIDE_DOWNLOAD_SECRET or STRIPE_SECRET_KEY is required for guide downloads.",
    );
  }
  return secret;
}

export type GuideDownloadAccess = "purchase" | "membership";

export type GuideDownloadPayload = {
  sessionId?: string;
  customerId?: string;
  access: GuideDownloadAccess;
  editionId: GuideEditionId;
  exp: number;
};

function encode(payload: GuideDownloadPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function decode(tokenBody: string): GuideDownloadPayload | null {
  try {
    const json = Buffer.from(tokenBody, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as Partial<GuideDownloadPayload> & {
      editionId?: string;
    };

    if (typeof parsed.exp !== "number" || !isGuideEditionId(parsed.editionId)) {
      return null;
    }

    const access: GuideDownloadAccess =
      parsed.access === "membership" ? "membership" : "purchase";

    if (access === "purchase") {
      if (typeof parsed.sessionId !== "string" || !parsed.sessionId) {
        return null;
      }
      return {
        sessionId: parsed.sessionId,
        access,
        editionId: parsed.editionId,
        exp: parsed.exp,
      };
    }

    if (typeof parsed.customerId !== "string" || !parsed.customerId) {
      return null;
    }

    return {
      customerId: parsed.customerId,
      access,
      editionId: parsed.editionId,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

function sign(body: string): string {
  return createHmac("sha256", getSecret()).update(body).digest("base64url");
}

function mintToken(payload: GuideDownloadPayload): string {
  const body = encode(payload);
  return `${body}.${sign(body)}`;
}

export function createGuideDownloadToken(
  sessionId: string,
  editionId: GuideEditionId = DEFAULT_GUIDE_EDITION,
  ttlSeconds = DEFAULT_TTL_SECONDS,
): string {
  return mintToken({
    sessionId,
    access: "purchase",
    editionId,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
}

export function createMembershipDownloadToken(
  customerId: string,
  editionId: GuideEditionId,
  ttlSeconds = DEFAULT_TTL_SECONDS,
): string {
  return mintToken({
    customerId,
    access: "membership",
    editionId,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
}

export function verifyGuideDownloadToken(
  token: string,
): GuideDownloadPayload | null {
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  const payload = decode(body);
  if (!payload) return null;
  if (payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

export function getGuidePdfPath(
  editionId: GuideEditionId = DEFAULT_GUIDE_EDITION,
): string {
  return `${process.cwd()}/content/guides/${getGuideCatalogEntry(editionId).pdfFilename}`;
}

export function getGuideDownloadFilename(
  editionId: GuideEditionId = DEFAULT_GUIDE_EDITION,
): string {
  return getGuideCatalogEntry(editionId).downloadFilename;
}
