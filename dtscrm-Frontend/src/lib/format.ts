const nf0 = new Intl.NumberFormat("fr-TN", { maximumFractionDigits: 0 });
const nf3 = new Intl.NumberFormat("fr-TN", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});
const nf2 = new Intl.NumberFormat("fr-TN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format complet : 1 234,500 TND (tableaux, formulaires, détails) */
export function formatTND(amount: number, decimals: 0 | 2 | 3 = 3): string {
  const fmt = decimals === 0 ? nf0 : decimals === 2 ? nf2 : nf3;
  return `${fmt.format(amount)} TND`;
}

/** Format court pour les KPI : 184K TND, 1,2M TND */
export function formatTndShort(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000) {
    const v = abs / 1_000_000;
    const s = Number.isInteger(v) ? String(v) : v.toFixed(1).replace(".", ",");
    return `${sign}${s}M TND`;
  }
  if (abs >= 1_000) {
    const v = abs / 1_000;
    const s = v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10).replace(".", ",");
    return `${sign}${s}K TND`;
  }
  return formatTND(amount);
}

const MONTHS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

function parseDate(value: string | Date): { d: number; m: number; y: number } {
  if (value instanceof Date) {
    return { d: value.getDate(), m: value.getMonth() + 1, y: value.getFullYear() };
  }
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return { d: d ?? 1, m: m ?? 1, y: y ?? 1970 };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Format tableau / filtres / champs date : 16/06/2025 */
export function formatDate(value: string | Date): string {
  const { d, m, y } = parseDate(value);
  return `${pad(d)}/${pad(m)}/${y}`;
}

/** Format titres / détails / descriptions : 16 juin 2025 */
export function formatDateLong(value: string | Date): string {
  const { d, m, y } = parseDate(value);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Date du jour au format long : vendredi 20 juin 2025 → "vendredi 20 juin 2025" via toLocaleDateString */
export function formatTodayLong(): string {
  return new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
