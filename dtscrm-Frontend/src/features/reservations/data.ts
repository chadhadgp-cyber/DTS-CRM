import type { Reservation } from "./types";

export const RESERVATIONS: Reservation[] = [
  {
    id: "RES-2025-0142", client: "Sophie Martin", clientInitials: "SM", clientColor: "#3B82F6",
    destination: "Paris, France", destinationEmoji: "🇫🇷", destinationGradient: "linear-gradient(135deg,#3B82F6,#1E40AF)",
    dates: "15-22 juin 2025", voyageurLabel: "2 adultes", voyageurs: 2, montant: 8400, montantPaye: 8400,
    payStatus: "Payé intégralement", statut: "Confirmée",
    detail: "Vol aller-retour Tunis-CDG, hôtel 4* Le Marais, transferts privatisés",
  },
  {
    id: "RES-2025-0139", client: "Ahmed Ben Ali", clientInitials: "AB", clientColor: "#F59E0B",
    destination: "Dubaï, UAE", destinationEmoji: "🇦🇪", destinationGradient: "linear-gradient(135deg,#F59E0B,#B45309)",
    dates: "10-17 juillet 2025", voyageurLabel: "Famille (4)", voyageurs: 4, montant: 12800, montantPaye: 6400,
    payStatus: "Acompte versé", statut: "Confirmée",
    detail: "Vols aller-retour, hôtel 5* Palm Jumeirah, excursions desert + safari",
  },
  {
    id: "RES-2025-0136", client: "Fatima Trabelsi", clientInitials: "FT", clientColor: "#EC4899",
    destination: "Istanbul, Turquie", destinationEmoji: "🇹🇷", destinationGradient: "linear-gradient(135deg,#EC4899,#9D174D)",
    dates: "5-12 août 2025", voyageurLabel: "2 adultes", voyageurs: 2, montant: 5200, montantPaye: 0,
    payStatus: "Non payé", statut: "En attente",
    detail: "Vols + hôtel boutique Sultanahmet + croisière Bosphore",
  },
  {
    id: "RES-2025-0131", client: "Karim Gharbi", clientInitials: "KG", clientColor: "#10B981",
    destination: "Rome, Italie", destinationEmoji: "🇮🇹", destinationGradient: "linear-gradient(135deg,#10B981,#065F46)",
    dates: "20-27 juin 2025", voyageurLabel: "2 adultes", voyageurs: 2, montant: 6800, montantPaye: 3400,
    payStatus: "Acompte versé", statut: "Confirmée",
    detail: "Vols + hôtel 3* Trastevere + Visite Vatican & Colisée",
  },
  {
    id: "RES-2025-0128", client: "Nour El Feki", clientInitials: "NF", clientColor: "#8B5CF6",
    destination: "Malé, Maldives", destinationEmoji: "🇲🇻", destinationGradient: "linear-gradient(135deg,#8B5CF6,#4C1D95)",
    dates: "1-10 septembre 2025", voyageurLabel: "Couple", voyageurs: 2, montant: 18400, montantPaye: 9200,
    payStatus: "Acompte versé", statut: "Confirmée",
    detail: "Vols + resort 5* all inclusive + transfert hydravion",
  },
  {
    id: "RES-2025-0124", client: "Omar Mansouri", clientInitials: "OM", clientColor: "#EF4444",
    destination: "New York, USA", destinationEmoji: "🇺🇸", destinationGradient: "linear-gradient(135deg,#EF4444,#7F1D1D)",
    dates: "18-25 août 2025", voyageurLabel: "Famille (5)", voyageurs: 5, montant: 24500, montantPaye: 24500,
    payStatus: "Payé intégralement", statut: "Confirmée",
    detail: "Vols + hôtel Manhattan + CityPass + transferts",
  },
  {
    id: "RES-2025-0119", client: "Leïla Hamdi", clientInitials: "LH", clientColor: "#06B6D4",
    destination: "Athènes, Grèce", destinationEmoji: "🇬🇷", destinationGradient: "linear-gradient(135deg,#06B6D4,#155E75)",
    dates: "22-29 juin 2025", voyageurLabel: "2 adultes", voyageurs: 2, montant: 4900, montantPaye: 4900,
    payStatus: "Payé intégralement", statut: "Confirmée",
    detail: "Vols + hôtel Plaka + croisière îles",
  },
  {
    id: "RES-2025-0115", client: "Mehdi Khelifi", clientInitials: "MK", clientColor: "#84CC16",
    destination: "Casablanca, Maroc", destinationEmoji: "🇲🇦", destinationGradient: "linear-gradient(135deg,#84CC16,#3F6212)",
    dates: "28 juin - 5 juillet 2025", voyageurLabel: "3 adultes", voyageurs: 3, montant: 3200, montantPaye: 1600,
    payStatus: "Acompte versé", statut: "Confirmée",
    detail: "Vols + riad médina + excursion Chefchaouen",
  },
  {
    id: "RES-2025-0110", client: "Yasmine Belhadj", clientInitials: "YB", clientColor: "#F97316",
    destination: "Bangkok, Thaïlande", destinationEmoji: "🇹🇭", destinationGradient: "linear-gradient(135deg,#F97316,#7C2D12)",
    dates: "12-26 août 2025", voyageurLabel: "2 adultes", voyageurs: 2, montant: 9600, montantPaye: 0,
    payStatus: "Non payé", statut: "En attente",
    detail: "Vols + hôtel 4* Sukhumvit + circuits nord",
  },
  {
    id: "RES-2025-0098", client: "Hichem Zribi", clientInitials: "HZ", clientColor: "#6366F1",
    destination: "Lisbonne, Portugal", destinationEmoji: "🇵🇹", destinationGradient: "linear-gradient(135deg,#6366F1,#312E81)",
    dates: "8-15 mai 2025", voyageurLabel: "2 adultes", voyageurs: 2, montant: 4400, montantPaye: 4400,
    payStatus: "Payé intégralement", statut: "Annulée",
    detail: "Annulée par le client — remboursement en cours",
  },
];

export const RES_KPIS = [
  { value: "87", label: "Réservations ce mois", icon: "fa-suitcase-rolling", color: "blue", trend: "+8%" },
  { value: "64", label: "Confirmées", icon: "fa-check-circle", color: "teal", trend: "+5" },
  { value: "18", label: "En attente paiement", icon: "fa-hourglass-half", color: "gold", trend: "-3", down: true },
  { value: "5", label: "Départs cette semaine", icon: "fa-plane-departure", color: "rose", trend: "+2" },
] as const;

export const RES_FILTERS = [
  { key: "all", label: "Toutes (87)" },
  { key: "Confirmée", label: "✅ Confirmées" },
  { key: "En attente", label: "⏳ En attente" },
  { key: "Départ imminent", label: "🛫 Départ imminent" },
  { key: "Annulée", label: "❌ Annulées" },
] as const;
