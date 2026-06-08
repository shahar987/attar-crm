# א.עטר קוסמטיקה — CRM

מערכת ניהול לקוחות, מוצרים ודוגמאות. Next.js (App Router) + Supabase (Postgres + Auth),
מעוצבת ב‑RTL מלא בעברית. נתונים נשמרים בבסיס נתונים אמיתי ומשותפים בין מכשירים ומשתמשים.

A Hebrew, RTL customer/product/sample CRM. Frontend is Next.js; all data and auth are
backed by Supabase. The design is the original prototype's CSS, kept pixel‑for‑pixel.

---

## How it works

- **Frontend:** Next.js App Router, one client‑rendered SPA shell. The UI components are the
  original prototype (`components/`), with styling untouched in `app/globals.css`.
- **Data + Auth:** the browser talks directly to Supabase via `@supabase/supabase-js`
  (`lib/supabaseClient.js`). The data layer lives in `lib/store.jsx` — it loads all tables on
  login and exposes `addRecord / updateRecord / deleteRecord / updateData`, persisting every
  change to Postgres.
- **Security:** Row Level Security — only authenticated users can read/write. No public sign‑up;
  you create users in the Supabase dashboard.

---

## One‑time setup

### 1. Create a Supabase project
Go to <https://supabase.com> → New project (free tier is fine). Wait for it to provision.

### 2. Create the database (tables + security + demo data)
In the Supabase dashboard: **SQL Editor → New query**, paste the entire contents of
[`supabase/setup.sql`](./supabase/setup.sql), and click **Run**. This creates all tables,
enables Row Level Security, and seeds the demo content. (Safe to re‑run — it resets everything.)

### 3. Create your login user
Dashboard → **Authentication → Users → Add user**. Enter an email + password and
**confirm/auto‑confirm** the user. That is your login. Repeat for any teammates — everyone
shares the same data.

### 4. Get your API keys
Dashboard → **Project Settings → API**. Copy:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Run locally

```bash
cp .env.local.example .env.local      # then paste your URL + anon key into it
npm install
npm run dev                           # → http://localhost:3000
```

Log in with the user you created in step 3.

---

## Deploy to Vercel

1. Push this folder to a Git repo (GitHub/GitLab/Bitbucket).
2. <https://vercel.com> → **New Project** → import the repo (Next.js is auto‑detected).
3. In **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Deploy.** Every `git push` redeploys automatically.

Open the live URL and log in. Data you add is saved in Supabase and visible from any device.

---

## Optional: Prisma

The app does **not** need Prisma to run. [`prisma/schema.prisma`](./prisma/schema.prisma)
documents the data model as code and can drive migrations if you prefer that workflow
(set `DATABASE_URL` in `.env.local`, then `npx prisma migrate dev`). Prisma does not manage
Supabase RLS policies, so you'd still apply the policy block from `supabase/setup.sql`.

---

## Project structure

```
app/            layout (RTL, fonts) · page (SPA root) · globals.css (the design)
components/     ui · shell (sidebar/header/search) · login · dashboard · customers
                · samples · products · settings
lib/            supabaseClient.js · store.jsx (Supabase-backed data layer + auth)
supabase/       setup.sql (tables + RLS + seed — the quick provisioning path)
prisma/         schema.prisma (data model as code, optional)
public/         brand.jpg · logo.png
```
