# LifeApp

Personal life dashboard — mobile-first PWA. Phase 1 = Habits Tracker.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Supabase (Postgres + Auth + RLS)
- lucide-react, date-fns
- pnpm
- Deployed on Vercel

## Setup local

### 1. Pré-requis
- **Node.js** ≥ 20 (testé sur 24).
- **pnpm** ≥ 10. Si tu ne l'as pas : `npm install -g pnpm`.

### 2. Variables d'environnement

Copier `.env.example` vers `.env.local` et remplir :

```bash
cp .env.example .env.local
```

Puis dans `.env.local`, mettre :
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase Dashboard → Settings → API → Project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase Dashboard → Settings → API → `anon public` (ou nouvelle clé `sb_publishable_*`).

### 3. Base de données

Dans le Supabase Dashboard → **SQL Editor** → **New query**, coller le contenu de [`supabase/schema.sql`](supabase/schema.sql) puis **Run**.

Le script crée :
- Les tables `habits` et `habit_logs`.
- Les politiques Row Level Security (chaque user ne voit que ses propres données).
- Les index pour les requêtes fréquentes.

### 4. Auth

L'auth utilise les **Magic Links** Supabase. Avant de te connecter pour la première fois :
- Supabase Dashboard → **Authentication** → **URL Configuration**
- Ajouter dans **Redirect URLs** :
  - `http://localhost:3000/auth/callback`
  - `https://<ton-domaine-vercel>/auth/callback` (après déploiement)

### 5. Lancer en dev

```bash
pnpm install
pnpm dev
```

Ouvrir http://localhost:3000 — tu seras redirigé vers `/login`. Saisis ton email, reçois le lien dans ta boîte mail, clique — tu arrives sur `/habits`.

## Déploiement Vercel

1. Pousser le code sur GitHub (cf. section *Versionner avec git* plus bas).
2. Aller sur https://vercel.com/new, importer le repo.
3. Dans **Environment Variables**, ajouter `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` (mêmes valeurs que `.env.local`).
4. **Deploy**.
5. Une fois déployé, ajouter l'URL Vercel (ex. `https://lifeapp.vercel.app/auth/callback`) dans **Supabase → Authentication → URL Configuration → Redirect URLs**.

## Versionner avec git (optionnel mais recommandé)

```bash
git init
git add .
git commit -m "init lifeapp phase 1"
# créer un repo vide sur github.com puis :
git remote add origin git@github.com:<user>/<repo>.git
git branch -M main
git push -u origin main
```

## Ajouter des composants shadcn/ui

```bash
pnpm dlx shadcn@latest add button
pnpm dlx shadcn@latest add dialog
# etc.
```

Les composants atterrissent dans `components/ui/`.

## Structure

```
app/
  layout.tsx              # ThemeProvider + BottomNav (caché sur /login)
  page.tsx                # redirect → /habits
  login/                  # magic-link form + server action
  auth/
    callback/route.ts     # exchange code → session
    signout/route.ts      # POST → sign out
  habits/
    page.tsx              # liste du jour
    new/page.tsx          # création
    [id]/page.tsx         # détail (heatmap + stats)
    [id]/edit/page.tsx    # édition
    [id]/delete-button.tsx
    actions.ts            # server actions CRUD + toggle log
  finances/page.tsx       # Coming soon
  workouts/page.tsx       # Coming soon
  nutrition/page.tsx      # Coming soon
  calendrier/page.tsx     # Coming soon (Agenda)
components/
  bottom-nav.tsx
  habit-card.tsx          # tap-to-toggle avec animation CSS
  habit-form.tsx          # form partagé new/edit
  habit-heatmap.tsx       # heatmap GitHub-style 17 semaines
  habit-stats.tsx         # streak / best / completion %
  theme-provider.tsx      # dark/light via data-theme
  theme-toggle.tsx
  coming-soon.tsx
lib/
  supabase/
    client.ts             # createBrowserClient
    server.ts             # createServerClient (cookies)
    middleware.ts         # session refresh + auth gate
  habits/
    queries.ts            # SELECTs (server-only)
    stats.ts              # streak / heatmap (pure)
  types.ts                # Habit, HabitLog
  utils.ts                # cn() + helpers date
proxy.ts                  # auth gate (redirige vers /login si pas connecté) — Next 16 a renommé "middleware" en "proxy"
public/
  manifest.webmanifest    # PWA manifest
  icon-192.png
  icon-512.png
  apple-touch-icon.png
supabase/
  schema.sql              # à coller dans SQL Editor
scripts/
  gen-icons.mjs           # régénère les icônes PWA
```

## Notes design

- Mobile-first, max-width `448px` (max-w-md), bottom nav fixe.
- Dark mode par défaut, toggle dans le header `/habits`.
- Animations CSS uniquement (pas de Framer Motion) — voir `globals.css`.
- Touch targets ≥ 44×44px.
- PWA via `manifest.webmanifest` (pas de service worker — ajout à l'écran d'accueil suffit pour la V1).

## Ajouter une habitude — flow

1. `/habits` → bouton `+` (en bas à droite).
2. Form : nom, emoji, couleur, fréquence (quotidien / X par semaine / jours précis), heure de rappel optionnelle.
3. Submit → server action → redirect `/habits`.

## Phase 2 — pistes

- **Finances** : table `transactions(amount, category, kind, date)` + Recharts.
- **Workouts** : `workouts → exercises(sets[], weight, reps)`.
- **Nutrition** : `meals(date, items[]{name, kcal, protein, carbs, fat})`.
- **Calendrier** : événements + intégration iCal possible.

Quand on attaquera Phase 2, ajouter `recharts` : `pnpm add recharts`.
