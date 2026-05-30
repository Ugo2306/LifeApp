export type ReferenceCategory =
  | "travel"
  | "tattoo"
  | "outfit"
  | "food"
  | "activity";

export type Reference = {
  id: string;
  category: ReferenceCategory;
  title: string;
  notes?: string;
  url?: string;
  emoji: string;
  color: string;
  addedAt: string;
};

export const CATEGORY_LABEL_FR: Record<ReferenceCategory, string> = {
  travel: "Voyages",
  tattoo: "Tatouages",
  outfit: "Outfits",
  food: "Resto / Bar",
  activity: "Activités",
};

export const CATEGORY_EMOJI: Record<ReferenceCategory, string> = {
  travel: "✈️",
  tattoo: "🖋️",
  outfit: "👕",
  food: "🍷",
  activity: "🎯",
};

export const CATEGORY_COLOR: Record<ReferenceCategory, string> = {
  travel: "#5C8FB8",
  tattoo: "#1F1410",
  outfit: "#E08A5F",
  food: "#C25450",
  activity: "#7BC97A",
};
