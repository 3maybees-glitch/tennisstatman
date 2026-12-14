import type { Metadata } from "next";
import { CalendarView } from "@/components/CalendarView";
import { MascotExplainer } from "@/components/MascotExplainer";
import { JsonLd } from "@/components/JsonLd";
import { tournaments } from "@/lib/data/tournaments";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { CalendarDays } from "lucide-react";

export const metadata: Metadata = buildPageMetadata({
  title: "Master Calendar",
  description:
    "Every pro tennis event in one calendar — Slams, Masters, 500s, 250s, Challengers, and ITF with dates, surfaces, and prize money.",
  path: "/calendar",
});

export default function CalendarPage() {
  const calendarItems = [...tournaments]
    .sort((a, b) => a.start.localeCompare(b.start))
    .slice(0, 20)
    .map((event) => ({
      name: `${event.name} (${event.tier})`,
      path: `/calendar#${event.id}`,
    }));

  return (
    <div className="court-pattern">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Calendar", path: "/calendar" },
          ]),
          itemListJsonLd({
            name: "Professional tennis tournament calendar",
            items: calendarItems,
          }),
        ]}
      />
      <section className="border-b border-white/5 bg-navy-light/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 px-6 py-16">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <CalendarDays className="text-gold" size={28} />
              <h1 className="text-4xl font-bold">The Master Calendar</h1>
            </div>
            <p className="mt-4 max-w-3xl text-xl text-foreground/90">
              Every level of professional tennis in one place — from the Grand
              Slams down to the Challengers and ITF events where next
              year&apos;s stars are grinding right now. Filter by level and
              surface.
            </p>
          </div>
          <MascotExplainer pose="calendar">
            My favorite page — 11 months of tennis, zero weeks off. Each card
            shows the reigning champ and the final score from the last time
            the trophy was handed out.
          </MascotExplainer>
        </div>
      </section>
      <CalendarView />
    </div>
  );
}