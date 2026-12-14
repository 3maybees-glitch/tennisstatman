import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, absoluteUrl } from "./site";

type PageMetadataInput = {
  title: string;
  description?: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  openGraphImagePath?: string;
};

export const DEFAULT_OG_IMAGE_PATH = "/opengraph-image";

export const DEFAULT_OG_IMAGE = {
  url: absoluteUrl(DEFAULT_OG_IMAGE_PATH),
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — Next-Gen Tennis Analytics`,
};

function socialImages(imagePath: string) {
  const url = absoluteUrl(imagePath);
  return {
    openGraphImages: [
      {
        url,
        width: 1200,
        height: 630,
        alt: DEFAULT_OG_IMAGE.alt,
      },
    ],
    twitterImages: [url],
  };
}

export function buildPageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
  keywords = SITE_KEYWORDS,
  noIndex = false,
  openGraphImagePath = DEFAULT_OG_IMAGE_PATH,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const ogTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const { openGraphImages, twitterImages } = socialImages(openGraphImagePath);

  return {
    // Root `app/page.tsx` shares a segment with the root layout, so the layout
    // title template does not apply there. An absolute title keeps every page,
    // including the homepage, on the same "… | TennisStatMan" pattern.
    title: { absolute: ogTitle },
    description,
    keywords,
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
      images: openGraphImages,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      site: "@TennisStatMan",
      creator: "@TennisStatMan",
      images: twitterImages,
    },
  };
}