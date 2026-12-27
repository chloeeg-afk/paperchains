-- Paperchain, part 3: profile photos and main goals.
-- Run this once in Supabase > SQL Editor, after schema.sql and schema-2.sql.

alter table public.profiles add column goals text not null default '' check (char_length(goals) <= 400);
grant update (goals) on public.profiles to authenticated;

-- Photos are shrunk to a small square before they get here, so they fit in the database.
create table public.avatars (
  user_id uuid primary key default auth.uid() references public.profiles on delete cascade,
  data text not null check (length(data) < 80000 and data ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'),
  v bigint not null default (extract(epoch from clock_timestamp()) * 1000)::bigint
);
alter table public.avatars enable row level security;
revoke all on public.avatars from anon, authenticated;
grant select, delete, insert (user_id, data, v), update (user_id, data, v) on public.avatars to authenticated;
create policy "see self and friends" on public.avatars for select to authenticated using (user_id = auth.uid() or public.is_linked(user_id));
create policy "add own" on public.avatars for insert to authenticated with check (user_id = auth.uid());
create policy "change own" on public.avatars for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "remove own" on public.avatars for delete to authenticated using (user_id = auth.uid());

create or replace function public.board() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'me', auth.uid(),
    'people', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'username',p.username,'name',p.name,'color',p.color,'goals',p.goals,'pic',(select a.v from public.avatars a where a.user_id = p.id))) from public.profiles p), '[]'),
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
