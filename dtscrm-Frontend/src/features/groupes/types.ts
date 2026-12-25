export type GroupType = "corporate" | "scolaire" | "pelerinage" | "loisir" | "sportif";
export type GroupStatus = "Confirmé" | "En cours" | "En attente" | "Prospect";

export interface Group {
  nom: string;
  dest: string;
  emoji: string;
  bg: string;
  type: GroupType;
  pax: number;
  max: number;
  date: string;
  statut: GroupStatus;
  ca: number;
}

export interface Participant {
  nom: string;
  poste: string;
  visa: string;
  billet: string;
  hotel: string;
  paiement: string;
  color: string;
}
