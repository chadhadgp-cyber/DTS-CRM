import type { Client, ClientStatus } from "./types";

export const CLIENTS: Client[] = [
  { id: 1, prenom: "Leila", nom: "Bousbia", email: "leila.b@gmail.com", tel: "+216 22 111 222", ville: "Tunis", dest: "Dubai", voyages: 7, total: 38400, note: 4.9, statut: "VIP", color: "#7C3AED", date: "15 juin 2025", notes: "Cliente fidèle depuis 2018. Préfère les hôtels 5★." },
  { id: 2, prenom: "Kamel", nom: "Mbarki", email: "k.mbarki@work.tn", tel: "+216 55 333 444", ville: "Sfax", dest: "Paris", voyages: 3, total: 12600, note: 4.5, statut: "Confirmé", color: "#0284C7", date: "13 juin 2025", notes: "Voyage d'affaires fréquent." },
  { id: 3, prenom: "Salma", nom: "Azzabi", email: "salma.az@gmail.com", tel: "+216 98 555 666", ville: "Sousse", dest: "Barcelone", voyages: 1, total: 2100, note: 4.0, statut: "Prospect", color: "#F72585", date: "11 juin 2025", notes: "Nouveau contact — à relancer." },
  { id: 4, prenom: "Ramzi", nom: "Haddad", email: "r.haddad@email.com", tel: "+216 20 777 888", ville: "Tunis", dest: "Bali", voyages: 5, total: 41200, note: 5.0, statut: "VIP", color: "#059669", date: "10 juin 2025", notes: "Voyage de lune de miel — très satisfait." },
  { id: 5, prenom: "Oussama", nom: "Nasr", email: "o.nasr@mail.tn", tel: "+216 53 999 000", ville: "Bizerte", dest: "Istanbul", voyages: 2, total: 0, note: 3.2, statut: "Annulé", color: "#B45309", date: "8 juin 2025", notes: "A annulé — demande remboursement partiel." },
  { id: 6, prenom: "Amira", nom: "Ferchichi", email: "amira.f@gmail.com", tel: "+216 26 123 456", ville: "La Marsa", dest: "Maldives", voyages: 9, total: 72000, note: 5.0, statut: "VIP", color: "#0F2B4C", date: "7 juin 2025", notes: "VIP Gold — toujours satisfaite." },
  { id: 7, prenom: "Youssef", nom: "Tlili", email: "y.tlili@corp.tn", tel: "+216 71 234 567", ville: "Tunis", dest: "New York", voyages: 4, total: 28500, note: 4.7, statut: "Confirmé", color: "#00B4D8", date: "5 juin 2025", notes: "Corporate — compte entreprise." },
  { id: 8, prenom: "Nadia", nom: "Gharbi", email: "nadia.g@gmail.com", tel: "+216 94 345 678", ville: "Hammamet", dest: "Rome", voyages: 2, total: 6900, note: 4.3, statut: "En attente", color: "#EF4444", date: "3 juin 2025", notes: "Attend confirmation visa." },
];

export const AVATAR_PALETTE = ["#7C3AED", "#0284C7", "#F72585", "#059669", "#B45309", "#0F2B4C", "#00B4D8", "#EF4444"];

export const CLIENT_STATUSES: ClientStatus[] = ["VIP", "Confirmé", "En attente", "Prospect", "Annulé"];

export type ClientFilter = "all" | "vip" | "new" | "inactive" | "corporate";

export const FILTER_PILLS: { key: ClientFilter; label: string }[] = [
  { key: "all", label: "Tous" },
  { key: "vip", label: "⭐ VIP" },
  { key: "new", label: "🆕 Nouveaux" },
  { key: "inactive", label: "💤 Inactifs" },
  { key: "corporate", label: "🏢 Corporate" },
];

export const AGENTS = ["Hatem Ben Brahim", "Rym Khalsi", "Nizar Ben Ali"];

export { statusTone } from "../../lib/status";

export function filterClients(list: Client[], search: string, status: string, pill: ClientFilter): Client[] {
  const q = search.toLowerCase();
  return list.filter((c) => {
    if (q && !(c.prenom + " " + c.nom + c.email + c.dest).toLowerCase().includes(q)) return false;
    if (status && c.statut !== status) return false;
    switch (pill) {
      case "vip": return c.statut === "VIP";
      case "new": return c.voyages === 1;
      case "inactive": return c.statut === "Annulé";
      case "corporate": return c.email.endsWith(".tn") && c.email.includes("corp");
      default: return true;
    }
  });
}
