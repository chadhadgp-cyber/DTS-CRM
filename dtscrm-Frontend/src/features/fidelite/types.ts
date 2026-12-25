export type Tier = "Bronze" | "Argent" | "Or";

export interface Member {
  nom: string;
  init: string;
  color: string;
  tier: Tier;
  points: number;
  next: number;
  nextTier: Tier | null;
}

export interface Reward {
  name: string;
  cost: number;
  icon: string;
  tier: Tier;
}

export const TIER_META: Record<Tier, { icon: string; range: string; gradient: string; text: string; perks: string[] }> = {
  Bronze: { icon: "🥉", range: "0 – 2 999 points", gradient: "linear-gradient(135deg,#8C5A2B,#B97A3E)", text: "#8C5A2B", perks: ["5% de réduction", "Newsletter exclusive"] },
  Argent: { icon: "🥈", range: "3 000 – 7 999 points", gradient: "linear-gradient(135deg,#8A94A6,#C0C8D6)", text: "#5A6478", perks: ["10% de réduction", "Surclassement prioritaire"] },
  Or: { icon: "🥇", range: "8 000+ points", gradient: "linear-gradient(135deg,#B8860B,#F0A500)", text: "#B8860B", perks: ["15% de réduction", "Conciergerie dédiée 24/7"] },
};

export const TIER_COUNTS: Record<Tier, number> = { Bronze: 112, Argent: 58, Or: 16 };
