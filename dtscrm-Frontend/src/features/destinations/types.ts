export interface Destination {
  city: string;
  country: string;
  emoji: string;
  bg: string;
  voyages: number;
  prix: number;
  note: number;
  season: string[];
  trend: "up" | "flat" | "down";
}
