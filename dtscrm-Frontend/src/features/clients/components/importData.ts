export interface ImportFormat {
  key: string;
  icon: string; // emoji comme dans le prototype
  label: string;
  hint: string;
}

export const IMPORT_FORMATS: ImportFormat[] = [
  { key: "csv", icon: "📄", label: "CSV / Excel", hint: ".csv, .xlsx, .xls" },
  { key: "vcf", icon: "👤", label: "vCard", hint: ".vcf" },
  { key: "json", icon: "🔧", label: "JSON / API", hint: "Export CRM" },
  { key: "google", icon: "📇", label: "Google Contacts", hint: "Export Google" },
  { key: "odoo", icon: "🟣", label: "Odoo / Dolibarr", hint: "Export autre CRM" },
];

export const FILE_COLUMNS = ["Prénom", "Nom", "Email", "Téléphone", "Ville", "Destination", "Statut", "Notes"];
export const CRM_FIELDS = ["prenom", "nom", "email", "telephone", "ville", "destination", "statut", "notes"];
export const CRM_LABELS = ["Prénom", "Nom", "Email", "Téléphone", "Ville", "Destination", "Statut", "Notes"];

export interface PreviewRow {
  prenom: string;
  nom: string;
  email: string;
  tel: string;
  ville: string;
  dest: string;
  statut: string;
  status: "ok" | "warn" | "err";
  message?: string;
}

export const PREVIEW_ROWS: PreviewRow[] = [
  { prenom: "Mohamed", nom: "Aloui", email: "m.aloui@gmail.com", tel: "+216 25 111 000", ville: "Tunis", dest: "Istanbul", statut: "Prospect", status: "ok" },
  { prenom: "Fatma", nom: "Rjab", email: "fatma.r@yahoo.fr", tel: "+216 98 222 111", ville: "Sfax", dest: "Paris", statut: "Client", status: "ok" },
  { prenom: "Sami", nom: "Karray", email: "s.karray@corp.tn", tel: "", ville: "Sousse", dest: "Dubai", statut: "VIP", status: "ok" },
  { prenom: "Ines", nom: "Ben Salem", email: "ines.b@gmail.com", tel: "+216 22 333 444", ville: "Tunis", dest: "Barcelone", statut: "Client", status: "warn", message: "Doublon détecté" },
  { prenom: "Ali", nom: "Hammami", email: "", tel: "+216 55 444 555", ville: "Nabeul", dest: "Rome", statut: "", status: "err", message: "Email manquant" },
];

export const IMPORT_STEPS = [
  { pct: 20, label: "Lecture du fichier…" },
  { pct: 45, label: "Vérification des doublons…" },
  { pct: 70, label: "Validation des données…" },
  { pct: 90, label: "Import en cours… (186/201)" },
  { pct: 100, label: "Finalisation…" },
];

export interface ResultLog {
  type: "ok" | "warn" | "err";
  message: string;
}

export const RESULT_LOGS: ResultLog[] = [
  { type: "ok", message: "Mohamed Aloui importé avec succès" },
  { type: "ok", message: "Fatma Rjab importée avec succès" },
  { type: "ok", message: "Sami Karray importé (téléphone manquant)" },
  { type: "warn", message: "Ines Ben Salem — doublon ignoré (même email)" },
  { type: "err", message: "Ali Hammami — email manquant, ligne ignorée" },
];

export const TEMPLATE_CSV =
  "Prénom,Nom,Email,Téléphone,Ville,Destination,Statut,Notes\n" +
  "Mohamed,Aloui,m.aloui@gmail.com,+216 25 111 000,Tunis,Istanbul,Prospect,\n";
