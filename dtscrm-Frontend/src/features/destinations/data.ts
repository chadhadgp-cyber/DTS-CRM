import type { Destination } from "./types";

export const DESTINATIONS: Destination[] = [
  { city: "Paris", country: "France", emoji: "🗼", bg: "linear-gradient(135deg,#1A3A60,#00B4D8)", voyages: 34, prix: 3800, note: 4.7, season: ["Avr", "Mai", "Juin"], trend: "up" },
  { city: "Dubai", country: "Émirats Arabes Unis", emoji: "🌆", bg: "linear-gradient(135deg,#B45309,#F0A500)", voyages: 28, prix: 5200, note: 4.9, season: ["Nov", "Déc", "Jan"], trend: "up" },
  { city: "Bali", country: "Indonésie", emoji: "🌴", bg: "linear-gradient(135deg,#065F46,#06D6A0)", voyages: 19, prix: 6800, note: 4.8, season: ["Mai", "Juin", "Sep"], trend: "up" },
  { city: "Marrakech", country: "Maroc", emoji: "🕌", bg: "linear-gradient(135deg,#7C3AED,#EC4899)", voyages: 16, prix: 2100, note: 4.5, season: ["Mar", "Avr", "Oct"], trend: "flat" },
  { city: "Istanbul", country: "Turquie", emoji: "🕍", bg: "linear-gradient(135deg,#7C3AED,#EC4899)", voyages: 22, prix: 2900, note: 4.6, season: ["Avr", "Mai", "Sep"], trend: "up" },
  { city: "Rome", country: "Italie", emoji: "🏛️", bg: "linear-gradient(135deg,#0F2B4C,#00B4D8)", voyages: 15, prix: 3200, note: 4.7, season: ["Avr", "Mai", "Sep"], trend: "flat" },
  { city: "Maldives", country: "Maldives", emoji: "🏝️", bg: "linear-gradient(135deg,#0284C7,#00B4D8)", voyages: 12, prix: 9100, note: 5.0, season: ["Déc", "Jan", "Fév"], trend: "up" },
  { city: "Barcelone", country: "Espagne", emoji: "⛪", bg: "linear-gradient(135deg,#B5179E,#F72585)", voyages: 11, prix: 2400, note: 4.4, season: ["Mai", "Juin", "Sep"], trend: "down" },
  { city: "New York", country: "États-Unis", emoji: "🗽", bg: "linear-gradient(135deg,#0F2B4C,#1A3A60)", voyages: 9, prix: 7600, note: 4.6, season: ["Mai", "Juin", "Oct"], trend: "flat" },
  { city: "Santorini", country: "Grèce", emoji: "⛵", bg: "linear-gradient(135deg,#0077B6,#90E0EF)", voyages: 8, prix: 5400, note: 4.9, season: ["Juin", "Juil", "Sep"], trend: "up" },
  { city: "Tokyo", country: "Japon", emoji: "🏯", bg: "linear-gradient(135deg,#C9184A,#FF758F)", voyages: 6, prix: 8900, note: 4.8, season: ["Mar", "Avr", "Nov"], trend: "up" },
  { city: "Le Caire", country: "Égypte", emoji: "🐫", bg: "linear-gradient(135deg,#B45309,#FFD166)", voyages: 7, prix: 2800, note: 4.3, season: ["Oct", "Nov", "Mar"], trend: "flat" },
];
