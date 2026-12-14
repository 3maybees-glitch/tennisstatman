import { ImageResponse } from "next/og";
import { findRosterPlayer } from "@/lib/data/roster";
import { currentPulse } from "@/lib/data/players";
import { overallScore } from "@/lib/data/grades";

export const alt = "TennisStatMan player card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type PageProps = { params: Promise<{ id: string }> };

export default async function PlayerOpenGraphImage({ params }: PageProps) {
  const { id } = await params;
  const player = await findRosterPlayer(id);

  if (!player) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0d1b2a",
            color: "#e8edf5",
            fontSize: 48,
            fontWeight: 700,
          }}
        >
          Player not found
        </div>
      ),
      { ...size },
    );
  }

  const pulse = currentPulse(player);
  const overall = overallScore(player.skills);
  const accent = player.tour === "ATP" ? "#40916c" : "#8b5cf6";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: `linear-gradient(135deg, #070d18 0%, #0d1b2a 50%, ${accent} 220%)`,
          color: "#e8edf5",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ fontSize: 24, color: "#d4af37", letterSpacing: "0.12em" }}>
            TENNISSTATMAN
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              padding: "8px 20px",
              borderRadius: 999,
              background: `${accent}66`,
            }}
          >
            {player.tour} #{player.rank}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05 }}>
            {player.name}
          </div>
          <div style={{ marginTop: 16, fontSize: 30, color: "#b8c5d6" }}>
            {player.countryName} · PULSE {pulse} · Overall {overall}
          </div>
        </div>
        <div style={{ fontSize: 26, color: "#d4af37" }}>
          Player card · Skill grades & scouting verdict
        </div>
      </div>
    ),
    { ...size },
  );
}