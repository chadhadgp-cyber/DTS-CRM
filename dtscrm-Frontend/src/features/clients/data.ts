import type { ClientFilter } from "./types";

export const AVATAR_PALETTE = ["#7C3AED", "#0284C7", "#F72585", "#059669", "#B45309", "#0F2B4C", "#00B4D8", "#EF4444"];

/** Statuts client : value = enum backend, label = libellé affiché */
export const CLIENT_STATUSES: { value: string; label: string }[] = [
  { value: "vip", label: "VIP" },
  { value: "confirmed", label: "Confirmé" },
  { value: "pending", label: "En attente" },
  { value: "prospect", label: "Prospect" },
  { value: "cancelled", label: "Annulé" },
];

export const FILTER_PILLS: { key: ClientFilter; label: string }[] = [
  { key: "all", label: "Tous" },
  { key: "vip", label: "⭐ VIP" },
  { key: "new", label: "🆕 Nouveaux" },
  { key: "inactive", label: "💤 Inactifs" },
  { key: "corporate", label: "🏢 Corporate" },
];

export { statusTone } from "../../lib/status";
