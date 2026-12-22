-- MyPlans database. Paste all of this into Supabase > SQL Editor and run it once.
-- It is safe to run again.

-- 1. Plans: one row per saved thing. People can only ever reach their own rows.
create table if not exists public.plan_docs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  data jsonb not null check (pg_column_size(data) < 100000),
  u bigint not null,
  synced_at timestamptz not null default clock_timestamp(),
  primary key (user_id, id)
);
create index if not exists plan_docs_changed on public.plan_docs (user_id, synced_at, id);
alter table public.plan_docs enable row level security;
drop policy if exists "own plan" on public.plan_docs;
create policy "own plan" on public.plan_docs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Saves a batch. An older copy never replaces a newer one.
create or replace function public.save_docs(docs jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if jsonb_typeof(docs) <> 'array' or jsonb_array_length(docs) > 200 then raise exception 'Bad batch'; end if;
  insert into public.plan_docs (user_id, id, data, u, synced_at)
  select auth.uid(), d ->> 'id', d, (d ->> 'u')::bigint, clock_timestamp() from jsonb_array_elements(docs) d
  on conflict (user_id, id) do update set data = excluded.data, u = excluded.u, synced_at = excluded.synced_at
  where excluded.u > public.plan_docs.u;
end $$;

-- 2. Visits: which days someone opened the app. Used only for the numbers page.
create table if not exists public.visits (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null default current_date,
  primary key (user_id, day)
);
alter table public.visits enable row level security;
create or replace function public.touch() returns void
language sql security definer set search_path = '' as $$
  insert into public.visits (user_id, day) select auth.uid(), current_date where auth.uid() is not null on conflict do nothing;
$$;

-- 3. Reminders: one row per phone that said yes.
create table if not exists public.push_subs (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null check (length(endpoint) < 1000 and endpoint ~ '^https://([a-z0-9-]+\.)*(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)/'),
  p256dh text not null check (length(p256dh) < 200),
  auth text not null check (length(auth) < 100),
  hour smallint not null default 20 check (hour between 0 and 23),
  tz text not null default 'Africa/Lagos' check (length(tz) < 60),
  last_sent date,
  primary key (user_id, endpoint)
);
alter table public.push_subs enable row level security;
drop policy if exists "own reminders" on public.push_subs;
create policy "own reminders" on public.push_subs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Who should get a reminder this hour: it is their chosen time, and they have not coloured in today yet.
create or replace function public.due_reminders() returns table (user_id uuid, endpoint text, p256dh text, auth text)
language sql security definer set search_path = '' as $$
  update public.push_subs s set last_sent = (now() at time zone z.name)::date
  from pg_catalog.pg_timezone_names z
  where z.name = s.tz
    and extract(hour from now() at time zone z.name) = s.hour
    and s.last_sent is distinct from (now() at time zone z.name)::date
    and not exists (
      select 1 from public.plan_docs d
      where d.user_id = s.user_id and d.id = 'd' || to_char(now() at time zone z.name, 'YYYY-MM-DD')
        and jsonb_typeof(d.data -> 'feel') = 'number')
  returning s.user_id, s.endpoint, s.p256dh, s.auth;
$$;

-- 4. The numbers page. Add yourself after you have signed in once:
--    insert into public.admins select id from auth.users where email = 'you@example.com';
create table if not exists public.admins (user_id uuid primary key references auth.users (id) on delete cascade);
alter table public.admins enable row level security;

create or replace function public.stats() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then return null; end if;
  return jsonb_build_object(
    'people', (select count(*) from auth.users),
    'joined_week', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'today', (select count(*) from public.visits where day = current_date),
    'week', (select count(distinct user_id) from public.visits where day > current_date - 7),
    'could_return', (select count(*) from auth.users where created_at < now() - interval '7 days'),
    'returned', (select count(distinct v.user_id) from public.visits v join auth.users p on p.id = v.user_id
                 where p.created_at < now() - interval '7 days' and v.day > current_date - 7),
    'days', (select jsonb_agg(jsonb_build_object('day', g::date, 'n', (select count(*) from public.visits v where v.day = g::date)) order by g)
             from generate_series(current_date - 29, current_date, interval '1 day') g));
end $$;

-- 5. Delete my account and everything in it.
create or replace function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;

-- Who may call what.
revoke all on function public.save_docs(jsonb), public.touch(), public.stats(), public.delete_my_account(), public.due_reminders() from public, anon, authenticated;
grant execute on function public.save_docs(jsonb), public.touch(), public.stats(), public.delete_my_account() to authenticated;
grant execute on function public.due_reminders() to service_role;
revoke all on public.plan_docs, public.push_subs, public.visits, public.admins from anon, authenticated;
grant select, insert, update, delete on public.plan_docs, public.push_subs to authenticated;
grant all on public.plan_docs, public.push_subs, public.visits, public.admins to service_role;
