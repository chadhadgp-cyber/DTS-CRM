import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * Deux contextes séparés volontairement :
 * - SetTopbarActionsContext : valeur STABLE (ne change jamais) → les pages peuvent
 *   l'appeler sans se ré-abonner aux changements d'actions (évite une boucle
 *   de rendu : page → setActions → contexte → re-render page → setActions…).
 * - TopbarActionsContext : contient le nœud React à afficher, lu uniquement par la Topbar.
 */
const SetTopbarActionsContext = createContext<(node: ReactNode) => void>(() => {});
const TopbarActionsContext = createContext<ReactNode>(null);

export function TopbarActionsProvider({ children }: { children: ReactNode }) {
  const [actions, setActions] = useState<ReactNode>(null);
  return (
    <SetTopbarActionsContext.Provider value={setActions}>
      <TopbarActionsContext.Provider value={actions}>
        {children}
      </TopbarActionsContext.Provider>
    </SetTopbarActionsContext.Provider>
  );
}

/**
 * Injecte des actions dans la topbar pour la page courante.
 * Le nœud est repoussé à chaque render de la page (libellés dynamiques OK) ;
 * la page ne se ré-abonne jamais aux actions → pas de boucle.
 */
export function useTopbarActions(actions: ReactNode) {
  const setActions = useContext(SetTopbarActionsContext);
  const ref = useRef(actions);
  ref.current = actions;

  // Nettoie à la sortie de la page
  useEffect(() => () => setActions(null), [setActions]);

  // Pousse la valeur courante après chaque commit de la page
  useEffect(() => {
    setActions(ref.current);
  });
}

export function useTopbarActionsValue(): ReactNode {
  return useContext(TopbarActionsContext);
}
