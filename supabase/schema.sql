create table if not exists public.journey_sessions (
  id uuid primary key,
  owner_id uuid not null default auth.uid(),
  session_code text not null unique,
  current_room integer not null default 0 check (current_room between 0 and 4),
  highest_room integer not null default 0 check (highest_room between 0 and 4),
  cards_unlocked jsonb not null default '[]'::jsonb,
  best_pour_accuracy integer check (best_pour_accuracy between 0 and 100),
  pour_attempts integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cards_unlocked_array check (jsonb_typeof(cards_unlocked) = 'array')
);

create table if not exists public.lantern_wishes (
  id uuid primary key,
  session_id uuid not null references public.journey_sessions(id) on delete cascade,
  wish_text text not null check (char_length(btrim(wish_text)) between 1 and 180),
  is_custom boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists public.pass_redemptions (
  id uuid primary key,
  session_id uuid not null unique references public.journey_sessions(id) on delete cascade,
  claimed boolean not null default false,
  claimed_at timestamptz,
  her_note text check (her_note is null or char_length(her_note) <= 280)
);

create or replace function public.set_pass_claimed_at()
returns trigger language plpgsql as $$
begin
  if new.claimed and (old is null or not old.claimed) then
    new.claimed_at = now();
  elsif not new.claimed then
    new.claimed_at = null;
  end;
  return new;
end;
$$;

drop trigger if exists pass_redemptions_claimed_at on public.pass_redemptions;
create trigger pass_redemptions_claimed_at
before insert or update of claimed on public.pass_redemptions
for each row execute function public.set_pass_claimed_at();

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists journey_sessions_updated_at on public.journey_sessions;
create trigger journey_sessions_updated_at
before update on public.journey_sessions
for each row execute function public.set_updated_at();

alter table public.journey_sessions enable row level security;
alter table public.lantern_wishes enable row level security;
alter table public.pass_redemptions enable row level security;

drop policy if exists "own journey select" on public.journey_sessions;
create policy "own journey select" on public.journey_sessions
for select using (owner_id = auth.uid());
drop policy if exists "own journey insert" on public.journey_sessions;
create policy "own journey insert" on public.journey_sessions
for insert with check (owner_id = auth.uid());
drop policy if exists "own journey update" on public.journey_sessions;
create policy "own journey update" on public.journey_sessions
for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "own wishes select" on public.lantern_wishes;
create policy "own wishes select" on public.lantern_wishes
for select using (exists (
  select 1 from public.journey_sessions s
  where s.id = session_id and s.owner_id = auth.uid()
));
drop policy if exists "own wishes insert" on public.lantern_wishes;
create policy "own wishes insert" on public.lantern_wishes
for insert with check (exists (
  select 1 from public.journey_sessions s
  where s.id = session_id and s.owner_id = auth.uid()
));
drop policy if exists "own wishes update" on public.lantern_wishes;
create policy "own wishes update" on public.lantern_wishes
for update using (exists (
  select 1 from public.journey_sessions s
  where s.id = session_id and s.owner_id = auth.uid()
)) with check (exists (
  select 1 from public.journey_sessions s
  where s.id = session_id and s.owner_id = auth.uid()
));

drop policy if exists "own pass select" on public.pass_redemptions;
create policy "own pass select" on public.pass_redemptions
for select using (exists (
  select 1 from public.journey_sessions s
  where s.id = session_id and s.owner_id = auth.uid()
));
drop policy if exists "own pass insert" on public.pass_redemptions;
create policy "own pass insert" on public.pass_redemptions
for insert with check (exists (
  select 1 from public.journey_sessions s
  where s.id = session_id and s.owner_id = auth.uid()
));
drop policy if exists "own pass update" on public.pass_redemptions;
create policy "own pass update" on public.pass_redemptions
for update using (exists (
  select 1 from public.journey_sessions s
  where s.id = session_id and s.owner_id = auth.uid()
)) with check (exists (
  select 1 from public.journey_sessions s
  where s.id = session_id and s.owner_id = auth.uid()
));
