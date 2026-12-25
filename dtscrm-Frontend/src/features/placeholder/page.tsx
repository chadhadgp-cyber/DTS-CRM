import { useLocation } from "react-router-dom";
import { findNavItem } from "../../lib/nav";
import { Panel } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";

/** Page temporaire pour les modules pas encore migrés */
export default function PlaceholderPage() {
  const { pathname } = useLocation();
  const item = findNavItem(pathname);

  return (
    <Panel large className="rounded-panel">
      <EmptyState
        icon={item?.icon ?? "fa-hammer"}
        title={item?.title ?? "Module"}
        description="Ce module est en cours de migration depuis le prototype. Il sera disponible dans une prochaine étape."
      />
    </Panel>
  );
}
