# Northboard

Kanban workspace with Supabase email authentication. The board itself stays in the browser. Task rows are not stored in Postgres.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from Project Settings → API. Use the anon key only.
3. In Authentication → URL configuration, set Site URL to `http://localhost:5173` and add:
   - `http://localhost:5173/dashboard`
   - `http://localhost:5173/reset-password`
4. If `public.profiles` and the new-user trigger are not already in the project, run `supabase/profiles.sql` in the SQL editor.
5. `npm install`
6. `npm run dev`

## Scripts

- `npm run dev` — local app
- `npm run build` — typecheck and production build
