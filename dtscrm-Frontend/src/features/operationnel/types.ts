export interface Flight {
  num: string;
  compagnie: string;
  from: string;
  to: string;
  heure: string;
  statut: "ontime" | "delayed" | "boarding" | "cancelled";
  retard?: string;
  pax: string[];
}

export interface Alert {
  type: "urgent" | "warn" | "info";
  icon: string;
  color: string;
  msg: string;
  time: string;
}

export interface Pax {
  nom: string;
  vol: string;
  pax: number;
  statut: string;
  color: string;
}
