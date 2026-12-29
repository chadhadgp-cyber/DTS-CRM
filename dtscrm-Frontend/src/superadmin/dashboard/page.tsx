import { Link } from "react-router-dom";
import { Panel } from "../../components/ui/Card";
import { WelcomeBanner } from "../../features/dashboard/components/WelcomeBanner";
import { KpiCard } from "../../components/ui/KpiCard";
import { Badge } from "../../components/ui/Badge";

const KPIS = [
  { label: "Utilisateurs actifs", value: "128", icon: "fa-users", tone: "blue" as const, trend: { text: "+12%", direction: "up" as const }, spark: [30, 45, 40, 60, 55, 75, 90] },
  { label: "Agences", value: "14", icon: "fa-building", tone: "teal" as const, trend: { text: "+2", direction: "up" as const }, spark: [8, 9, 9, 11, 12, 13, 14] },
  { label: "Réservations du mois", value: "3 420", icon: "fa-plane-departure", tone: "gold" as const, trend: { text: "+8%", direction: "up" as const }, spark: [40, 55, 50, 70, 65, 85, 95] },
  { label: "Chiffre d'affaires", value: "1,24M TND", icon: "fa-chart-line", tone: "green" as const, trend: { text: "+15%", direction: "up" as const }, spark: [50, 60, 55, 75, 80, 90, 100] },
];

const ACTIVITY = [
  { who: "Super Admin", action: "a modifié les permissions du rôle Manager", time: "Il y a 5 min", icon: "fa-user-shield", color: "#0F2B4C" },
  { who: "Admin", action: "a créé l'agence Sfax Centre", time: "Il y a 1 h", icon: "fa-building", color: "#00B4D8" },
  { who: "Système", action: "sauvegarde quotidienne terminée", time: "Il y a 3 h", icon: "fa-database", color: "#059669" },
  { who: "Manager", action: "a validé 12 réservations", time: "Il y a 5 h", icon: "fa-check-circle", color: "#F0A500" },
];

const ROLES = [
  { name: "Super Administrateur", count: 2, desc: "Accès total à la plateforme", icon: "fa-crown", color: "#F0A500" },
  { name: "Administrateur", count: 8, desc: "Gestion des utilisateurs et agences", icon: "fa-user-shield", color: "#0F2B4C" },
  { name: "Manager", count: 24, desc: "Supervision des équipes", icon: "fa-user-tie", color: "#00B4D8" },
  { name: "Agent", count: 71, desc: "Opérations quotidiennes", icon: "fa-headset", color: "#7C3AED" },
  { name: "Lecture seule", count: 23, desc: "Consultation uniquement", icon: "fa-eye", color: "#6B7C93" },
];

export default function SuperAdminDashboardPage() {
  return (
    <>
      <WelcomeBanner
        subtitle="Bienvenue dans votre espace d'administration — gérez les utilisateurs et les agences."
        meta={
          <>
            <i className="fas fa-calendar-alt" /> {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            <span className="mx-1">·</span>
            <i className="fas fa-circle text-success text-[8px]" /> Tous les systèmes sont opérationnels
          </>
        }
        actions={
          <>
            <Link
              to="/superadmin/utilisateurs"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] text-[13px] font-semibold bg-white text-navy hover:bg-sand transition-colors"
            >
              <i className="fas fa-user-shield" /> Gérer les utilisateurs
            </Link>
            <Link
              to="/superadmin/agences"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] text-[13px] font-semibold bg-white/15 text-white border-[1.5px] border-white/30 hover:bg-white/25 transition-colors"
            >
              <i className="fas fa-building" /> Gérer les agences
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {KPIS.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-5">
        <Panel
          title={<span className="flex items-center gap-2"><i className="fas fa-layer-group text-teal" /> Répartition des rôles</span>}
          className="xl:col-span-2"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            {ROLES.map((r) => (
              <div key={r.name} className="border border-line rounded-xl p-4 flex flex-col items-center text-center gap-2">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-base"
                  style={{ background: `${r.color}18`, color: r.color }}
                >
                  <i className={`fas ${r.icon}`} />
                </div>
                <div className="font-bold text-sm text-navy">{r.name}</div>
                <div className="text-[11.5px] text-muted leading-tight">{r.desc}</div>
                <Badge tone={r.name === "Super Administrateur" ? "gold" : "info"}>{r.count} membres</Badge>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><i className="fas fa-history text-teal" /> Activité récente</span>} flush>
          <div className="px-5 py-2">
            {ACTIVITY.map((a, i) => (
              <div key={i} className="flex gap-2.5 py-3 border-b border-line last:border-0">
                <div
                  className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[11px] shrink-0"
                  style={{ background: `${a.color}18`, color: a.color }}
                >
                  <i className={`fas ${a.icon}`} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] text-navy"><b>{a.who}</b> {a.action}</div>
                  <div className="text-[10.5px] text-muted mt-0.5">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title={<span className="flex items-center gap-2"><i className="fas fa-shield-alt text-teal" /> Accès & Navigation</span>}>
        <p className="text-[13px] text-muted">
          Depuis cet espace, vous pouvez gérer les <b className="text-navy">utilisateurs</b> et les{" "}
          <b className="text-navy">agences</b> de la plateforme. Les rubriques Analytique et Paramètres
          restent accessibles à tous les rôles.
        </p>
      </Panel>
    </>
  );
}
