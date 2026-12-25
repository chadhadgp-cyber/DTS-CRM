import type { Doc } from "./types";

export const DOCS: Doc[] = [
  { id: "DEV-2025-412", type: "Devis", client: "M. Cherif", dest: "Barcelone", date: "2025-06-14", due: "2025-06-29", tva: 13, remise: 0, statut: "En attente", convertedTo: null,
    lines: [{ desc: "Vol aller-retour Tunis-Barcelone", qty: 2, pu: 450 }, { desc: "Hôtel 4★ 5 nuits", qty: 1, pu: 860 }, { desc: "Transferts aéroport", qty: 2, pu: 70 }],
    notes: "Validité du devis : 15 jours. Paiement à la confirmation." },
  { id: "FAC-2025-298", type: "Facture", client: "Leila Bousbia", dest: "Dubai", date: "2025-06-12", due: "2025-07-12", tva: 13, remise: 5, statut: "Payée", convertedTo: null,
    lines: [{ desc: "Package Dubai 6 personnes 7 nuits", qty: 6, pu: 2100 }, { desc: "Excursions incluses", qty: 1, pu: 890 }, { desc: "Assurance voyage groupe", qty: 6, pu: 45 }],
    notes: "" },
  { id: "DEV-2025-411", type: "Devis", client: "Mme. Trabelsi", dest: "Paris", date: "2025-06-11", due: "2025-06-26", tva: 13, remise: 0, statut: "Accepté", convertedTo: "FAC-2025-297",
    lines: [{ desc: "Vol Tunis-Paris-Tunis", qty: 3, pu: 580 }, { desc: "Hôtel Centre Paris 5 nuits", qty: 3, pu: 320 }, { desc: "Pass Musées Paris", qty: 3, pu: 65 }],
    notes: "Offre spéciale famille." },
  { id: "FAC-2025-297", type: "Facture", client: "Mme. Trabelsi", dest: "Paris", date: "2025-06-11", due: "2025-07-11", tva: 13, remise: 0, statut: "Impayé", convertedTo: null,
    lines: [{ desc: "Vol Tunis-Paris-Tunis", qty: 3, pu: 580 }, { desc: "Hôtel Centre Paris 5 nuits", qty: 3, pu: 320 }, { desc: "Pass Musées Paris", qty: 3, pu: 65 }],
    notes: "Converti depuis DEV-2025-411." },
  { id: "DEV-2025-410", type: "Devis", client: "Couple Mansour", dest: "Bali", date: "2025-06-08", due: "2025-06-23", tva: 13, remise: 10, statut: "En attente", convertedTo: null,
    lines: [{ desc: "Vol Tunis-Bali (via Doha)", qty: 2, pu: 1850 }, { desc: "Villa privée 10 nuits", qty: 1, pu: 2800 }, { desc: "Spa et activités inclus", qty: 2, pu: 350 }],
    notes: "Remise fidélité 10% appliquée." },
  { id: "FAC-2025-296", type: "Facture", client: "Famille Hamdi", dest: "Marrakech", date: "2025-06-05", due: "2025-06-20", tva: 7, remise: 0, statut: "Payée", convertedTo: null,
    lines: [{ desc: "Séjour Marrakech 7j/6n 4 personnes", qty: 4, pu: 900 }, { desc: "Excursion désert", qty: 4, pu: 180 }],
    notes: "" },
  { id: "DEV-2025-409", type: "Devis", client: "Société Tunair", dest: "Dubai", date: "2025-06-03", due: "2025-06-18", tva: 13, remise: 8, statut: "Accepté", convertedTo: "FAC-2025-295",
    lines: [{ desc: "Voyage d'affaires Dubai 12 personnes", qty: 12, pu: 1200 }, { desc: "Hôtel Business 5★ 4 nuits", qty: 12, pu: 480 }, { desc: "Salle de conférence", qty: 4, pu: 350 }],
    notes: "Remise corporate 8%." },
  { id: "FAC-2025-295", type: "Facture", client: "Société Tunair", dest: "Dubai", date: "2025-06-03", due: "2025-07-03", tva: 13, remise: 8, statut: "Impayé", convertedTo: null,
    lines: [{ desc: "Voyage d'affaires Dubai 12 personnes", qty: 12, pu: 1200 }, { desc: "Hôtel Business 5★ 4 nuits", qty: 12, pu: 480 }, { desc: "Salle de conférence", qty: 4, pu: 350 }],
    notes: "Converti depuis DEV-2025-409." },
];

export const DOC_FILTERS = [
  { key: "all", label: "Tous" },
  { key: "Devis", label: "📋 Devis" },
  { key: "Facture", label: "🧾 Factures" },
  { key: "Accepté", label: "✅ Acceptés" },
  { key: "Impayé", label: "⚠️ Impayés" },
] as const;

export const DOC_KPIS = [
  { label: "Documents émis", value: "156", icon: "fa-file-invoice", tone: "blue" as const },
  { label: "Devis en attente", value: "23", icon: "fa-clock", tone: "gold" as const },
  { label: "Taux d'acceptation", value: "68%", icon: "fa-check-double", tone: "teal" as const },
  { label: "Factures impayées", value: "7", icon: "fa-exclamation-circle", tone: "rose" as const },
];

export function nextDocId(docs: Doc[], type: "Devis" | "Facture"): string {
  const prefix = type === "Facture" ? "FAC" : "DEV";
  const max = docs.filter((d) => d.id.startsWith(prefix)).length;
  return `${prefix}-2025-${300 + max + 1}`;
}
