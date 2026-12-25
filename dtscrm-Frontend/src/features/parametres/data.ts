export const TEAM = [
  { init: "SM", nom: "Hatem Ben Brahim", email: "sami@dtscrm.tn", role: "Admin", grad: "linear-gradient(135deg,#00B4D8,#F0A500)" },
  { init: "RK", nom: "Rym Khalsi", email: "rym@dtscrm.tn", role: "Agent", grad: "linear-gradient(135deg,#7C3AED,#EC4899)" },
  { init: "NB", nom: "Nizar Ben Ali", email: "nizar@dtscrm.tn", role: "Agent", grad: "linear-gradient(135deg,#059669,#06D6A0)" },
];

export const NOTIFS = [
  { title: "Nouvelle réservation", sub: "Recevoir un email à chaque nouvelle réservation", defaultChecked: true },
  { title: "Devis en attente +48h", sub: "Alerte si un devis n'a pas de réponse", defaultChecked: true },
  { title: "Tickets urgents", sub: "Notification immédiate par SMS", defaultChecked: true },
  { title: "Rapport hebdomadaire", sub: "Résumé envoyé chaque lundi", defaultChecked: false },
];

export const SECTIONS = [
  { icon: "fa-building", label: "Agence" },
  { icon: "fa-users-cog", label: "Équipe" },
  { icon: "fa-bell", label: "Notifications" },
  { icon: "fa-credit-card", label: "Facturation" },
  { icon: "fa-plug", label: "Intégrations" },
  { icon: "fa-shield-alt", label: "Sécurité" },
  { icon: "fa-palette", label: "Personnalisation" },
];
