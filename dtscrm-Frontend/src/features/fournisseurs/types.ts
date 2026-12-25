export type FournType = "hotel" | "compagnie" | "transport" | "activite" | "assurance";

export interface Fournisseur {
  nom: string;
  type: FournType;
  dest: string;
  note: number;
  contrat: "actif" | "bientot" | "expire";
  commission: number;
  volume: number;
  emoji: string;
  color: string;
}

export const FOUR_TYPE_LABELS: Record<FournType, string> = {
  hotel: "🏨 Hôtels",
  compagnie: "✈️ Compagnies aériennes",
  transport: "🚌 Transferts",
  activite: "🎭 Activités",
  assurance: "🛡️ Assurances",
};
