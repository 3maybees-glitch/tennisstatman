import { readFile, stat } from "node:fs/promises";
import { NextResponse } from "next/server";
import type { GuideEditionId } from "@/lib/guides/catalog";
import {
  getGuideDownloadFilename,
  getGuidePdfPath,
} from "@/lib/guides/download-token";

export async function serveGuidePdf(editionId: GuideEditionId) {
  const pdfPath = getGuidePdfPath(editionId);
  await stat(pdfPath);
  const file = await readFile(pdfPath);
  const body = new Uint8Array(file);

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${getGuideDownloadFilename(editionId)}"`,
      "Content-Length": String(body.byteLength),
      "Cache-Control": "no-store",
    },
  });
}

export function guideDownloadErrorResponse(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Unable to download guide.";
  const status = message.includes("ENOENT") ? 404 : 500;
  return NextResponse.json({ error: message }, { status });
}
