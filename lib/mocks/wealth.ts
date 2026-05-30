import type {
  Account,
  WealthGoal,
  WealthSnapshot,
} from "@/lib/types/wealth";

export const MOCK_ACCOUNTS: Account[] = [
  {
    id: "a-cc",
    name: "Compte courant",
    institution: "Boursorama",
    category: "liquidity",
    value: 3420,
    ytd: 0,
    emoji: "💳",
    color: "#7BC97A",
  },
  {
    id: "a-livret",
    name: "Livret A",
    institution: "Caisse d'Épargne",
    category: "savings",
    value: 12500,
    ytd: 2.8,
    emoji: "🏦",
    color: "#F5C518",
  },
  {
    id: "a-ldds",
    name: "LDDS",
    institution: "Caisse d'Épargne",
    category: "savings",
    value: 5800,
    ytd: 2.8,
    emoji: "📒",
    color: "#F4D77A",
  },
  {
    id: "a-pea",
    name: "PEA",
    institution: "Bourse Direct",
    category: "stocks",
    value: 18420,
    ytd: 14.6,
    emoji: "📈",
    color: "#5C8FB8",
  },
  {
    id: "a-av",
    name: "Assurance vie",
    institution: "Linxea",
    category: "stocks",
    value: 22100,
    ytd: 8.2,
    emoji: "🛡️",
    color: "#3F6E94",
  },
  {
    id: "a-btc",
    name: "Bitcoin",
    institution: "Ledger",
    category: "crypto",
    value: 4850,
    ytd: 38.4,
    emoji: "₿",
    color: "#E08A5F",
  },
  {
    id: "a-eth",
    name: "Ethereum",
    institution: "Ledger",
    category: "crypto",
    value: 2200,
    ytd: 21.7,
    emoji: "Ξ",
    color: "#C25450",
  },
  {
    id: "a-immo",
    name: "Résidence principale",
    institution: "Notaire",
    category: "real-estate",
    value: 215000,
    ytd: 3.1,
    emoji: "🏠",
    color: "#A89788",
  },
];

export const MOCK_WEALTH_HISTORY: WealthSnapshot[] = (() => {
  const out: WealthSnapshot[] = [];
  const now = new Date();
  const baseTotal = 280000;
  for (let i = 23; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const drift = Math.sin(i / 3) * 4000 + i * -800;
    const total = Math.round(baseTotal - drift);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    out.push({ date: `${year}-${month}`, total });
  }
  return out;
})();

export const MOCK_GOALS: WealthGoal[] = [
  {
    id: "g-emergency",
    name: "Épargne précaution",
    target: 20000,
    current: 18300,
    emoji: "🚨",
    color: "#F5C518",
  },
  {
    id: "g-trip",
    name: "Voyage Japon 2027",
    target: 8000,
    current: 2150,
    deadline: "2027-04-01",
    emoji: "🗾",
    color: "#5C8FB8",
  },
  {
    id: "g-retire",
    name: "Retraite anticipée",
    target: 500000,
    current: 67390,
    deadline: "2045-01-01",
    emoji: "🏖️",
    color: "#7BC97A",
  },
];
