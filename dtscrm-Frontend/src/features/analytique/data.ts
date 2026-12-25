export const REV = [
  { m: "Juil", v: 98 }, { m: "Août", v: 142 }, { m: "Sep", v: 118 }, { m: "Oct", v: 135 },
  { m: "Nov", v: 156 }, { m: "Déc", v: 189 }, { m: "Jan", v: 98 }, { m: "Fév", v: 118 },
  { m: "Mar", v: 142 }, { m: "Avr", v: 130 }, { m: "Mai", v: 163 }, { m: "Juin", v: 184 },
];

export const DESTS = [
  { name: "Autres", pct: 32, color: "#7C3AED" },
  { name: "Dubai", pct: 28, color: "#0F2B4C" },
  { name: "Paris", pct: 22, color: "#00B4D8" },
  { name: "Bali", pct: 18, color: "#F0A500" },
];

export const AGENTS_TOP = [
  { init: "SM", nom: "Hatem Ben Brahim", ca: "312K TND", pct: 92, grad: "linear-gradient(135deg,#00B4D8,#F0A500)" },
  { init: "RK", nom: "Rym Khalsi", ca: "248K TND", pct: 74, grad: "linear-gradient(135deg,#7C3AED,#EC4899)" },
  { init: "NB", nom: "Nizar Ben Ali", ca: "204K TND", pct: 61, grad: "linear-gradient(135deg,#059669,#06D6A0)" },
  { init: "YH", nom: "Yassine Hajri", ca: "148K TND", pct: 45, grad: "linear-gradient(135deg,#B45309,#F0A500)" },
];

export const FUNNEL = [
  { label: "Prospects", value: "420", width: "100%", gradient: "linear-gradient(90deg,#0F2B4C,#1A3A60)" },
  { label: "Devis envoyés", value: "312", width: "85%", gradient: "linear-gradient(90deg,#1A3A60,#00B4D8)" },
  { label: "Négociation", value: "198", width: "65%", gradient: "linear-gradient(90deg,#00B4D8,#06D6A0)" },
  { label: "Confirmés", value: "142", width: "45%", gradient: "linear-gradient(90deg,#06D6A0,#059669)" },
];

export const KPIS = [
  { label: "CA ce mois", value: "184K TND", icon: "fa-coins", tone: "blue" as const, trend: { text: "+22%", direction: "up" as const } },
  { label: "CA YTD", value: "912K TND", icon: "fa-chart-line", tone: "teal" as const, trend: { text: "+12%", direction: "up" as const } },
  { label: "Taux conversion", value: "68%", icon: "fa-percentage", tone: "gold" as const, trend: { text: "+3%", direction: "up" as const } },
  { label: "Panier moyen", value: "2 850 TND", icon: "fa-receipt", tone: "rose" as const, trend: { text: "-4%", direction: "down" as const } },
];
