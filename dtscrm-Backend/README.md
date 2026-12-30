# DTS CRM — Backend API

API REST du CRM DTS (agence de voyages). Backend **Laravel 12** + **PostgreSQL** + authentification par tokens **Laravel Sanctum**.

Le frontend React/Vite/TypeScript est dans `../dtscrm-Frontend`.

---

## Stack

| Composant | Technologie |
|---|---|
| Framework | Laravel 12 (PHP 8.2+) |
| Base de données | PostgreSQL 17 |
| Auth | Laravel Sanctum (tokens Bearer) |
| RBAC | Enum `UserRole` + middleware `role:` + scoping par agence |
| Doc API | Scramble → OpenAPI 3.1 + UI interactive |
| Stockage fichiers | `storage/app/public` (logos agences) |

---

## Installation

### Prérequis

- PHP 8.2+ avec extensions : `pdo_pgsql`, `pgsql`, `zip`, `mbstring`, `openssl`
- Composer
- PostgreSQL en local (ex. `C:\Program Files\PostgreSQL\17`)
- Une base créée, ex. `dtscrm` avec un user dédié

### Étapes

```bash
# 1. Dépendances
composer install

# 2. Configuration
cp .env.example .env
php artisan key:generate

# 3. .env — base PostgreSQL
#    DB_CONNECTION=pgsql
#    DB_HOST=127.0.0.1
#    DB_PORT=5432
#    DB_DATABASE=dtscrm
#    DB_USERNAME=dtscrm
#    DB_PASSWORD=dtscrm

# 4. Migrations + seed (crée le superadmin)
php artisan migrate:fresh --seed

# 5. Lien storage (logos des agences)
php artisan storage:link

# 6. Lancer le serveur
php artisan serve        # → http://127.0.0.1:8000
```

Le frontend attend l'API sur `http://127.0.0.1:8000/api` (configurable via `VITE_API_URL` côté frontend).

### Compte seedé

| Email | Mot de passe | Rôle |
|---|---|---|
| `admin@dtscrm.local` | `password` | `superadmin` |

> ⚠️ À changer en production. Le seed ne crée **pas** d'agence : le premier superadmin doit être rattaché à une agence (via `php artisan tinker` ou un endpoint admin) si besoin.

---

## Architecture : deux espaces

| Espace | Public | Qui |
|---|---|---|
| **Superadmin** | `/api/*` (routes sensibles) | `superadmin` — toute la plateforme, toutes agences |
| **Agence** | `/api/*` (routes métier) | `admin`, `manager`, `agent`, `readonly` — données scopées à **leur agence** |

Tout utilisateur authentifié a **obligatoirement** une `agence_id` (sauf cas particulier superadmin).

---

## Rôles & permissions

### Hiérarchie des rôles

```
superadmin  →  peut tout faire, toutes agences, attribuer n'importe quel rôle
admin       →  gère les users de SON agence (sauf superadmin), modifie SON agence
manager     →  lecture users/agences/logs de son agence
agent       →  lecture users/agences/logs de son agence
readonly    →  idem agent (consultation)
```

### Matrice d'accès API

| Endpoint | superadmin | admin | manager | agent | readonly |
|---|:-:|:-:|:-:|:-:|:-:|
| `GET /users`, `GET /users/{id}` | toutes agences | son agence | son agence | son agence | son agence |
| `POST /users` | ✅ toutes agences, tout rôle | ✅ son agence, rôles ≤ admin | ❌ | ❌ | ❌ |
| `PUT/PATCH/DELETE /users/{id}` | ✅ | ✅ son agence (pas superadmin) | ❌ | ❌ | ❌ |
| `GET /activity-logs` | tous les logs | logs de son agence | logs de son agence | logs de son agence | logs de son agence |
| `GET /agences`, `GET /agences/{id}` | toutes | son agence | son agence | son agence | son agence |
| `POST /agences` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `DELETE /agences/{id}` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `PUT/PATCH /agences/{id}` | ✅ | ✅ son agence | ❌ | ❌ | ❌ |
| `POST /agences/{id}/logo` | ✅ | ✅ son agence | ❌ | ❌ | ❌ |

### Règles de gestion des utilisateurs

- **Création** : `agence_id` forcé à l'agence de l'acteur pour tout non-superadmin
- **Attribution de rôle** : superadmin → tous · admin → admin/manager/agent/readonly · autres → aucun
- **Cible protégée** : impossible de modifier/supprimer un superadmin sans être superadmin ; impossible de se supprimer soi-même
- **Déplacement** : un non-superadmin ne peut pas sortir un user de son agence (`agence_id` ignoré en update)

