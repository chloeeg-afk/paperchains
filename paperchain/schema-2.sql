-- Paperchain, part 2: morning quotes, phone notifications and streak goals.
-- Run this once in Supabase > SQL Editor, after schema.sql.

create function public.is_tz(t text) returns boolean language plpgsql stable set search_path = '' as $$
begin perform now() at time zone t; return true; exception when others then return false; end $$;

create table public.settings (
  user_id uuid primary key default auth.uid() references public.profiles on delete cascade,
  quote boolean not null default true,
  people text[] not null default '{}' check (cardinality(people) <= 40),     -- empty = random
  hour int not null default 8 check (hour between 5 and 11),
  mine jsonb not null default '[]' check (jsonb_typeof(mine) = 'array' and pg_column_size(mine) < 90000),
  remind boolean not null default true,
  remind_hour int not null default 20 check (remind_hour between 16 and 21),
  friends boolean not null default true,
  tz text not null default 'UTC' check (public.is_tz(tz)),
  quote_sent date,
  remind_sent date
);
create table public.push_subs (
  endpoint text primary key check (length(endpoint) < 1000 and endpoint ~
    '^https://([a-z0-9-]+\.)*(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)/'),
  user_id uuid not null references public.profiles on delete cascade,
  p256dh text not null check (length(p256dh) < 200),
  auth text not null check (length(auth) < 100),
  created_at timestamptz not null default now()
);
create index push_subs_user on public.push_subs (user_id);
create table public.app_keys (name text primary key, value jsonb not null);   -- only the server can read this
alter table public.nudges add column pushed boolean not null default false;
alter table public.cheers add column pushed boolean not null default false;

alter table public.settings  enable row level security;
alter table public.push_subs enable row level security;
alter table public.app_keys  enable row level security;
revoke all on public.settings, public.push_subs, public.app_keys from anon, authenticated;
grant select on public.settings to authenticated;
grant insert (user_id, quote, people, hour, mine, remind, remind_hour, friends, tz),
      update (user_id, quote, people, hour, mine, remind, remind_hour, friends, tz) on public.settings to authenticated;
grant select, delete on public.push_subs to authenticated;
grant select, insert, update, delete on public.push_subs, public.app_keys to service_role;
create policy "own" on public.settings for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "see own" on public.push_subs for select to authenticated using (user_id = auth.uid());
create policy "remove own" on public.push_subs for delete to authenticated using (user_id = auth.uid());

-- Remember this phone. If someone else used the app on it before, it now belongs to whoever is logged in.
create function public.save_push(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Please log in first'; end if;
  insert into public.push_subs (endpoint, user_id, p256dh, auth) values (p_endpoint, auth.uid(), p_p256dh, p_auth)
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
  delete from public.push_subs where user_id = auth.uid() and endpoint not in
    (select endpoint from public.push_subs where user_id = auth.uid() order by created_at desc limit 10);
end $$;

-- What to send right now. Marks each one as sent first, so nothing goes out twice.
create function public.due_pushes() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  with q as (
    update public.settings s set quote_sent = (now() at time zone s.tz)::date
    where s.quote and extract(hour from now() at time zone s.tz) between s.hour and s.hour + 2
      and s.quote_sent is distinct from (now() at time zone s.tz)::date
      and exists (select 1 from public.push_subs p where p.user_id = s.user_id)
    returning s.user_id, 'quote' as kind, jsonb_build_object('day', s.quote_sent - date '2020-01-01', 'people', s.people, 'mine', s.mine) as detail
  ), m as (
    update public.settings s set remind_sent = (now() at time zone s.tz)::date
    where s.remind and extract(hour from now() at time zone s.tz) between s.remind_hour and s.remind_hour + 2
      and s.remind_sent is distinct from (now() at time zone s.tz)::date
      and exists (select 1 from public.push_subs p where p.user_id = s.user_id)
    returning s.user_id, s.remind_sent as day
  ), rem as (
    select m.user_id, 'remind' as kind, jsonb_build_object('names', jsonb_agg(h.name order by h.created_at)) as detail
    from m join public.habits h on h.user_id = m.user_id and h.goal = 7
    where not exists (select 1 from public.checkins c where c.habit_id = h.id and c.day = m.day)
    group by m.user_id
  ), n as (
    update public.nudges set pushed = true where not pushed returning from_id, to_id
  ), c as (
    update public.cheers set pushed = true where not pushed returning from_id, habit_id
  ), jobs as (
    select * from q union all select * from rem
    union all select n.to_id, 'nudge', jsonb_build_object('from', p.name) from n join public.profiles p on p.id = n.from_id
      join public.settings s on s.user_id = n.to_id and s.friends
    union all select h.user_id, 'cheer', jsonb_build_object('from', p.name, 'habit', h.name) from c join public.profiles p on p.id = c.from_id
      join public.habits h on h.id = c.habit_id join public.settings s on s.user_id = h.user_id and s.friends
  )
  select coalesce(jsonb_agg(jsonb_build_object('kind', j.kind, 'detail', j.detail, 'subs', x.subs)), '[]') into r
  from jobs j join lateral (select jsonb_agg(jsonb_build_object('endpoint', p.endpoint, 'p256dh', p.p256dh, 'auth', p.auth)) as subs
    from public.push_subs p where p.user_id = j.user_id) x on x.subs is not null;
  return r;
end $$;

revoke execute on function public.save_push(text, text, text), public.due_pushes() from public, anon, authenticated;
grant execute on function public.save_push(text, text, text) to authenticated;
grant execute on function public.due_pushes() to service_role;

-- Streak goals: how long a streak to aim for (days, or weeks for weekly streaks), and the ones already reached.
alter table public.habits add column target int check (target between 1 and 3650),
  add column hits int[] not null default '{}' check (cardinality(hits) <= 200);
grant update (target, hits) on public.habits to authenticated;
grant select on public.habits to service_role;
create or replace function public.board() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'me', auth.uid(),
    'people', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'username',p.username,'name',p.name,'color',p.color)) from public.profiles p), '[]'),
    'links', coalesce((select jsonb_agg(jsonb_build_object('a',f.a,'b',f.b,'status',f.status)) from public.friendships f), '[]'),
    'habits', coalesce((select jsonb_agg(jsonb_build_object(
        'id',h.id,'user',h.user_id,'name',h.name,'kind',h.kind,'goal',h.goal,'shared',h.shared,'target',h.target,'hits',h.hits,
        'days', coalesce((select jsonb_agg(c.day - date '2020-01-01' order by c.day) from public.checkins c where c.habit_id = h.id), '[]'),
        'saves', coalesce((select jsonb_agg(jsonb_build_array(c.day - date '2020-01-01', c.saved_by)) from public.checkins c where c.habit_id = h.id and c.saved), '[]')
      ) order by h.created_at) from public.habits h), '[]'),
    'cheers', coalesce((select jsonb_agg(jsonb_build_array(c.habit_id, c.day - date '2020-01-01', c.from_id)) from public.cheers c where c.day >= current_date - 2), '[]'),
    'nudges', coalesce((select jsonb_agg(jsonb_build_array(n.from_id, n.to_id, n.day - date '2020-01-01')) from public.nudges n where n.day >= current_date - 2), '[]'),
    'savers', 2 - (select count(*) from public.checkins c where c.saved and c.saved_by = auth.uid() and c.created_at >= date_trunc('month', now()))
  );
$$;
