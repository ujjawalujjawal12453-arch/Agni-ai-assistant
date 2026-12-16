-- Mindmint Puzzle Club — initial Supabase schema.
-- Run this in the Supabase SQL editor after enabling Anonymous sign-ins.
-- Promote trusted administrators by setting app_metadata.role = 'admin' server-side.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Puzzle player',
  referral_code text not null unique,
  referred_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.player_presence (
  user_id uuid primary key references auth.users (id) on delete cascade,
  current_level integer not null default 1 check (current_level between 1 and 50),
  last_seen_at timestamptz not null default now()
);

create table if not exists public.player_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  event_type text not null check (event_type in (
    'session_start', 'level_complete', 'daily_reward_claim', 'hint_unlock',
    'referral_created', 'referral_credited', 'pwa_install'
  )),
  level_id integer check (level_id is null or level_id between 1 and 50),
  coin_delta integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.app_installs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  platform text not null default 'web' check (platform in ('web', 'android', 'ios')),
  created_at timestamptz not null default now(),
  unique (user_id, platform)
);

create table if not exists public.puzzle_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  level_id integer not null check (level_id between 1 and 50),
  completed_at timestamptz not null default now(),
  primary key (user_id, level_id)
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.profiles (id) on delete cascade,
  referred_id uuid unique references public.profiles (id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'credited')),
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  credited_at timestamptz
);

create index if not exists player_events_created_at_idx on public.player_events (created_at desc);
create index if not exists player_events_type_created_idx on public.player_events (event_type, created_at desc);
create index if not exists player_events_user_created_idx on public.player_events (user_id, created_at desc);
create index if not exists player_presence_last_seen_idx on public.player_presence (last_seen_at desc);

-- Automatically make a public profile for OAuth and anonymous Auth users.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, referral_code)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), nullif(new.raw_user_meta_data ->> 'name', ''), 'Puzzle player'),
    'MINT-' || upper(substr(replace(new.id::text, '-', ''), 1, 8))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_mindmint on auth.users;
create trigger on_auth_user_created_mindmint
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.player_presence enable row level security;
alter table public.player_events enable row level security;
alter table public.app_installs enable row level security;
alter table public.puzzle_progress enable row level security;
alter table public.referrals enable row level security;

drop policy if exists "Players can read their own profile" on public.profiles;
create policy "Players can read their own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);
drop policy if exists "Players can update their own profile" on public.profiles;
create policy "Players can update their own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
revoke update on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists "Players manage their own presence" on public.player_presence;
create policy "Players manage their own presence" on public.player_presence
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Admins read presence" on public.player_presence;
create policy "Admins read presence" on public.player_presence
  for select to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Players read their own events" on public.player_events;
create policy "Players read their own events" on public.player_events
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Players add their own events" on public.player_events;
create policy "Players add their own events" on public.player_events
  for insert to authenticated with check (auth.uid() = user_id and coin_delta = 0);
drop policy if exists "Admins read all events" on public.player_events;
create policy "Admins read all events" on public.player_events
  for select to authenticated using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Players manage their own installs" on public.app_installs;
create policy "Players manage their own installs" on public.app_installs
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Players manage their own progress" on public.puzzle_progress;
create policy "Players manage their own progress" on public.puzzle_progress
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Players manage their own referrals" on public.referrals;
drop policy if exists "Players read their own referrals" on public.referrals;
create policy "Players read their own referrals" on public.referrals
  for select to authenticated using (auth.uid() = referrer_id or auth.uid() = referred_id);
-- No browser write policy on referrals: verification/crediting must be server-side.

-- Aggregates are server-side so the browser never needs a service-role key.
create or replace function public.get_admin_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  result jsonb;
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'admin role required' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'total_players', (select count(*) from public.profiles),
    'active_now', (select count(*) from public.player_presence where last_seen_at >= now() - interval '5 minutes'),
    'daily_active', (select count(distinct user_id) from public.player_events where event_type = 'session_start' and created_at >= date_trunc('day', now())),
    'monthly_active', (select count(distinct user_id) from public.player_events where event_type = 'session_start' and created_at >= date_trunc('month', now())),
    'previous_month_active', (select count(distinct user_id) from public.player_events where event_type = 'session_start' and created_at >= date_trunc('month', now()) - interval '1 month' and created_at < date_trunc('month', now())),
    'pwa_installs', (select count(*) from public.app_installs),
    'install_platforms', coalesce((
      select jsonb_agg(jsonb_build_object('platform', platform, 'installs', installs) order by platform)
      from (select platform, count(*) as installs from public.app_installs group by platform) as platform_counts
    ), '[]'::jsonb),
    'levels_completed', (select count(*) from public.player_events where event_type = 'level_complete'),
    'rewards_claimed', (select count(*) from public.player_events where event_type = 'daily_reward_claim'),
    'referrals_credited', (select count(*) from public.referrals where status = 'credited'),
    'daily_activity', coalesce((
      select jsonb_agg(jsonb_build_object('day', day::date, 'active', coalesce(day_counts.active, 0)) order by day)
      from generate_series(date_trunc('day', now()) - interval '89 days', date_trunc('day', now()), interval '1 day') as days(day)
      left join lateral (
        select count(distinct user_id) as active
        from public.player_events
        where event_type = 'session_start'
          and created_at >= days.day
          and created_at < days.day + interval '1 day'
      ) as day_counts on true
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

grant execute on function public.get_admin_dashboard() to authenticated;

-- Presence keeps an exact “active now” count. The client refreshes this on app focus.
grant select, insert, update on public.player_presence to authenticated;
grant select, insert on public.player_events to authenticated;
grant select, insert, update on public.app_installs to authenticated;
grant select, insert, update on public.puzzle_progress to authenticated;
grant select on public.referrals to authenticated;
revoke insert, update, delete on public.referrals from authenticated;
grant select on public.profiles to authenticated;
revoke update on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;

-- Optional live refresh channel for the dashboard.
do $$
begin
  alter publication supabase_realtime add table public.player_events;
exception when duplicate_object then
  null;
end;
$$;
