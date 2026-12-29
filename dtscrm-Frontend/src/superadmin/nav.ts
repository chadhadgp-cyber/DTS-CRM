export interface SuperAdminNavItem {
  to: string;
  label: string;
  title: string;
  icon: string;
  end?: boolean;
}

export interface SuperAdminNavSection {
  label: string;
  items: SuperAdminNavItem[];
}

export const SUPERADMIN_NAV: SuperAdminNavSection[] = [
  {
    label: "Super Admin",
    items: [
      { to: "/superadmin", label: "Tableau de bord", title: "Tableau de bord — Super Admin", icon: "fa-th-large", end: true },
      { to: "/superadmin/utilisateurs", label: "Utilisateurs", title: "Gestion des utilisateurs", icon: "fa-user-shield" },
      { to: "/superadmin/agences", label: "Agences", title: "Gestion des agences", icon: "fa-building" },
    ],
  },
  {
    label: "Général",
    items: [
      { to: "/superadmin/analytique", label: "Analytique", title: "Analytique", icon: "fa-chart-bar" },
      { to: "/superadmin/parametres", label: "Paramètres", title: "Paramètres", icon: "fa-cog" },
    ],
  },
];

const FLAT = SUPERADMIN_NAV.flatMap((s) => s.items);

export function findSuperAdminItem(pathname: string): SuperAdminNavItem | undefined {
  return FLAT.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)));
}
