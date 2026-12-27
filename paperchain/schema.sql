-- Paperchain database. Paste all of this into Supabase > SQL Editor > Run (once).

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  name text not null check (char_length(trim(name)) between 1 and 40),
  color text not null default '#ff5a45' check (color ~ '^#[0-9a-f]{6}$'),
  created_at timestamptz not null default now()
);

create table public.friendships (
  a uuid not null references public.profiles on delete cascade,   -- who asked
  b uuid not null references public.profiles on delete cascade,   -- who was asked
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a <> b)
);
create unique index friendships_pair on public.friendships (least(a,b), greatest(a,b));
create index friendships_b on public.friendships (b);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 40),
  kind text not null check (kind in ('gym','study','wellness','read','water','sleep','other')),
  goal int not null default 7 check (goal between 1 and 7),       -- days a week, 7 = every day
  shared boolean not null default true,                           -- can friends see it?
  created_at timestamptz not null default now()
);
create index habits_user on public.habits (user_id);

create table public.checkins (
  habit_id uuid not null references public.habits on delete cascade,
  day date not null,
  saved boolean not null default false,
  saved_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now(),
  primary key (habit_id, day)
);
create index checkins_saver on public.checkins (saved_by, created_at) where saved;

create table public.cheers (
  habit_id uuid not null,
  day date not null,
  from_id uuid not null default auth.uid() references public.profiles on delete cascade,
  primary key (habit_id, day, from_id),
  foreign key (habit_id, day) references public.checkins on delete cascade
);

create table public.nudges (
  from_id uuid not null default auth.uid() references public.profiles on delete cascade,
  to_id uuid not null references public.profiles on delete cascade,
  day date not null,
  primary key (from_id, to_id, day)
);

-- Helpers -------------------------------------------------------------------

create function public.is_friend(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.a = auth.uid() and f.b = u) or (f.b = auth.uid() and f.a = u)));
$$;

create function public.is_linked(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships f
    where (f.a = auth.uid() and f.b = u) or (f.b = auth.uid() and f.a = u));
$$;

-- Who can see and do what ----------------------------------------------------

alter table public.profiles    enable row level security;
alter table public.friendships enable row level security;
alter table public.habits      enable row level security;
alter table public.checkins    enable row level security;
alter table public.cheers      enable row level security;
alter table public.nudges      enable row level security;

revoke all on public.profiles, public.friendships, public.habits, public.checkins, public.cheers, public.nudges from anon, authenticated;
grant select, insert, delete on public.habits, public.checkins, public.cheers, public.nudges to authenticated;
grant select, insert on public.profiles to authenticated;
grant update (username, name, color) on public.profiles to authenticated;
grant update (name, kind, goal, shared) on public.habits to authenticated;
grant select, delete on public.friendships to authenticated;
grant update (status) on public.friendships to authenticated;

create policy "see self and friends" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_linked(id));
create policy "create own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "edit own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "see own" on public.friendships for select to authenticated using (auth.uid() in (a, b));
create policy "accept" on public.friendships for update to authenticated
  using (b = auth.uid()) with check (b = auth.uid() and status = 'accepted');
create policy "remove" on public.friendships for delete to authenticated using (auth.uid() in (a, b));

create policy "see own and friends' shared" on public.habits for select to authenticated
  using (user_id = auth.uid() or (shared and public.is_friend(user_id)));
create policy "create own" on public.habits for insert to authenticated with check (user_id = auth.uid());
create policy "edit own" on public.habits for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own" on public.habits for delete to authenticated using (user_id = auth.uid());

-- The habit lookups below obey the habits rules above, so a private habit hides its check-ins too.
create policy "see if habit visible" on public.checkins for select to authenticated
  using (exists (select 1 from public.habits h where h.id = habit_id));
create policy "check in today" on public.checkins for insert to authenticated
  with check (not saved and saved_by is null
    and day between current_date - 1 and current_date + 1        -- covers every time zone
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = auth.uid()));
create policy "undo today" on public.checkins for delete to authenticated
  using (not saved and day >= current_date - 1
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = auth.uid()));

create policy "see if habit visible" on public.cheers for select to authenticated
  using (exists (select 1 from public.habits h where h.id = habit_id));
create policy "cheer friends" on public.cheers for insert to authenticated
  with check (from_id = auth.uid()
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id <> auth.uid()));
create policy "take back" on public.cheers for delete to authenticated using (from_id = auth.uid());

