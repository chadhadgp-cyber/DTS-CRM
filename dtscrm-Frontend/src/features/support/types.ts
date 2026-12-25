export interface Ticket {
  id: string;
  subj: string;
  client: string;
  prio: "Urgent" | "Moyenne" | "Basse";
  color: string;
  time: string;
  statut: "En cours" | "Résolu";
}
