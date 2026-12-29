import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { ToastProvider } from "./components/ui/Toast";
import { AuthProvider } from "./lib/auth";
import { NAV_SECTIONS } from "./lib/nav";
import DashboardPage from "./features/dashboard/page";
import ClientsPage from "./features/clients/page";
import PipelinePage from "./features/pipeline/page";
import ReservationsPage from "./features/reservations/page";
import DestinationsPage from "./features/destinations/page";
import DevisPage from "./features/devis/page";
import PackagesPage from "./features/packages/page";
import FournisseursPage from "./features/fournisseurs/page";
import VisaPage from "./features/visa/page";
import GroupesPage from "./features/groupes/page";
import OperationnelPage from "./features/operationnel/page";
import AssurancesPage from "./features/assurances/page";
import RemboursementsPage from "./features/remboursements/page";
import CalendrierPage from "./features/calendrier/page";
import CampagnesPage from "./features/campagnes/page";
import FidelitePage from "./features/fidelite/page";
import IntegrationWebPage from "./features/integration-web/page";
import SupportPage from "./features/support/page";
import ComptabilitePage from "./features/comptabilite/page";
import RhPage from "./features/rh/page";
import UtilisateursPage from "./features/utilisateurs/page";
import AgencePage from "./features/agence/page";
import AnalytiquePage from "./features/analytique/page";
import ParametresPage from "./features/parametres/page";
import PlaceholderPage from "./features/placeholder/page";
import LoginPage from "./features/auth/login";
import { SuperAdminLayout } from "./superadmin/layout";
import SuperAdminDashboardPage from "./superadmin/dashboard/page";
import SuperAdminUtilisateursPage from "./superadmin/utilisateurs/page";
import SuperAdminAgencesPage from "./superadmin/agences/page";

const MIGRATED_ROUTES = new Set(["/", "/clients", "/pipeline", "/reservations", "/destinations", "/devis", "/packages", "/fournisseurs", "/visa", "/groupes", "/operationnel", "/assurances", "/remboursements", "/calendrier", "/campagnes", "/fidelite", "/integration-web", "/support", "/comptabilite", "/rh", "/utilisateurs", "/agence", "/analytique", "/parametres"]);
const PLACEHOLDER_ROUTES = NAV_SECTIONS.flatMap((s) =>
  s.items.map((i) => i.to).filter((to) => !MIGRATED_ROUTES.has(to)),
);

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Authentification */}
            <Route path="/login" element={<LoginPage />} />

            {/* Espace Super Admin (protégé) */}
            <Route path="/superadmin" element={<SuperAdminLayout />}>
              <Route index element={<SuperAdminDashboardPage />} />
              <Route path="utilisateurs" element={<SuperAdminUtilisateursPage />} />
              <Route path="agences" element={<SuperAdminAgencesPage />} />
              <Route path="analytique" element={<AnalytiquePage />} />
              <Route path="parametres" element={<ParametresPage />} />
            </Route>

            {/* Application existante — routes publiques pour le moment */}
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/pipeline" element={<PipelinePage />} />
              <Route path="/reservations" element={<ReservationsPage />} />
              <Route path="/destinations" element={<DestinationsPage />} />
              <Route path="/devis" element={<DevisPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/fournisseurs" element={<FournisseursPage />} />
              <Route path="/visa" element={<VisaPage />} />
              <Route path="/groupes" element={<GroupesPage />} />
              <Route path="/operationnel" element={<OperationnelPage />} />
              <Route path="/assurances" element={<AssurancesPage />} />
              <Route path="/remboursements" element={<RemboursementsPage />} />
              <Route path="/calendrier" element={<CalendrierPage />} />
              <Route path="/campagnes" element={<CampagnesPage />} />
              <Route path="/fidelite" element={<FidelitePage />} />
              <Route path="/integration-web" element={<IntegrationWebPage />} />
              <Route path="/support" element={<SupportPage />} />
              <Route path="/comptabilite" element={<ComptabilitePage />} />
              <Route path="/rh" element={<RhPage />} />
              <Route path="/utilisateurs" element={<UtilisateursPage />} />
              <Route path="/agence" element={<AgencePage />} />
              <Route path="/analytique" element={<AnalytiquePage />} />
              <Route path="/parametres" element={<ParametresPage />} />
              {PLACEHOLDER_ROUTES.map((path) => (
                <Route key={path} path={path} element={<PlaceholderPage />} />
              ))}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
