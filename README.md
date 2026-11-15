# Ma cave

Application personnelle de gestion d'une cave à vin : domaines, vins (couleur, appellation, vignoble, caractéristiques, étiquette) et bouteilles par millésime.

## Stack

- [SvelteKit 3](https://svelte.dev/docs/kit) + Svelte 5, TypeScript
- Tailwind CSS 4 + daisyUI, Font Awesome
- PostgreSQL via [Prisma 7](https://www.prisma.io/) (client généré dans `src/generated`)
- [Vercel Blob](https://vercel.com/docs/vercel-blob) pour les étiquettes, `sharp` pour les redimensionner
- Authentification maison : `argon2` + sessions en base
- Déploiement sur Vercel (`@sveltejs/adapter-vercel`)
- Tests avec Vitest

## Prérequis

- Node.js 24 ou plus (22.17 minimum pour SvelteKit 3 ; l'adapter Vercel n'accepte pas Node 26)
- Une base PostgreSQL

## Configuration

Créer un fichier `.env` à la racine (ignoré par git) :

```bash
# URL de connexion PostgreSQL (avec pooling)
POSTGRES_PRISMA_URL="postgresql://user:password@localhost:5432/ma_cave"

# Token Vercel Blob, nécessaire pour envoyer les étiquettes
BLOB_READ_WRITE_TOKEN="..."

# Clé de l'API Mistral (console.mistral.ai), nécessaire pour le chat du sommelier (/ma-cave/sommelier)
MISTRAL_API_KEY="..."
```

## Démarrage

```bash
npm install
npx prisma generate     # génère le client dans src/generated
npx prisma db push      # crée / met à jour les tables (aucune migration versionnée)
npm run dev
```

L'inscription n'existe pas : le compte utilisateur doit être créé directement en base, avec un mot de passe haché en argon2 (`argon2.hash('mot-de-passe')`).

## Rôles

Chaque utilisateur a un rôle (`Role` dans `prisma/schema.prisma`) : `USER` par défaut, ou `ADMIN`. Pour promouvoir un compte : `UPDATE "User" SET role = 'ADMIN' WHERE email = '...';`. Pour restreindre une route : `checkRole(locals, 'ADMIN')` dans son `+page.server.ts` (403 si le rôle ne correspond pas). Un futur rôle `PREMIUM` s'ajoute à l'enum, puis s'autorise explicitement, par ex. `checkRole(locals, 'PREMIUM', 'ADMIN')`.

## Scripts

| Commande           | Rôle                                              |
| ------------------ | ------------------------------------------------- |
| `npm run dev`      | serveur de développement                          |
| `npm run build`    | build de production                               |
| `npm run preview`  | prévisualiser le build                            |
| `npm test`         | tests Vitest (mode watch)                         |
| `npm run check`    | vérification des types (`svelte-check`)           |
| `npm run lint`     | Prettier + ESLint                                 |
| `npm run format`   | formater le code avec Prettier                    |

## Structure

```
prisma/schema.prisma        modèle de données
src/hooks.server.ts         session utilisateur + en-têtes de sécurité
src/lib/guard.ts            checkConnection / checkRole : protègent les routes
src/lib/server/auth.ts      sessions (cookie + hash SHA-256 en base)
src/lib/server/rate-limit.ts  limitation des tentatives de connexion
src/lib/service/            validation des formulaires, upload d'étiquettes
src/routes/ma-cave/         cave, fiches vin et domaine, bouteilles
```

Les imports internes utilisent l'alias `#lib/...` (et non plus `$lib`, supprimé dans SvelteKit 3).
La configuration SvelteKit (adapter, CSP) est dans `vite.config.ts`.

## Sécurité

- **Mots de passe** hachés avec argon2 ; réponse identique que l'email existe ou non.
- **Sessions** : token aléatoire de 32 octets dans un cookie `httpOnly`, `secure`, `sameSite=lax` ; seul son hash SHA-256 est stocké en base. Durée de 7 jours.
- **Connexion** limitée à 5 échecs par email et 20 par IP sur 15 minutes (table `LoginAttempt`), puis réponse 429.
- **Accès aux données** : chaque `load` et chaque action appelle `checkConnection` et filtre par `userId`.
- **Déconnexion** par POST uniquement (`/logout`).
- **Formulaires** validés côté serveur (`src/lib/service/validation.ts`) : couleur, longueurs, millésime, quantité, volume.
- **Étiquettes** : 4 Mo maximum, format vérifié par `sharp`, nom de fichier nettoyé, converties en WebP.
- **En-têtes** : CSP stricte (images autorisées depuis Vercel Blob), `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.

Pour auditer les dépendances de production : `npm audit --omit=dev`. Les vulnérabilités restantes concernent `@vercel/blob` et ses dépendances et dépendent d'une mise à jour côté Vercel. Ne pas lancer `npm audit fix --force` : il propose des rétrogradations.

## Déploiement

Le projet est déployé sur Vercel. Définir `POSTGRES_PRISMA_URL` et `BLOB_READ_WRITE_TOKEN` dans les variables d'environnement du projet.
