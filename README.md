# A Little Door

A multi-room birthday experience built with React, TypeScript, Vite, Framer Motion, Tailwind CSS, and Supabase.

## Local setup

```powershell
npm install
npm run dev
```

The app works without environment variables and stores all progress in localStorage. Copy `.env.example` to `.env.local` only when Supabase credentials are available.

```text
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## Supabase setup

1. Create a Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`.
3. In Authentication, open Providers and enable Anonymous sign-ins.
4. Add the project URL and anonymous public key to `.env.local`.
5. Restart the Vite development server.

The tables use Row Level Security. Anonymous visitors can only access the session they created. The frontend never uses a service role key.

## Commands

```powershell
npm run build
npm run dev
npm run preview
```

## Owner queries

Run these in the Supabase SQL editor to inspect the journey:

```sql
select id, session_code, current_room, highest_room,
       cards_unlocked, best_pour_accuracy, pour_attempts,
       created_at, updated_at
from public.journey_sessions
order by updated_at desc;
```

```sql
select s.session_code, w.wish_text, w.is_custom, w.created_at
from public.lantern_wishes w
join public.journey_sessions s on s.id = w.session_id
order by w.created_at;
```

```sql
select s.session_code, p.claimed, p.claimed_at, p.her_note
from public.pass_redemptions p
join public.journey_sessions s on s.id = p.session_id
order by p.claimed_at desc nulls last;
```

## Deployment

Build with `npm run build` and deploy the generated `dist` directory to a static host. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build environment variables in the hosting provider if Supabase sync is desired.
