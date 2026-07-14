# Madhya Pradesh Darpan — मध्य प्रदेश दर्पण

Digital e-paper platform for Madhya Pradesh Darpan newspaper. Readers can browse and view daily editions by city; admins manage editions, cities, contact messages, and site settings from a protected dashboard.

## Tech Stack

- **Framework:** TanStack Start (Vite + React 19 + Nitro, SSR)
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Backend:** Supabase (PostgreSQL, Auth, Storage)
- **Data fetching:** TanStack Query
- **PDF rendering:** PDF.js (pdfjs-dist)
- **Deployment:** Vercel (via Nitro preset)

## Project Structure

```
src/
  routes/
    _public.*          — Public-facing pages (home, about, archive, contact, e-paper viewer)
    _authenticated/    — Admin panel (auth-protected)
    auth.tsx           — Login page
  components/
    public/            — Public site components (Header, Footer, EditionCard, PDF viewer…)
    shared/            — Shared across public + admin (Logo, Loader)
    admin/             — Admin-only components (EditionFormDialog)
    ui/                — shadcn/ui primitives
  features/
    auth/              — Authentication context (useAuth)
    cities/            — Cities CRUD API
    editions/          — Editions CRUD + file upload API
    contact/           — Contact submissions API
    settings/          — Site settings API
    queries.ts         — React Query hooks (shared)
  integrations/
    supabase/          — Supabase client, server client, types, auth middleware
  lib/                 — Utilities: format, i18n, pdf helpers, admin server functions
  assets/              — Static images (logos)
supabase/
  migrations/          — SQL migrations (apply to Supabase before first deploy)
  config.toml          — Supabase CLI project config
public/                — Static public files (favicon, manifest, robots.txt)
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

Required variables:
- `VITE_SUPABASE_URL` — Your Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable (anon) key
- `SUPABASE_URL` — Same URL (for server-side)
- `SUPABASE_PUBLISHABLE_KEY` — Same publishable key (for server-side)
- `SUPABASE_SERVICE_ROLE_KEY` — **Secret** service role key (from Supabase Dashboard > Settings > API)

### 3. Apply database migrations
Run the SQL files in `supabase/migrations/` against your Supabase project **in order** (oldest timestamp first) via the Supabase Dashboard SQL editor or Supabase CLI.

### 4. Create Supabase Storage bucket
In Supabase Dashboard > Storage, create a bucket named **`editions`** (public). The SQL migrations set the RLS policies; the bucket itself must be created manually.

### 5. Start development server
```bash
npm run dev
```

### 6. Build for production
```bash
npm run build
```
Outputs Vercel-compatible `.vercel/output/` format.

## Deployment (Vercel)

1. Push to GitHub
2. Import the repository in Vercel
3. Add all environment variables from `.env` to Vercel project settings (including `SUPABASE_SERVICE_ROLE_KEY`)
4. Deploy — Vercel will auto-detect the build configuration

## First Admin Setup

After deploying, the first person to log in via `/auth` can claim the admin role by visiting `/admin`. The "Claim Admin" flow is one-time only — once an admin exists, this option disappears.
