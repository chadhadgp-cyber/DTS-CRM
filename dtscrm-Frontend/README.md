# DTS CRM — Frontend

Application CRM de gestion de voyages (agence de tourisme tunisienne), migrée depuis le prototype statique `dtscrm-complet.html` vers une SPA React moderne. Interface en français, prête pour connexion à l'API backend Laravel (`../dtscrm-Backend`).

## Stack technique

| Couche | Technologie | Version |
|---|---|---|
| Build / Dev server | Vite | 8.4 |
| Framework | React | 19.3 |
| Langage | TypeScript (strict) | ~7.1 |
| Styling | Tailwind CSS v4 (via `@tailwindcss/vite`, tokens `@theme`) | 4.3 |
| Routage | React Router | 7.18 |
| Graphiques | Recharts | 3.11 |
| Drag & drop | dnd-kit (core, sortable, utilities) | 6.x / 10.x |
| Icônes | Font Awesome Free 6/7 (`fa-*`) | 7.3 |
| Lint | oxlint | 1.98 |

## Démarrage

```bash
npm install
npm run dev      # http://localhost:3000 (port configuré dans vite.config.ts)
```

Autres scripts :

```bash
npm run build    # tsc -b && vite build → dist/
npm run preview  # sert le build de production
npm run lint     # oxlint
```

## Architecture

```
src/
├── main.tsx                  # Point d'entrée (BrowserRouter + ToastProvider)
├── App.tsx                   # Routes + mapping route→page
├── index.css                 # Tokens design @theme + utilitaires globaux
├── lib/
│   ├── format.ts             # formatTND(), formatTndShort(), formatDate(), formatDateLong(), initials()
│   ├── utils.ts              # cn() (clsx-like), helpers
│   ├── nav.ts                # NAV_SECTIONS : 4 sections, 23 modules, titres topbar, actions
│   └── status.ts             # STATUS_TONES + statusTone() : mapping statut FR → BadgeTone
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx     # Sidebar + Topbar + <Outlet/>, sidebar overlay mobile
│   │   ├── Sidebar.tsx       # Nav 4 sections, badges, carte utilisateur, hamburger mobile
│   │   ├── Topbar.tsx        # Titre par route, recherche, actions par page, cloche
│   │   ├── Notifications.tsx # Dropdown notifications (mock, structure backend-ready)
│   │   └── topbarContext.tsx # Contexte scindé : setter stable + nœud d'actions
│   └── ui/                   # Design system (17 composants)
└── features/<module>/        # 23 modules fonctionnels
    ├── page.tsx              # Page principale (route)
    ├── types.ts              # Types TypeScript du domaine
    ├── data.ts               # Données mock extraites du prototype
    └── components/           # Sous-composants du module
```

### Modules (23 routes)

`/` Dashboard · `/clients` · `/pipeline` · `/reservations` · `/destinations` · `/devis` · `/packages` · `/fournisseurs` · `/visa` · `/groupes` · `/operationnel` · `/assurances` · `/remboursements` · `/calendrier` · `/campagnes` · `/fidelite` · `/integration-web` · `/support` · `/comptabilite` · `/rh` · `/utilisateurs` · `/analytique` · `/parametres`

Chaque page est autonome : `types.ts` + `data.ts` (mocks) + `page.tsx` + `components/`. Les fichiers restent < ~200 lignes.

## Design system

### Tokens (`src/index.css`, `@theme` Tailwind v4)

- **Marque** : navy `#0F2B4C`, navy-light, teal `#00B4D8`, gold `#F0A500`, sand `#F8F6F0`
- **Neutres** : ink `#1C2B3A`, muted `#6B7C93`, line/border `#E2E8F0`, text, text-muted (alias)
- **Statuts** : success/danger/warning + variantes dark
- **Data palette** : info, violet, rose (charts, avatars, badges canaux)
- **Typo** : Inter (UI), Playfair Display (titres `font-display`)
- **Shape** : radius card 12px / panel 16px, ombres card/elevated
- Layout : sidebar 240px, topbar 64px

### Composants UI (`components/ui/`)

`Button` (variants primary/secondary/ghost/danger/success, tailles sm/md, icône FA) · `Panel/Card` (titre, icône, action, flush, large) · `KpiCard` (8 tons, sparkline CSS, trend pill, footer, onClick) · `DataTable` (colonnes typées, sélection, footer, empty state) · `Modal` (portal, Escape, tailles sm→xl, footer) · `Tabs` · `Badge` (10 tons + dot) · `Input/Textarea/Select/Field/FormGrid` · `FilterPills` · `Avatar` · `ProgressBar` · `Stars` · `Toggle` · `EmptyState` · `Toast` (`useToast()` : success/error/info)

### Layout

- **Sidebar** : 4 sections (Principal, Opérations, Finance & RH, Administration), badges compteurs, carte utilisateur, mode mobile overlay + hamburger
- **Topbar** : titre résolu depuis `NAV_SECTIONS` via `findNavItem()`, recherche, cloche notifications
- **Actions par page** : `useTopbarActions(node)` — chaque page injecte ses boutons d'action (Nouveau client, Nouvelle transaction…) dans la topbar. Contexte scindé en setter stable + nœud d'actions pour éviter les boucles de rendu.

## Patterns et conventions

- **Données** : mocks fidèles au prototype dans `data.ts` ; isolés pour être remplacés par des appels API plus tard (props/loader).
- **Formatage** : `formatTND()` → `1 234,500 TND` (détails), `formatTndShort()` → `184K TND` (KPI), `formatDate()` → `16/06/2025` (tableaux), `formatDateLong()` → `16 juin 2025` (titres).
- **Badges de statut** : `STATUS_TONES` centralise le mapping statut français → tone.
- **Responsive** : breakpoints 1200/900px, grilles `grid-cols-1 sm:2 xl:4`, sidebar mobile.

## Fonctionnalités notables par module

- **Dashboard** : 8 KPI + sparklines, graphiques Recharts (CA 6 mois), pipeline résumé, activité, tâches cochables
- **Clients** : table filtrable/recherchable/paginée, fiche drawer, wizard d'import 4 étapes (CSV téléchargeable), export CSV réel
- **Pipeline** : kanban 5 étapes, drag & drop dnd-kit avec `DragOverlay` (carte suit le curseur)
- **Devis** : éditeur de lignes avec TVA 13 %/remise, aperçu document, conversion devis→facture
- **Intégration web** : 8 onglets canaux (site, Meta, Google, WhatsApp, mailing, newsletter, leads), snippets, toggles, modales de config
- **Comptabilité / RH / Utilisateurs** : onglets internes, matrices permissions, journal d'activité
- **Analytique** : bar chart CA 12 mois + donut destinations (Recharts), top agents, funnel

## Points techniques résolus

- Boucle de rendu infinie `useTopbarActions` → contexte scindé (setter stable / nœud d'actions)
- Kanban : `DragOverlay` dnd-kit pour l'aperçu de carte sous le curseur
- Tokens manquants `border-border`, `text-text` → alias ajoutés dans `@theme`
- Strict TS : pas d'`any`, variables inutilisées corrigées

## Backend

API Laravel 12 dans `../dtscrm-Backend` (`php artisan serve` → http://127.0.0.1:8000). Le frontend n'appelle pas encore l'API : les données sont mockées dans `features/*/data.ts`. Prévoir : couche `lib/api.ts` (fetch/axios), remplacement des `data.ts` par des hooks de chargement, et gestion d'auth (Sanctum).