---

## Endpoints

Base URL : `http://127.0.0.1:8000/api` — toutes les réponses en JSON. Les routes protégées exigent `Authorization: Bearer <token>`.

### Auth (publique)

| Méthode | Route | Description |
|---|---|---|
| POST | `/auth/register` | Inscription (crée un user `agent` — ⚠ endpoint ouvert, à restreindre en prod) |
| POST | `/auth/login` | `{email, password}` → `{user, token}` |
| POST | `/auth/logout` | Révoque le token courant (auth requis) |
| GET | `/auth/me` | Profil de l'utilisateur connecté (auth requis) |

### Utilisateurs

| Méthode | Route | Description |
|---|---|---|
| GET | `/users` | Liste paginée. Params : `per_page`, `search`, `role`, `agence_id` (superadmin) |
| POST | `/users` | `{name, email, password, password_confirmation, role, agence_id}` |
| GET | `/users/{id}` | Détail |
| PUT/PATCH | `/users/{id}` | Mise à jour (champs optionnels, `password` optionnel) |
| DELETE | `/users/{id}` | Suppression (révoque les tokens) |

### Agences

| Méthode | Route | Description |
|---|---|---|
| GET | `/agences` | Liste paginée avec `users_count`. Params : `search`, `is_active` |
| POST | `/agences` | Création (superadmin) |
| GET | `/agences/{id}` | Détail complet (raison sociale, TVA, devise, préfixes, adresse…) |
| PUT/PATCH | `/agences/{id}` | Mise à jour (superadmin ou admin de cette agence) |
| POST | `/agences/{id}/logo` | Upload image (multipart `logo`, max 2 Mo) → `/storage/agences/...` |
| DELETE | `/agences/{id}` | Suppression (refusée si des users rattachés) |

### Journal d'activité

| Méthode | Route | Description |
|---|---|---|
| GET | `/activity-logs` | Logs paginés (`per_page`). Scopés à l'agence pour les non-superadmin |

Actions enregistrées : `user.created`, `user.updated`, `user.deleted`, `agence.created`, `agence.updated`, `agence.deleted`, `agence.logo`. Chaque log contient `causer` (auteur), `action`, `description`, `created_at`.

---

## Documentation API (OpenAPI)

Générée automatiquement par **Scramble** depuis les routes et validations :

- UI interactive : **http://127.0.0.1:8000/docs/api**
- Spec JSON : **http://127.0.0.1:8000/docs/api.json**

Configuration : `config/scramble.php` (titre, description) + `AppServiceProvider::boot()` (schéma Bearer JWT global).

---

## Structure du projet

```
app/
├── Enums/UserRole.php               # superadmin, admin, manager, agent, readonly
├── Http/
│   ├── Controllers/Api/             # Auth, User, Agence, ActivityLog controllers
│   └── Middleware/EnsureUserHasRole.php   # alias "role:" dans bootstrap/app.php
├── Models/
│   ├── User.php                     # rôle (cast enum), agence(), toPublicArray()
│   ├── Agence.php                   # users(), toPublicArray() (logo → URL absolue)
│   └── ActivityLog.php              # record($causer, $action, $description)
database/
├── migrations/                      # role, agences, users.agence_id, activity_logs, sanctum
├── factories/                      # UserFactory, AgenceFactory
└── seeders/DatabaseSeeder.php       # compte superadmin
config/
├── cors.php                         # autorise localhost:3000 et :5173
└── scramble.php                     # doc OpenAPI
routes/api.php                       # toutes les routes API
tests/                               # PHPUnit (Feature + Unit)
```

---

## Commandes utiles

```bash
php artisan migrate:fresh --seed   # reset DB + seed
php artisan serve                  # serveur dev :8000
php artisan test                   # tests
php artisan tinker                 # console Eloquent
php artisan storage:link           # accès /storage/* (logos)
php artisan config:clear           # après modif .env / config en dev
```

---

## Sécurité — points à traiter avant la prod

- [ ] Changer le mot de passe du superadmin seedé
- [ ] Restreindre ou supprimer `POST /auth/register` (actuellement ouvert à tous)
- [ ] `APP_DEBUG=false` + `APP_ENV=production`
- [ ] HTTPS + configuration CORS restreinte aux domaines frontend réels
- [ ] Rate limiting sur `/auth/login` (`throttle` middleware)
- [ ] Éventuellement désactiver `/docs/api` en prod (middleware `auth` ou config Scramble)
