import Image from "next/image";
import { MATCH_POINT_2027_PREVIEWS } from "@/lib/data/guides/match-point-2027";

export function MatchPointPreviewGallery() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {MATCH_POINT_2027_PREVIEWS.map((preview, index) => (
        <figure
          key={preview.src}
          className="overflow-hidden rounded-2xl border border-white/10 bg-navy-light/60"
        >
          <div className="relative aspect-[1240/1754] bg-navy">
            <Image
              src={preview.src}
              alt={preview.alt}
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover object-top"
              priority={index === 0}
            />
          </div>
          <figcaption className="border-t border-white/5 px-4 py-3 text-sm text-muted">
            {preview.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
