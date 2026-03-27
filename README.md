# CyberFIR - Production-Ready Cybercrime Reporting Portal

CyberFIR is a minimal, role-based cybercrime reporting platform with complaint submission, evidence management, and case status tracking.

## Features

- Citizen + authority workflows with Supabase Auth
- Multi-step complaint wizard with anonymous mode and evidence validation
- Case dashboard with status/type filters
- Case detail page with timeline events and authority status updates
- Supabase-first architecture with local fallback mode for offline/demo use
- Production SQL schema with RLS policies in `supabase/schema.sql`

## Tech Stack

- Vanilla JS SPA modules (`src/pages`, `src/components`, `src/lib`)
- Supabase (`Auth`, `Postgres`, `Storage`, `RLS`)
- Minimal dark UI with accessible spacing and clear hierarchy

## Configuration

1. Open `index.html`
2. Set:

```js
window.__CYBERFIR_CONFIG__ = {
  supabaseUrl: "https://YOUR_PROJECT.supabase.co",
  supabaseAnonKey: "YOUR_PUBLIC_ANON_KEY"
};
```

If left empty, the app runs in local fallback mode.

## Supabase Setup (Required for production)

1. Create a Supabase project
2. Run SQL in `supabase/schema.sql`
3. Create a storage bucket named `evidence-prod`
4. Enable email auth in Supabase Auth settings
5. Insert or update role values in `profiles` for authority users:
   - `citizen`
   - `authority`
   - `super_admin`

## Run

Use any static server:

- VS Code Live Server, or
- `npx serve .`

Then open the served URL.

## Notes

- The app enforces flow and UI integration for production architecture.
- Realtime subscriptions and edge-function notifications can be added next on top of this schema.