create policy "see own" on public.nudges for select to authenticated using (auth.uid() in (from_id, to_id));
create policy "nudge friends" on public.nudges for insert to authenticated
  with check (from_id = auth.uid() and public.is_friend(to_id) and day between current_date - 1 and current_date + 1);

-- Actions --------------------------------------------------------------------

-- Ask someone to be friends by exact username. If they already asked you, it accepts.
create function public.request_friend(p_username text) returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); them uuid; f public.friendships;
begin
  if me is null then raise exception 'Please log in first'; end if;
  select id into them from public.profiles where username = lower(trim(p_username));
  if them is null then raise exception 'No one has that username'; end if;
  if them = me then raise exception 'That is you'; end if;
  select * into f from public.friendships
    where least(a,b) = least(me,them) and greatest(a,b) = greatest(me,them);
  if found then
    if f.status = 'accepted' then raise exception 'You are already friends'; end if;
    if f.a = me then raise exception 'You already asked them'; end if;
    update public.friendships set status = 'accepted' where a = them and b = me;
    return 'accepted';
  end if;
  if (select count(*) from public.friendships where a = me and status = 'pending') >= 50 then
    raise exception 'Too many requests waiting. Try again later'; end if;
  insert into public.friendships (a, b) values (me, them);
  return 'pending';
end $$;

-- Mend one missed day on an every-day streak, yours or a friend's. Two a month each.
create function public.use_saver(p_habit uuid, p_day date) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); h public.habits;
begin
  if me is null then raise exception 'Please log in first'; end if;
  perform 1 from public.profiles where id = me for update;       -- one at a time per person
  select * into h from public.habits where id = p_habit;
  if not found or not (h.user_id = me or (h.shared and public.is_friend(h.user_id))) then
    raise exception 'Streak not found'; end if;
  if h.goal <> 7 then raise exception 'Only every-day streaks need saving'; end if;
  if p_day not between current_date - 2 and current_date then raise exception 'Too late to save that day'; end if;
  if not exists (select 1 from public.checkins where habit_id = p_habit and day = p_day - 1) then
    raise exception 'There is no streak to save'; end if;
  if exists (select 1 from public.checkins where habit_id = p_habit and day = p_day) then
    raise exception 'That day is already saved'; end if;
  if (select count(*) from public.checkins where saved and saved_by = me
        and created_at >= date_trunc('month', now())) >= 2 then
    raise exception 'You have used both savers this month'; end if;
  insert into public.checkins (habit_id, day, saved, saved_by) values (p_habit, p_day, true, me);
end $$;

create function public.delete_me() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;

-- Everything the app shows, in one go. Runs as the caller, so all the rules above apply.
-- Days are sent as whole numbers counted from 1 Jan 2020 to keep it small.
create function public.board() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'me', auth.uid(),
    'people', coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'username',p.username,'name',p.name,'color',p.color)) from public.profiles p), '[]'),
    'links', coalesce((select jsonb_agg(jsonb_build_object('a',f.a,'b',f.b,'status',f.status)) from public.friendships f), '[]'),
    'habits', coalesce((select jsonb_agg(jsonb_build_object(
        'id',h.id,'user',h.user_id,'name',h.name,'kind',h.kind,'goal',h.goal,'shared',h.shared,
        'days', coalesce((select jsonb_agg(c.day - date '2020-01-01' order by c.day) from public.checkins c where c.habit_id = h.id), '[]'),
        'saves', coalesce((select jsonb_agg(jsonb_build_array(c.day - date '2020-01-01', c.saved_by)) from public.checkins c where c.habit_id = h.id and c.saved), '[]')
      ) order by h.created_at) from public.habits h), '[]'),
    'cheers', coalesce((select jsonb_agg(jsonb_build_array(c.habit_id, c.day - date '2020-01-01', c.from_id)) from public.cheers c where c.day >= current_date - 2), '[]'),
    'nudges', coalesce((select jsonb_agg(jsonb_build_array(n.from_id, n.to_id, n.day - date '2020-01-01')) from public.nudges n where n.day >= current_date - 2), '[]'),
    'savers', 2 - (select count(*) from public.checkins c where c.saved and c.saved_by = auth.uid() and c.created_at >= date_trunc('month', now()))
  );
$$;

revoke execute on function public.is_friend(uuid), public.is_linked(uuid), public.request_friend(text),
  public.use_saver(uuid, date), public.delete_me(), public.board() from public, anon;
grant execute on function public.is_friend(uuid), public.is_linked(uuid), public.request_friend(text),
  public.use_saver(uuid, date), public.delete_me(), public.board() to authenticated;
