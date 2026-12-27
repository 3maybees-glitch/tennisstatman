export type GearCategoryId =
  | "racquets"
  | "polyester"
  | "multifilament"
  | "overgrips"
  | "balls"
  | "shoes"
  | "books";

export type GearCategory = {
  id: GearCategoryId;
  title: string;
  blurb: string;
  /** Amazon search keywords — never an ASIN or /dp/ path. */
  query: string;
};

export const GEAR_CATEGORIES: GearCategory[] = [
  {
    id: "racquets",
    title: "Pro tour racquets",
    blurb: "Current player-style frames for baseline, all-court, and serve-first games.",
    query: "professional tennis racquet",
  },
  {
    id: "polyester",
    title: "Polyester strings",
    blurb: "Control-oriented poly sets used for spin and a firmer stringbed.",
    query: "polyester tennis string",
  },
  {
    id: "multifilament",
    title: "Multifilament strings",
    blurb: "Softer multifilament options for comfort and a more lively response.",
    query: "multifilament tennis string",
  },
  {
    id: "overgrips",
    title: "Overgrips",
    blurb: "Tacky and dry overgrips for sweat, feel, and a fresh handle.",
    query: "tennis overgrip",
  },
  {
    id: "balls",
    title: "Championship tennis balls",
    blurb: "Extra-duty and championship cans for hard courts and regular hitting.",
    query: "championship extra duty tennis balls",
  },
  {
    id: "shoes",
    title: "Court shoes",
    blurb: "Hard-court and clay tennis shoes built for lateral movement.",
    query: "tennis court shoes",
  },
  {
    id: "books",
    title: "Strategy & analytics books",
    blurb: "Tactics, match play, and tennis analytics titles for the stats-minded fan.",
    query: "tennis strategy tactics analytics book",
  },
];

const CATEGORY_BY_ID = new Map(GEAR_CATEGORIES.map((category) => [category.id, category]));

function category(id: GearCategoryId): GearCategory {
  const match = CATEGORY_BY_ID.get(id);
  if (!match) {
    throw new Error(`Unknown gear category: ${id}`);
  }
  return match;
}

function playstyleBucket(playstyle: string): GearCategoryId[] {
  const text = playstyle.toLowerCase();

  if (
    /serve|first-strike|artillery|tower|power|sledgehammer|wrecking|heavyweight/.test(
      text,
    )
  ) {
    return ["racquets", "polyester", "overgrips", "balls"];
  }

  if (/defense|counter|movement|hurricane|assassin|scrapper/.test(text)) {
    return ["shoes", "multifilament", "overgrips", "balls"];
  }

  if (/topspin|baseline|grinder|steamroller|metronome/.test(text)) {
    return ["racquets", "polyester", "shoes", "overgrips"];
  }

  if (/net|all-court|volley|poet|showman/.test(text)) {
    return ["racquets", "multifilament", "shoes", "overgrips"];
  }

  return ["racquets", "polyester", "overgrips", "shoes"];
}

/** Compact, playstyle-aware gear picks. The repo stores no player equipment metadata. */
export function gearForPlaystyle(playstyle: string): GearCategory[] {
  return playstyleBucket(playstyle).map(category);
}
