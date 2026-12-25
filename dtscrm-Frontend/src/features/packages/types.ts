export type PkgType = "sejour" | "circuit" | "croisiere" | "affaires" | "lune" | "groupe";

export interface TravelPackage {
  nom: string;
  dest: string;
  emoji: string;
  bg: string;
  type: PkgType;
  prix: number;
  inclus: string[];
  vendu: number;
  badge: string | null;
  marge: number;
}

export const PKG_TYPE_LABELS: Record<PkgType, string> = {
  sejour: "🏖️ Séjours",
  circuit: "🗺️ Circuits",
  croisiere: "🚢 Croisières",
  affaires: "💼 Voyages d'affaires",
  lune: "💍 Lune de miel",
  groupe: "👥 Groupes",
};
