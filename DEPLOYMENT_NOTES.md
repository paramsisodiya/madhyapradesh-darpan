# DEPLOYMENT NOTES — Madhya Pradesh Darpan

---

## ⚠️ YEH PROJECT PICHLE PROJECTS SE ALAG HAI — ZAROORI PADHO

Pichle projects (school, portfolio) sirf frontend static websites the.
**Yeh project full-stack hai** — iska apna Supabase database, authentication, aur file storage hai.
Deploy karne se PEHLE niche likhe saare steps follow karne zaroori hain.

---

## 🔑 SABSE ZAROORI: Service Role Key — ABHI NAHI HAI

`.env` file mein `SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY_HERE` placeholder hai.
**Yeh real key ke bina admin panel kaam nahi karega.**

Real key kahan milegi:
1. https://supabase.com pe apne project mein jao
2. Settings → API → "Project API keys" section
3. `service_role` key copy karo (yeh bahut secret key hai — kabhi GitHub pe mat daalo)
4. `.env` file mein replace karo

---

## ⚠️ ENV FILE KABHI GITHUB PE MAT DAALNA

`.env` file mein real Supabase credentials hain — `.gitignore` mein already add hai.
`.env.example` file safe hai (placeholder values hain) — woh GitHub pe ja sakti hai.

Vercel pe deploy karte waqt `.env` ke saare variables Vercel Dashboard > Settings > Environment Variables mein daalne honge.

---

## DEPLOY KARNE SE PEHLE YEH STEPS (EK BAAR)

### Step 1: Service Role Key daalo
`.env` file mein `SUPABASE_SERVICE_ROLE_KEY` ki real value daalo (upar dekho kahan milegi).

### Step 2: SQL Migrations apply karo
`supabase/migrations/` folder mein 4 SQL files hain — inhe Supabase pe run karna zaroori hai.

Supabase Dashboard > SQL Editor mein jao, aur yeh files ek-ek karke **order mein** paste aur run karo:
1. `20260713113144_*.sql` — Tables banata hai (cities, editions, site_settings, contact_submissions, user_roles)
2. `20260713113240_*.sql` — Security policies fix karta hai
3. `20260713113335_*.sql` — Storage policies banata hai
4. `20260714044105_*.sql` — Test data saaf karta hai (production clean start)

### Step 3: Supabase Storage Bucket banao
Supabase Dashboard > Storage > New Bucket:
- Naam: `editions`
- Public: haan (checkbox on karo)
SQL migrations ne RLS policies set kar di hain; bucket khud banani padti hai.

### Step 4: Local test karo
```bash
npm install
npm run dev
```

### Step 5: GitHub + Vercel pe deploy karo (same jaisa pichle projects)
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/paramsisodiya/madhyapradesh-darpan.git
git branch -M main
git push -u origin main
```
Vercel pe import karo, Environment Variables daalo (sab `.env` se), Deploy.

---

## PEHLI BAAR ADMIN KAISE BANEIN

Deploy ke baad:
1. `/auth` pe jao → Sign Up se account banao
2. `/admin` pe jao → "Claim Admin" button dikhega (sirf pehle admin ke liye)
3. Ek baar claim ho gaya, doosra koi claim nahi kar sakta

---

## Lovable Se Jo Hataya
- `@lovable.dev/vite-tanstack-config` package hataya → plain Vite config bana
- `lovable-error-reporting.ts` → delete
- `AGENTS.md`, `project.json`, `bunfig.toml`, `bun.lock` → delete
- Lovable-specific error messages saare files mein fix kiye
- Vercel preset set kiya (`nitro({ preset: "vercel" })`)

## Kya Naya Hai (Previous Projects Se Alag)
- Real Supabase backend (PostgreSQL database, Auth, Storage)
- `supabase/migrations/` folder — SQL files jo database setup karte hain
- `.env` / `.env.example` files — environment variables manage karne ke liye
- `src/integrations/supabase/` — database client, server client, auth middleware
- `src/features/` — CRUD operations (cities, editions, contact, settings)
- `SUPABASE_SERVICE_ROLE_KEY` zaroori hai admin operations ke liye
- Supabase Storage bucket (`editions`) manually banana padega
