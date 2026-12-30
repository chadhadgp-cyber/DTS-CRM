export interface ImportFormat {
  key: string;
  icon: string; // emoji comme dans le prototype
  label: string;
  hint: string;
}

export const IMPORT_FORMATS: ImportFormat[] = [
  { key: "csv", icon: "📄", label: "CSV / Excel", hint: ".csv, .xlsx — Google Contacts, Odoo…" },
  { key: "vcf", icon: "👤", label: "vCard", hint: ".vcf" },
  { key: "json", icon: "🔧", label: "JSON / API", hint: "Export CRM" },
  { key: "google", icon: "📇", label: "Google Contacts", hint: "Export .csv Google" },
  { key: "odoo", icon: "🟣", label: "Odoo / Dolibarr", hint: "Export .csv/.xlsx" },
];

/** Formats réellement supportés par le backend (csv couvre aussi Google Contacts et Odoo) */
export const IMPLEMENTED_FORMATS = ["csv", "vcf", "json", "google", "odoo"];

export const TEMPLATE_CSV =
  "Prénom,Nom,Email,Téléphone,Ville,Destination,Statut,Notes\n" +
  "Mohamed,Aloui,m.aloui@gmail.com,+216 25 111 000,Tunis,Istanbul,Prospect,\n";
