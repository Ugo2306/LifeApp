export type AccountCategory =
  | "liquidity"
  | "savings"
  | "stocks"
  | "crypto"
  | "real-estate"
  | "other";

export type Account = {
  id: string;
  name: string;
  institution?: string;
  category: AccountCategory;
  value: number;
  ytd?: number;
  emoji: string;
  color: string;
};

export type WealthSnapshot = {
  date: string;
  total: number;
};

export type WealthGoal = {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline?: string;
  emoji: string;
  color: string;
};

export const CATEGORY_LABEL_FR: Record<AccountCategory, string> = {
  liquidity: "Liquidités",
  savings: "Épargne",
  stocks: "Actions",
  crypto: "Crypto",
  "real-estate": "Immobilier",
  other: "Autres",
};

export const CATEGORY_COLOR: Record<AccountCategory, string> = {
  liquidity: "#7BC97A",
  savings: "#F5C518",
  stocks: "#5C8FB8",
  crypto: "#E08A5F",
  "real-estate": "#A89788",
  other: "#6B5444",
};
