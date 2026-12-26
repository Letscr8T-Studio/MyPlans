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

-- When the hourly reminder job last ran, so the owner's dashboard can show it is working.
create table if not exists public.job_runs (name text primary key, ran_at timestamptz not null, due int not null default 0);
alter table public.job_runs enable row level security;

-- Who should get a reminder this hour: it is their chosen time, and they have not checked in today yet.
create or replace function public.due_reminders() returns table (user_id uuid, endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare n int;
begin
  return query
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
  get diagnostics n = row_count;
  insert into public.job_runs (name, ran_at, due) values ('reminders', now(), n)
  on conflict (name) do update set ran_at = excluded.ran_at, due = excluded.due;
end $$;

-- 4. The owner's dashboard at /admin. It shows emails and counts, never what anyone wrote.
-- The owner signs in once with the email code, then runs this file again: the line below makes that account the owner.
-- To add another owner, change the email in a copy of that line and run it.
create table if not exists public.admins (user_id uuid primary key references auth.users (id) on delete cascade);
alter table public.admins enable row level security;
insert into public.admins select id from auth.users where lower(email) = 'ayibakep@gmail.com' on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

-- Everything the owner needs at a glance. "Today" is Lagos time; visits use the database's date.
create or replace function public.stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare t date := (now() at time zone 'Africa/Lagos')::date;
begin
  if not public.is_admin() then return null; end if;
  return (
    with live as (
      select d.user_id, d.id, d.data from public.plan_docs d where coalesce(d.data ->> 'del', '0') in ('0', 'false')),
    days as (
      select l.user_id, to_date(substr(l.id, 2), 'YYYY-MM-DD') as day, l.data from live l
      where l.data ->> 'k' = 'd' and l.id ~ '^d[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
    ins as (select * from days where jsonb_typeof(data -> 'feel') = 'number'),
    uses as (
      select (select count(distinct user_id) from live where data ->> 'k' = 'h') as habits,
             (select count(distinct user_id) from days where coalesce(data ->> 'good', '') <> '') as gratitude,
             (select count(distinct user_id) from live where data ->> 'k' = 'w') as weekly,
             (select count(distinct user_id) from live where data ->> 'k' = 'q') as review,
             (select count(distinct user_id) from live where data ->> 'k' = 'c' or (id = 'meta' and data ->> 'soc' = 'true')) as socials,
             (select count(distinct user_id) from live where id = 'vision' and (coalesce(data ->> 'letter', '') <> '' or coalesce(data ->> 'best', '') <> '' or coalesce(data ->> 'hard', '') <> '' or coalesce(data ->> 'less', '') <> '' or coalesce(data ->> 'off', '') <> '' or coalesce(data ->> 'thanks', '') <> '')) as vision,
             (select count(distinct user_id) from public.push_subs) as reminders)
    select jsonb_build_object(
      'people', (select count(*) from auth.users),
      'joined_today', (select count(*) from auth.users where (created_at at time zone 'Africa/Lagos')::date = t),
      'joined_week', (select count(*) from auth.users where created_at > now() - interval '7 days'),
      'today', (select count(*) from public.visits where day = current_date),
      'week', (select count(distinct user_id) from public.visits where day > current_date - 7),
      'month', (select count(distinct user_id) from public.visits where day > current_date - 30),
      'could_return', (select count(*) from auth.users where created_at < now() - interval '7 days'),
      'returned', (select count(distinct v.user_id) from public.visits v join auth.users p on p.id = v.user_id
                   where p.created_at < now() - interval '7 days' and v.day > current_date - 7),
      'set_up', (select count(distinct user_id) from live where id = 'meta' and data ? 'title'),
      'checked_ever', (select count(distinct user_id) from ins),
      'regulars', (select count(*) from (select user_id from ins group by user_id having count(*) >= 7) r),
      'checked_today', (select count(*) from ins where day = t),
      'checked_week', (select count(distinct user_id) from ins where day > t - 7),
      'check_ins', (select count(*) from ins),
      'habit_ticks_week', (select coalesce(sum(jsonb_array_length(data -> 'hb')), 0) from days where day > t - 7 and jsonb_typeof(data -> 'hb') = 'array'),
      'feels_week', (select jsonb_agg((select count(*) from ins where day > t - 7 and (data ->> 'feel')::int = f) order by f) from generate_series(0, 4) f),
      'uses', (select to_jsonb(u) from uses u),
      'phones', (select count(*) from public.push_subs),
      'hours', (select coalesce(jsonb_object_agg(hour, n), '{}') from (select hour, count(*) n from public.push_subs group by hour) h),
      'sent_today', (select count(*) from public.push_subs where last_sent = t),
      'job', (select jsonb_build_object('ran_at', ran_at, 'due', due) from public.job_runs where name = 'reminders'),
      'db_bytes', pg_database_size(current_database()),
      'sign_ins_day', (select count(*) from auth.users where last_sign_in_at > now() - interval '1 day'),
      'owners', (select coalesce(jsonb_agg(u.email order by u.email), '[]') from public.admins a join auth.users u on u.id = a.user_id),
      'days', (select jsonb_agg(jsonb_build_object('day', g::date,
                 'n', (select count(*) from public.visits v where v.day = g::date),
                 'joined', (select count(*) from auth.users p where (p.created_at at time zone 'Africa/Lagos')::date = g::date),
                 'checked', (select count(*) from ins where ins.day = g::date)) order by g)
               from generate_series(current_date - 29, current_date, interval '1 day') g)));
end $$;

-- One row per person: their email, the first name they gave, and counts. Never what they wrote.
drop function if exists public.admin_people();
create function public.admin_people() returns table
  (id uuid, email text, name text, joined timestamptz, last_sign_in timestamptz, last_seen date, days_opened int, check_ins int, checks_week int,
   habits int, projects int, posts int, reminder_hour int)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare t date := (now() at time zone 'Africa/Lagos')::date;
begin
  if not public.is_admin() then return; end if;
  return query
  with live as (select d.user_id, d.id, d.data from public.plan_docs d where coalesce(d.data ->> 'del', '0') in ('0', 'false'))
  select p.id, p.email::text,
    nullif(trim((select l.data ->> 'name' from live l where l.user_id = p.id and l.id = 'meta')), ''),
    p.created_at, p.last_sign_in_at,
    (select max(v.day) from public.visits v where v.user_id = p.id),
    (select count(*)::int from public.visits v where v.user_id = p.id),
    (select count(*)::int from live l where l.user_id = p.id and l.data ->> 'k' = 'd' and jsonb_typeof(l.data -> 'feel') = 'number'),
    (select count(*)::int from live l where l.user_id = p.id and l.data ->> 'k' = 'd' and jsonb_typeof(l.data -> 'feel') = 'number'
       and l.id ~ '^d[0-9]{4}-[0-9]{2}-[0-9]{2}$' and to_date(substr(l.id, 2), 'YYYY-MM-DD') > t - 7),
    (select count(*)::int from live l where l.user_id = p.id and l.data ->> 'k' = 'h'),
    (select count(*)::int from live l where l.user_id = p.id and l.data ->> 'k' = 'p'),
    (select count(*)::int from live l where l.user_id = p.id and l.data ->> 'k' = 'c'),
    (select min(s.hour)::int from public.push_subs s where s.user_id = p.id)
  from auth.users p order by p.created_at desc limit 5000;
end $$;

-- 5. Delete my account and everything in it.
create or replace function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;

-- Who may call what.
revoke all on function public.save_docs(jsonb), public.touch(), public.stats(), public.admin_people(), public.is_admin(), public.delete_my_account(), public.due_reminders() from public, anon, authenticated;
grant execute on function public.save_docs(jsonb), public.touch(), public.stats(), public.admin_people(), public.is_admin(), public.delete_my_account() to authenticated;
grant execute on function public.due_reminders() to service_role;
revoke all on public.plan_docs, public.push_subs, public.visits, public.admins, public.job_runs from anon, authenticated;
grant select, insert, update, delete on public.plan_docs, public.push_subs to authenticated;
grant all on public.plan_docs, public.push_subs, public.visits, public.admins, public.job_runs to service_role;
