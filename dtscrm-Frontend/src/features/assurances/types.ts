export interface InsProduct {
  nom: string;
  icon: string;
  color: string;
  desc: string;
  prime: string;
  commission: string;
}

export interface Police {
  id: string;
  client: string;
  type: string;
  assureur: string;
  prime: number;
  statut: "active" | "sinistre";
  dest: string;
}

export interface Sinistre {
  client: string;
  type: string;
  police: string;
  montant: number;
  date: string;
  statut: "En instruction" | "Remboursé" | "En attente pièces";
  color: string;
}
